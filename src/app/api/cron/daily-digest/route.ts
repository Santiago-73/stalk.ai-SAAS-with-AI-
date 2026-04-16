import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { sendDailyDigest, DigestTrend, DigestThumbnail } from '@/lib/email'
import { XMLParser } from 'fast-xml-parser'

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' })
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

// ── Gemini ───────────────────────────────────────────────────────────────────

async function geminiGenerate(prompt: string): Promise<string> {
    // Cron only runs for Pro/Ultra users → always use paid key
    const apiKey = process.env.GOOGLE_GEMINI_API_KEY_PAID
        || process.env.GOOGLE_GEMINI_API_KEY
    if (!apiKey) throw new Error('No Gemini paid API key configured')

    const models = ['gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-1.5-pro', 'gemini-1.5-flash']
    let lastErr = ''
    for (const model of models) {
        const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
                signal: AbortSignal.timeout(45000),
            }
        )
        if (res.status === 404) { lastErr = `${model} not found`; continue }
        if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text().catch(() => '')).slice(0, 200)}`)
        const text = (await res.json())?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
        if (text) return text
    }
    throw new Error(`No working Gemini model. Last: ${lastErr}`)
}

async function geminiWithRetry(prompt: string, retries = 2): Promise<string> {
    for (let i = 0; i <= retries; i++) {
        try { return await geminiGenerate(prompt) }
        catch (err) {
            if (String(err).includes('429') && i < retries) {
                await sleep((i + 1) * 3000)
                continue
            }
            throw err
        }
    }
    throw new Error('Max retries exceeded')
}

// ── Source fetchers (return list of titles) ──────────────────────────────────

async function fetchRSSTitles(url: string): Promise<string[]> {
    const res = await fetch(url, {
        headers: { 'User-Agent': 'Stalk.ai/1.0', 'Accept': 'application/xml, text/xml, */*' },
        signal: AbortSignal.timeout(10000),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const parsed = parser.parse(await res.text())
    const channel = parsed?.rss?.channel ?? parsed?.feed ?? {}
    const rawItems = channel.item ?? channel.entry ?? []
    const items = (Array.isArray(rawItems) ? rawItems : [rawItems]).slice(0, 4)
    return items.map((i: { title?: unknown }) => String(i.title ?? '').trim()).filter(Boolean)
}

async function fetchYouTubeTitles(url: string): Promise<string[]> {
    const channelMatch = url.match(/youtube\.com\/channel\/(UC[A-Za-z0-9_-]+)/)
    const handleMatch = url.match(/youtube\.com\/@([A-Za-z0-9_-]+)/)

    if (channelMatch) return fetchRSSTitles(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelMatch[1]}`)

    if (handleMatch) {
        const page = await fetch(url, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
            signal: AbortSignal.timeout(12000),
        })
        const html = await page.text()
        const idMatch = html.match(/"channelId":"(UC[A-Za-z0-9_-]+)"/) || html.match(/"externalId":"(UC[A-Za-z0-9_-]+)"/)
        if (!idMatch) throw new Error('Could not find YouTube channel ID')
        return fetchRSSTitles(`https://www.youtube.com/feeds/videos.xml?channel_id=${idMatch[1]}`)
    }
    throw new Error('Unrecognised YouTube URL')
}

async function fetchRedditTitles(url: string): Promise<string[]> {
    const m = url.match(/reddit\.com\/r\/([A-Za-z0-9_]+)/)
    if (!m) throw new Error('Bad Reddit URL')
    const res = await fetch(`https://www.reddit.com/r/${m[1]}/hot.json?limit=4`, {
        headers: { 'User-Agent': 'stalk-ai/1.0 by sanespi012' },
        signal: AbortSignal.timeout(10000),
    })
    const text = await res.text()
    if (text.startsWith('<')) throw new Error('Reddit blocked')
    const posts: { data: { title: string } }[] = JSON.parse(text)?.data?.children ?? []
    return posts.slice(0, 4).map(p => p.data.title).filter(Boolean)
}

async function fetchTikTokTitles(url: string): Promise<string[]> {
    const m = url.match(/tiktok\.com\/@([A-Za-z0-9_.]+)/)
    if (!m) throw new Error('Bad TikTok URL')
    const instances = ['https://rsshub.app', 'https://rsshub.rss.plus', 'https://rss.fatpandac.me']
    for (const base of instances) {
        try { return await fetchRSSTitles(`${base}/tiktok/user/@${m[1]}`) } catch { /* try next */ }
    }
    throw new Error('All RSSHub instances failed')
}

