import { SupabaseClient } from '@supabase/supabase-js'
import { createServiceClient } from '@/lib/supabase/service'

// ── Snapshot comparison types ─────────────────────────────────────────────────

interface TopicData {
  topic: string
  count: number
  avg_views: number
}

interface NicheSnapshot {
  top_topics: TopicData[]
  total_videos_last_7d: number
  avg_views_last_7d: number
}

// ── Gemini (same pattern as daily-digest) ────────────────────────────────────

async function geminiGenerate(prompt: string): Promise<string> {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY_PAID
    || process.env.GOOGLE_GEMINI_API_KEY
    || process.env.GOOGLE_GEMINI_API_KEY_FREE
  if (!apiKey) throw new Error('No Gemini API key configured')

  const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro']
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

// ── Types ────────────────────────────────────────────────────────────────────

export interface VideoForAnalysis {
  title: string
  views: number
  avg_channel_views: number
  performance_ratio: number
  tags: string[]
  published_at: string
  channel_name: string
}

export interface DetectedTrend {
  topic: string
  source_platform: string
  strength_score: number
  status: 'emerging' | 'peak' | 'declining'
  detail: string
  metadata: {
    related_videos: string[]
    video_count: number
    avg_performance: number
    evidence?: string
    is_baseline?: boolean
  }
}

// ── Comparative snapshot helpers ─────────────────────────────────────────────

async function fetchComparativeSnapshots(subjectId: string): Promise<{ current: NicheSnapshot | null; previous: NicheSnapshot | null }> {
  const supabase = createServiceClient()
  const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

  const { data } = await supabase
    .from('niche_snapshots')
    .select('top_topics, total_videos_last_7d, avg_views_last_7d, snapshot_date')
    .eq('subject_id', subjectId)
    .gte('snapshot_date', fourteenDaysAgo)
    .order('snapshot_date', { ascending: false })
    .limit(14)

  if (!data || data.length < 2) return { current: data?.[0] ?? null, previous: null }
  return { current: data[0], previous: data[data.length - 1] }
}

// ── Core AI detection ────────────────────────────────────────────────────────

export async function detectTrends(
  videos: VideoForAnalysis[],
  subjectId?: string,
): Promise<DetectedTrend[]> {
  let prompt: string
  let isBaseline = true

  if (subjectId) {
    const { current, previous } = await fetchComparativeSnapshots(subjectId)
    if (current && previous) {
      isBaseline = false
      prompt = buildComparativePrompt(videos, current, previous)
    } else {
      prompt = buildBaselinePrompt(videos)
    }
  } else {
    prompt = buildBaselinePrompt(videos)
  }

  let raw = ''
  try {
    raw = await geminiGenerate(prompt)
    const cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()
    const parsed = JSON.parse(cleaned)
    if (!Array.isArray(parsed)) return []

    return parsed
      .filter((t: any) => t.topic && typeof t.strength_score === 'number')
      .map((t: any): DetectedTrend => ({
        topic: String(t.topic).slice(0, 100),
        source_platform: 'youtube',
        strength_score: Math.max(0, Math.min(1, Number(t.strength_score))),
        status: ['emerging', 'peak', 'declining'].includes(t.status) ? t.status : 'emerging',
        detail: String(t.detail ?? '').slice(0, 500),
        metadata: {
          related_videos: Array.isArray(t.related_videos) ? t.related_videos.slice(0, 10) : [],
          video_count: Number(t.video_count ?? 0),
          avg_performance: Number(t.avg_performance ?? 0),
          evidence: t.evidence ? String(t.evidence).slice(0, 300) : undefined,
          is_baseline: isBaseline,
        },
      }))
  } catch (err) {
    console.error('Trend parsing error:', err, '\nRaw:', raw.slice(0, 500))
    return []
  }
}

function buildComparativePrompt(
  videos: VideoForAnalysis[],
  current: NicheSnapshot,
  previous: NicheSnapshot,
): string {
  const prevMap = new Map((previous.top_topics ?? []).map((t: { topic: string; count: number; avg_views: number }) => [t.topic, t]))
  const currentTopics: { topic: string; count: number; avg_views: number; growthRate: number | null; change: string }[] = (current.top_topics ?? []).map((t: { topic: string; count: number; avg_views: number }) => {
    const prev = prevMap.get(t.topic)
    if (!prev) return { ...t, growthRate: null, change: 'new' }
    const gr = prev.count > 0 ? Math.round(((t.count - prev.count) / prev.count) * 100) : 100
    return { ...t, prevCount: prev.count, growthRate: gr, change: gr > 50 ? 'rising' : gr < -30 ? 'falling' : 'stable' }
  })

  const rising = currentTopics.filter(t => t.change === 'rising' || t.change === 'new')
  const falling = currentTopics.filter(t => t.change === 'falling')

  return `You are a content strategy analyst. Use REAL comparative data from the past 7 days vs previous 7 days to identify trends.

TOPICS GROWING THIS WEEK vs LAST WEEK:
${rising.map(t => `- "${t.topic}": ${t.count} videos this week${t.growthRate !== null ? ` (${t.growthRate > 0 ? '+' : ''}${t.growthRate}% vs last week)` : ' (NEW)'}, avg ${t.avg_views.toLocaleString()} views`).join('\n') || '(none)'}

TOPICS DECLINING:
${falling.map(t => `- "${t.topic}": ${t.growthRate}% drop in mentions`).join('\n') || '(none)'}

WEEK OVERVIEW: ${current.total_videos_last_7d} videos published, avg ${current.avg_views_last_7d.toLocaleString()} views (vs ${previous.total_videos_last_7d} videos, avg ${previous.avg_views_last_7d.toLocaleString()} views last week)

TOP PERFORMING VIDEOS THIS WEEK:
${videos.slice(0, 12).map(v => `- "${v.title}" by ${v.channel_name} — ${v.views.toLocaleString()} views (${v.performance_ratio}x avg)`).join('\n')}

Identify 3-7 trends. For each:
- topic: specific name (2-5 words)
- status: "emerging" (new or +50% growth), "peak" (dominant, stable), "declining" (-30%+ drop)
- strength_score: 0.0–1.0 based on video count, view performance, and growth
- detail: one actionable sentence for creators (specific, not generic)
- evidence: one sentence citing specific videos or data that support this trend
- related_videos: titles of videos that relate
- video_count: number of related videos
- avg_performance: average performance_ratio

Respond ONLY with a JSON array, no markdown:
[{"topic":"...","strength_score":0.85,"status":"emerging","detail":"...","evidence":"...","related_videos":["..."],"video_count":3,"avg_performance":2.4}]`
}

function buildBaselinePrompt(videos: VideoForAnalysis[]): string {
  return `You are a content strategy analyst performing a BASELINE scan (no historical comparison available yet).

TOP PERFORMING VIDEOS (last 30 days, ordered by performance):
${videos.slice(0, 20).map(v => `- "${v.title}" by ${v.channel_name} — ${v.views.toLocaleString()} views (${v.performance_ratio}x channel avg), tags: ${(v.tags ?? []).slice(0, 4).join(', ')}`).join('\n')}

Identify 3-6 content patterns. Since this is a baseline scan without historical data, mark all as "emerging" unless a pattern is clearly dominant (use "peak" only if 4+ videos cover the same topic with high performance).

Respond ONLY with a JSON array, no markdown:
[{"topic":"...","strength_score":0.8,"status":"emerging","detail":"...","evidence":"...","related_videos":["..."],"video_count":3,"avg_performance":2.1}]`
}

// ── Subject-level detection (shared by /detect and /detect-all) ──────────────

function formatViews(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${Math.floor(n / 1_000)}K`
  return String(n)
}

export async function detectTrendsForSubject(
  supabase: SupabaseClient,
  userId: string,
  subjectId: string
): Promise<{ trendsDetected: number; alertsCreated: number; videosAnalyzed: number; error?: string }> {
  // 1. Get channels for this subject
  const { data: channels } = await supabase
    .from('channels')
    .select('id, name, avg_views_per_video')
    .eq('subject_id', subjectId)
    .eq('user_id', userId)

  if (!channels || channels.length === 0) {
    return { trendsDetected: 0, alertsCreated: 0, videosAnalyzed: 0, error: 'No channels found for this subject' }
  }

  const channelIds = channels.map(c => c.id)
  const channelMap = new Map(channels.map(c => [c.id, c]))

  // 2. Get recent videos (no !inner join)
  const { data: videos } = await supabase
    .from('videos')
    .select('id, title, views, tags, published_at, channel_id')
    .in('channel_id', channelIds)
    .gte('published_at', new Date(Date.now() - 30 * 86400000).toISOString())
    .order('published_at', { ascending: false })
    .limit(100)

  if (!videos || videos.length < 3) {
    return {
      trendsDetected: 0, alertsCreated: 0, videosAnalyzed: videos?.length ?? 0,
      error: 'Need at least 3 recent videos to detect trends. Sync more channels first.',
    }
  }

  // 3. Build VideoForAnalysis array
  const videosForAnalysis: VideoForAnalysis[] = videos.map(v => {
    const ch = channelMap.get(v.channel_id)
    const avg = ch?.avg_views_per_video ?? 0
    return {
      title: v.title,
      views: v.views ?? 0,
      avg_channel_views: avg,
      performance_ratio: avg > 0 ? Math.round((v.views / avg) * 10) / 10 : 1,
      tags: v.tags ?? [],
      published_at: v.published_at,
      channel_name: ch?.name ?? 'Unknown',
    }
  })

  // 4. Call AI (passes subjectId so comparative snapshots are used when available)
  const detectedTrends = await detectTrends(videosForAnalysis, subjectId)

  // 5. Mark old trends as dead
  await supabase
    .from('trends')
    .update({ status: 'dead', updated_at: new Date().toISOString() })
    .eq('subject_id', subjectId)
    .eq('user_id', userId)
    .neq('status', 'dead')

  // 6. Insert new trends
  let trendsDetected = 0
  if (detectedTrends.length > 0) {
    const { error: insertError } = await supabase.from('trends').insert(
      detectedTrends.map(t => ({
        subject_id: subjectId,
        user_id: userId,
        topic: t.topic,
        source_platform: t.source_platform,
        strength_score: t.strength_score,
        status: t.status,
        detail: t.detail,
        metadata: t.metadata,
        first_detected_at: new Date().toISOString(),
      }))
    )
    if (!insertError) trendsDetected = detectedTrends.length
    else console.error('Trends insert error:', insertError)
  }

  // 7. Alerts for strong trends
  let alertsCreated = 0
  const strongTrends = detectedTrends.filter(t => t.strength_score > 0.7)
  if (strongTrends.length > 0) {
    await supabase.from('alerts').insert(
      strongTrends.map(t => ({
        subject_id: subjectId,
        user_id: userId,
        type: 'emerging_trend',
        title: `"${t.topic}" detected as ${t.status}`,
        message: t.detail,
        data: { strength: t.strength_score, video_count: t.metadata.video_count },
      }))
    )
    alertsCreated += strongTrends.length
  }

  // 8. Alerts for viral videos
  const viralVideos = videosForAnalysis.filter(v => v.performance_ratio >= 3)
  if (viralVideos.length > 0) {
    const { data: existingAlerts } = await supabase
      .from('alerts')
      .select('title')
      .eq('subject_id', subjectId)
      .eq('user_id', userId)
      .eq('type', 'viral_video')
      .gte('created_at', new Date(Date.now() - 7 * 86400000).toISOString())

    const existingTitles = new Set((existingAlerts ?? []).map((a: any) => a.title))

    const viralAlerts = viralVideos
      .filter(v => {
        const t = `${v.channel_name} video hit ${v.performance_ratio}x average`
        return !existingTitles.has(t)
      })
      .slice(0, 3)
      .map(v => ({
        subject_id: subjectId,
        user_id: userId,
        type: 'viral_video',
        title: `${v.channel_name} video hit ${v.performance_ratio}x average`,
        message: `"${v.title}" — ${formatViews(v.views)} views vs ${formatViews(v.avg_channel_views)} avg`,
        data: { views: v.views, performance_ratio: v.performance_ratio },
      }))

    if (viralAlerts.length > 0) {
      await supabase.from('alerts').insert(viralAlerts)
      alertsCreated += viralAlerts.length
    }
  }

  return { trendsDetected, alertsCreated, videosAnalyzed: videosForAnalysis.length }
}
