import { createServiceClient } from '@/lib/supabase/service'

interface TopicData {
  topic: string
  count: number
  avg_views: number
}

interface VideoRow {
  title: string
  views: number
  tags: string[] | null
  platform_video_id: string
}

const STOPWORDS = new Set([
  'the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'and', 'or', 'but',
  'is', 'are', 'was', 'i', 'my', 'you', 'your', 'this', 'that', 'with', 'how',
  'what', 'why', 'when', 'vs', 'be', 'do', 'it', 'its', 'from', 'by', 'as',
  'have', 'had', 'has', 'will', 'not', 'no', 'so', 'if', 'up', 'out', 'get',
])

function extractTopics(videos: VideoRow[]): TopicData[] {
  const topicMap = new Map<string, { count: number; totalViews: number }>()

  for (const video of videos) {
    const titleWords = video.title.toLowerCase().split(/\s+/)
    const keywords: string[] = []

    // Unigrams from title
    for (const w of titleWords) {
      const clean = w.replace(/[^a-z0-9áéíóúñ]/gi, '').toLowerCase()
      if (clean.length > 3 && !STOPWORDS.has(clean)) keywords.push(clean)
    }

    // Bigrams from title
    for (let i = 0; i < titleWords.length - 1; i++) {
      const a = titleWords[i].replace(/[^a-z0-9]/gi, '')
      const b = titleWords[i + 1].replace(/[^a-z0-9]/gi, '')
      if (a.length > 2 && b.length > 2 && !STOPWORDS.has(a) && !STOPWORDS.has(b)) {
        keywords.push(`${a} ${b}`)
      }
    }

    // Tags
    for (const tag of video.tags ?? []) {
      const t = tag.toLowerCase().trim()
      if (t.length > 3 && !STOPWORDS.has(t)) keywords.push(t)
    }

    const seen = new Set<string>()
    for (const kw of keywords) {
      if (seen.has(kw)) continue
      seen.add(kw)
      const existing = topicMap.get(kw) ?? { count: 0, totalViews: 0 }
      topicMap.set(kw, { count: existing.count + 1, totalViews: existing.totalViews + (video.views ?? 0) })
    }
  }

  return Array.from(topicMap.entries())
    .filter(([, d]) => d.count >= 2)
    .sort((a, b) => b[1].count - a[1].count || b[1].totalViews - a[1].totalViews)
    .slice(0, 20)
    .map(([topic, d]) => ({
      topic,
      count: d.count,
      avg_views: Math.round(d.totalViews / d.count),
    }))
}

export async function generateNicheSnapshot(subjectId: string): Promise<void> {
  const supabase = createServiceClient()
  const today = new Date().toISOString().split('T')[0]
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

  const { data: channels } = await supabase
    .from('channels')
    .select('id')
    .eq('subject_id', subjectId)

  if (!channels || channels.length === 0) return

  const channelIds = channels.map(c => c.id)

  const { data: videos } = await supabase
    .from('videos')
    .select('title, views, tags, platform_video_id')
    .in('channel_id', channelIds)
    .gte('published_at', sevenDaysAgo)
    .order('views', { ascending: false })

  const recentVideos = (videos ?? []) as VideoRow[]
  const avgViews = recentVideos.length > 0
    ? Math.round(recentVideos.reduce((s, v) => s + (v.views ?? 0), 0) / recentVideos.length)
    : 0

  const topTopics = extractTopics(recentVideos)
  const topVideoIds = recentVideos.slice(0, 5).map(v => v.platform_video_id).filter(Boolean)

  await supabase
    .from('niche_snapshots')
    .upsert({
      subject_id: subjectId,
      snapshot_date: today,
      total_channels: channels.length,
      total_videos_last_7d: recentVideos.length,
      avg_views_last_7d: avgViews,
      top_topics: topTopics,
      top_video_ids: topVideoIds,
    }, { onConflict: 'subject_id,snapshot_date' })
}