async function fetchBlueskyTitles(url: string): Promise<string[]> {
    const m = url.match(/(?:bsky\.app\/profile\/)?(@?[a-zA-Z0-9._-]+)/)
    if (!m) throw new Error('Bad Bluesky URL')
    let handle = m[1].startsWith('@') ? m[1].slice(1) : m[1]
    const profileRes = await fetch(`https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${handle}`, { signal: AbortSignal.timeout(10000) })
    if (!profileRes.ok) throw new Error('Bluesky handle not found')
    const did = (await profileRes.json())?.did
    const feedRes = await fetch(`https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=${did}&limit=4`, { signal: AbortSignal.timeout(10000) })
    const posts = (await feedRes.json())?.feed || []
    return posts.slice(0, 4).map((item: { post?: { record?: { text?: string } } }) =>
        item.post?.record?.text?.replace(/\n/g, ' ').slice(0, 200) || ''
    ).filter(Boolean)
}

async function fetchHackerNewsTitles(url: string): Promise<string[]> {
    const listMatch = url.match(/\/(top|new|best|ask|show)/)
    const type = listMatch ? listMatch[1] : 'top'
    const res = await fetch(`https://hacker-news.firebaseio.com/v0/${type}stories.json`, { signal: AbortSignal.timeout(8000) })
    if (!res.ok) throw new Error('HN API failed')
    const ids: number[] = await res.json()
    const stories = await Promise.allSettled(
        ids.slice(0, 4).map(id =>
            fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, { signal: AbortSignal.timeout(5000) }).then(r => r.json())
        )
    )
    return stories
        .filter(r => r.status === 'fulfilled')
        .map(r => (r as PromiseFulfilledResult<{ title?: string }>).value?.title ?? '')
        .filter(Boolean)
}

async function fetchSourceTitles(source: { type: string; url: string }): Promise<string[]> {
    switch (source.type) {
        case 'youtube': return fetchYouTubeTitles(source.url)
        case 'reddit': return fetchRedditTitles(source.url)
        case 'tiktok': return fetchTikTokTitles(source.url)
        case 'bluesky': return fetchBlueskyTitles(source.url)
        case 'hackernews': return fetchHackerNewsTitles(source.url)
        case 'substack': {
            const atMatch = source.url.match(/substack\.com\/@([A-Za-z0-9_-]+)/)
            const feedUrl = atMatch
                ? `https://${atMatch[1]}.substack.com/feed`
                : source.url.includes('/feed') ? source.url : source.url.replace(/\/?$/, '/feed')
            return fetchRSSTitles(feedUrl)
        }
        case 'github': {
            const m = source.url.match(/github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)/)
            if (!m) throw new Error('Bad GitHub URL')
            try { return await fetchRSSTitles(`https://github.com/${m[1]}/releases.atom`) }
            catch { return fetchRSSTitles(`https://github.com/${m[1]}/commits.atom`) }
        }
        case 'medium': {
            const m = source.url.match(/medium\.com\/@?([A-Za-z0-9_.-]+)/) || source.url.match(/([A-Za-z0-9_.-]+)\.medium\.com/)
            if (!m) throw new Error('Bad Medium URL')
            return fetchRSSTitles(`https://medium.com/feed/@${m[1]}`)
        }
        case 'devto': {
            const m = source.url.match(/dev\.to\/([A-Za-z0-9_-]+)/)
            if (!m) throw new Error('Bad Dev.to URL')
            const res = await fetch(`https://dev.to/api/articles?username=${m[1]}&per_page=4`, {
                headers: { 'User-Agent': 'stalk-ai/1.0' }, signal: AbortSignal.timeout(10000),
            })
            const articles = await res.json()
            return articles.slice(0, 4).map((a: { title?: string }) => a.title || '').filter(Boolean)
        }
        default: return fetchRSSTitles(source.url)
    }
}

// ── Route ────────────────────────────────────────────────────────────────────

interface Source { id: string; name: string; type: string; url: string }
interface Subject { id: string; name: string; description: string; sources: Source[] }

