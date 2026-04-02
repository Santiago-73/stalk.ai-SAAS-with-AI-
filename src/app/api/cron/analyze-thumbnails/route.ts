import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

async function geminiGenerate(prompt: string): Promise<string> {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY_PAID
    || process.env.GOOGLE_GEMINI_API_KEY
    || process.env.GOOGLE_GEMINI_API_KEY_FREE
  if (!apiKey) throw new Error('No Gemini API key configured')

  const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash']
  let lastErr = ''
  for (const model of models) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        signal: AbortSignal.timeout(60000),
      }
    )
    if (res.status === 404) { lastErr = `${model} not found`; continue }
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text().catch(() => '')).slice(0, 200)}`)
    const text = (await res.json())?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
    if (text) return text
  }
  throw new Error(`No working Gemini model. Last: ${lastErr}`)
}

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createServiceClient()

  // Get all users with unanalyzed thumbnails
  const { data: videos } = await supabase
    .from('videos')
    .select('id, title, views, tags, thumbnail_url, channel_id, user_id')
    .not('thumbnail_url', 'is', null)
    .is('thumbnail_analysis', null)
    .order('views', { ascending: false })
    .limit(200)

  if (!videos || videos.length === 0) {
    return NextResponse.json({ ok: true, message: 'No unanalyzed thumbnails', analyzed: 0 })
  }

  // Group by user_id
  const byUser = new Map<string, typeof videos>()
  for (const v of videos) {
    if (!byUser.has(v.user_id)) byUser.set(v.user_id, [])
    byUser.get(v.user_id)!.push(v)
  }

  let totalAnalyzed = 0
  const results: { user_id: string; analyzed: number; error?: string }[] = []

  for (const [userId, userVideos] of byUser) {
    try {
      // Get channel avg views for performance calc
      const channelIds = [...new Set(userVideos.map(v => v.channel_id).filter(Boolean))]
      const { data: channels } = await supabase
        .from('channels')
        .select('id, name, avg_views_per_video')
        .in('id', channelIds)
      const channelMap = new Map((channels ?? []).map(c => [c.id, c]))

      // Take up to 20 videos per user
      const batch = userVideos.slice(0, 20)
      const thumbnailData = batch.map(v => {
        const ch = channelMap.get(v.channel_id)
        const avg = ch?.avg_views_per_video ?? 0
        return {
          id: v.id,
          title: v.title,
          views: v.views ?? 0,
          tags: (v.tags ?? []).slice(0, 5),
          channel: ch?.name ?? 'Unknown',
          performance: avg > 0 ? Math.round((v.views / avg) * 10) / 10 : 1,
        }
      })

      const prompt = `You are a YouTube thumbnail strategy analyst for content creators.

I have ${thumbnailData.length} YouTube videos with their performance data. Analyze TITLES and TAGS to identify patterns that explain why some thumbnails outperform others.

VIDEOS DATA (sorted by views, performance = views / channel average):
${JSON.stringify(thumbnailData.map(v => ({
  title: v.title, tags: v.tags, channel: v.channel, views: v.views, performance: v.performance,
})), null, 2)}

Respond with ONLY valid JSON, no markdown fences:
{
  "individual": [
    {
      "title": "exact video title",
      "score": 7.5,
      "composition": "face closeup / text-heavy / before-after / challenge",
      "emotional_tone": "excitement",
      "has_face": true,
      "has_text": true,
      "dominant_theme": "main theme",
      "strength": "what makes this thumbnail likely to work",
      "weakness": "one thing to improve"
    }
  ]
}`

      const raw = await geminiGenerate(prompt)
      const cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()
      const analysis = JSON.parse(cleaned)

      let analyzedCount = 0
      for (const ind of (analysis.individual ?? [])) {
        const video = thumbnailData.find(v => v.title === ind.title)
        if (!video) continue
        await supabase.from('videos').update({
          thumbnail_analysis: {
            score: Number(ind.score) || 5,
            composition: String(ind.composition || ''),
            emotional_tone: String(ind.emotional_tone || ''),
            has_face: Boolean(ind.has_face),
            has_text: Boolean(ind.has_text),
            dominant_theme: String(ind.dominant_theme || ''),
            strength: String(ind.strength || ''),
            weakness: String(ind.weakness || ''),
            analyzed_at: new Date().toISOString(),
          }
        }).eq('id', video.id)
        analyzedCount++
      }

      totalAnalyzed += analyzedCount
      results.push({ user_id: userId, analyzed: analyzedCount })
      await sleep(1000) // throttle between users
    } catch (err) {
      console.error(`[cron/analyze-thumbnails] user ${userId}:`, err)
      results.push({ user_id: userId, analyzed: 0, error: String(err) })
    }
  }

  return NextResponse.json({ ok: true, total_analyzed: totalAnalyzed, users: results.length, results })
}
