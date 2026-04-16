import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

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

export async function POST(_req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('plan').eq('id', user.id).single()
  const plan = profile?.plan ?? 'free'
  if (plan === 'free') {
    return NextResponse.json({ error: 'Thumbnail analysis is available on Pro and Ultra plans' }, { status: 403 })
  }

  // Fetch videos without analysis
  const { data: videosRaw } = await supabase
    .from('videos')
    .select('id, title, views, likes, tags, thumbnail_url, channel_id')
    .eq('user_id', user.id)
    .not('thumbnail_url', 'is', null)
    .is('thumbnail_analysis', null)
    .order('views', { ascending: false })
    .limit(20)

  if (!videosRaw || videosRaw.length === 0) {
    return NextResponse.json({
      error: 'No thumbnails to analyze — all videos are already analyzed or none available.'
    }, { status: 400 })
  }

  // Fetch channel data separately
  const channelIds = [...new Set(videosRaw.map(v => v.channel_id).filter(Boolean))]
  const { data: channelsRaw } = await supabase
    .from('channels')
    .select('id, name, avg_views_per_video')
    .in('id', channelIds)
  const channelMap = new Map((channelsRaw ?? []).map(c => [c.id, c]))

  const thumbnailData = videosRaw.map(v => {
    const ch = channelMap.get(v.channel_id)
    const avg = ch?.avg_views_per_video ?? 0
    return {
      id: v.id,
      title: v.title,
      views: v.views ?? 0,
      tags: (v.tags ?? []).slice(0, 5),
      channel: ch?.name ?? 'Unknown',
      thumbnail_url: v.thumbnail_url,
      performance: avg > 0 ? Math.round((v.views / avg) * 10) / 10 : 1,
    }
  })

  const prompt = `You are a YouTube thumbnail strategy analyst for content creators.

I have ${thumbnailData.length} YouTube videos with their performance data. Your job is to analyze the TITLES and TAGS of these videos (which strongly correlate with thumbnail content and style) and identify patterns that explain why some thumbnails outperform others.

VIDEOS DATA (sorted by views, performance = views / channel average):
${JSON.stringify(thumbnailData.map(v => ({
  title: v.title,
  tags: v.tags,
  channel: v.channel,
  views: v.views,
  performance: v.performance,
})), null, 2)}

ANALYZE and respond with ONLY JSON, no markdown fences:
{
  "what_works": ["specific insight 1", "specific insight 2", "specific insight 3"],
  "what_to_avoid": ["specific issue 1", "specific issue 2"],
  "tips": ["actionable tip 1", "actionable tip 2", "actionable tip 3", "actionable tip 4"],
  "patterns": {
    "top_performers": {
      "title_style": "description of title patterns in high-performing videos",
      "common_topics": ["topic1", "topic2"],
      "emotional_tone": ["tone1", "tone2"]
    }
  },
  "individual": [
    {
      "title": "exact video title from the list",
      "score": 7.5,
      "composition": "inferred composition style (e.g. face closeup, text-heavy, before/after, challenge)",
      "emotional_tone": "excitement",
      "has_face": true,
      "has_text": true,
      "dominant_theme": "main theme of the thumbnail",
      "strength": "what makes this thumbnail likely to work",
      "weakness": "one thing that could be improved"
    }
  ]
}

Focus on patterns that are ACTIONABLE for a creator. Be specific, not generic.`

  let raw = ''
  try {
    raw = await geminiGenerate(prompt)
    const cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()
    const analysis = JSON.parse(cleaned)

    // Save individual analysis to each video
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

    return NextResponse.json({
      success: true,
      thumbnails_analyzed: analyzedCount,
      insights: {
        what_works: analysis.what_works ?? [],
        what_to_avoid: analysis.what_to_avoid ?? [],
        tips: analysis.tips ?? [],
        patterns: analysis.patterns ?? {},
      },
    })
  } catch (err) {
    console.error('Thumbnail analysis error:', err, '\nRaw:', raw.slice(0, 300))
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Analysis failed' }, { status: 500 })
  }
}