export async function GET(req: NextRequest) {
    const authHeader = req.headers.get('authorization')
    const secret = authHeader?.replace('Bearer ', '') ?? req.nextUrl.searchParams.get('secret')
    if (secret !== process.env.CRON_SECRET) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: profiles } = await supabase.from('profiles').select('id, email, plan')
    if (!profiles || profiles.length === 0) return NextResponse.json({ message: 'No users' })

    const results: { user: string; subjects: number; emailed: boolean }[] = []

    for (const profile of profiles) {
        try {
            const { data: authUser } = await supabase.auth.admin.getUserById(profile.id)
            const email = authUser?.user?.email
            if (!email) continue

            // Free → no auto emails. Pro + Ultra → daily
            if (profile.plan === 'free') continue

            // Fetch subjects with their sources
            const { data: subjects } = await supabase
                .from('subjects')
                .select('*, sources(*)')
                .eq('user_id', profile.id)

            if (!subjects || subjects.length === 0) continue

            let emailsSent = 0

            for (const subject of subjects as Subject[]) {
                if (!subject.sources || subject.sources.length === 0) continue
                try {
                    // Fetch titles from all sources in parallel
                    const settled = await Promise.allSettled(
                        subject.sources.map(async s => {
                            const titles = await fetchSourceTitles(s)
                            return { name: s.name, titles }
                        })
                    )

                    const allTitles: string[] = []
                    const sourceLines: string[] = []
                    for (const r of settled) {
                        if (r.status === 'fulfilled' && r.value.titles.length > 0) {
                            allTitles.push(...r.value.titles)
                            sourceLines.push(`${r.value.name}:\n${r.value.titles.map(t => `  • ${t}`).join('\n')}`)
                        }
                    }

                    if (allTitles.length === 0) continue

                    const descriptionLine = subject.description
                        ? `\ndescribed as: "${subject.description}"`
                        : ''

                    const prompt = `You are a trend analyst for content creators.

You are analyzing content for a subject called "${subject.name}"${descriptionLine}.

Below are the most recent posts/videos from multiple sources related to this subject. Analyze them together and provide your analysis in TWO parts.

Format your response EXACTLY like this (keep the headers and separator exactly as shown):

**⚡ TL;DR**
[2-3 sentences MAX. The main trend right now + one actionable thing a creator should do this week. Ultra concise, for the creator in a hurry.]

---

**📊 Full Analysis**

**1. Main trend this week:**
What specific topic or format is gaining traction across these sources right now? Be concrete, not generic.

**2. What creators should know:**
What is the audience engaging with? What angle or approach is working? Give specific examples from the content analyzed.

**3. Actionable insight:**
One specific, concrete thing a creator in this niche could do THIS WEEK with this information. Not generic advice.

Write in the same language as the content. If the content is in Spanish, respond in Spanish. If in English, respond in English. Be specific and actionable. Avoid generic statements that would apply to any niche. If there is not enough data to detect a real trend, say so honestly.

Sources analyzed:
${sourceLines.join('\n\n')}`

                    let content: string
                    try {
                        const raw = await geminiWithRetry(prompt)
                        // Strip any intro line Gemini adds before the actual analysis
                        content = raw.replace(/^[^\n*1].*\n+/, '').trim()
                        await sleep(2000) // throttle between subjects
                    } catch (err) {
                        console.error(`[cron] Gemini failed for subject ${subject.name}:`, err)
                        content = sourceLines.join('\n\n')
                    }

                    // Save digest
                    await supabase.from('digests').insert({
                        user_id: profile.id,
                        subject_id: subject.id,
                        source_name: subject.name,
                        source_type: 'subject',
                        content,
                    })

                    // Fetch top trends for this subject
                    const { data: trendsRaw } = await supabase
                        .from('trends')
                        .select('topic, status, detail, strength_score')
                        .eq('subject_id', subject.id)
                        .eq('user_id', profile.id)
                        .order('strength_score', { ascending: false })
                        .limit(4)
                    const trends: DigestTrend[] = trendsRaw ?? []

                    // Fetch top thumbnail-analyzed videos for this subject's channels
                    const { data: subjectChannels } = await supabase
                        .from('channels')
                        .select('id, name')
                        .eq('subject_id', subject.id)
                    const channelIds = (subjectChannels ?? []).map(c => c.id)
                    const channelNameMap = new Map((subjectChannels ?? []).map(c => [c.id, c.name]))

                    let top_thumbnails: DigestThumbnail[] = []
                    if (channelIds.length > 0) {
                        const { data: thumbVideos } = await supabase
                            .from('videos')
                            .select('title, channel_id, thumbnail_analysis')
                            .in('channel_id', channelIds)
                            .not('thumbnail_analysis', 'is', null)
                            .limit(20)

                        top_thumbnails = (thumbVideos ?? [])
                            .filter(v => v.thumbnail_analysis?.score && v.thumbnail_analysis?.strength)
                            .sort((a, b) => (b.thumbnail_analysis.score ?? 0) - (a.thumbnail_analysis.score ?? 0))
                            .slice(0, 3)
                            .map(v => ({
                                title: v.title,
                                channel_name: channelNameMap.get(v.channel_id) ?? 'Unknown',
                                score: Number(v.thumbnail_analysis.score) || 0,
                                strength: String(v.thumbnail_analysis.strength || ''),
                            }))
                    }

                    // Send one email per subject
                    await sendDailyDigest(email, [{ subject_name: subject.name, content, trends, top_thumbnails }])
                    emailsSent++
                    await sleep(1000) // throttle between emails
                } catch (e) {
                    console.error(`[cron] subject ${subject.id}:`, e)
                }
            }

            if (emailsSent > 0) {
                results.push({ user: email, subjects: emailsSent, emailed: true })
            }
        } catch (e) {
            console.error(`[cron] user ${profile.id}:`, e)
        }
    }

    return NextResponse.json({ ok: true, processed: results.length, results })
}
