import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { resolveChannelUrl, getLatestVideos } from '@/lib/api/youtube'

/**
 * POST /api/my-channel/sync
 * Body: { url: string }
 * Syncs the user's own YouTube channel into user_channels + user_channel_videos.
 * Rate limited to 1 sync per 30 minutes.
 */
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Only Pro / Ultra
  const { data: profile } = await supabase
    .from('profiles')
    .select('plan')
    .eq('id', user.id)
    .single()

  if (!profile || profile.plan === 'free') {
    return NextResponse.json({ error: 'Mi Canal is available on Pro and Ultra plans' }, { status: 403 })
  }

  const { url } = await req.json()

  // Rate limit: 30 minutes between syncs
  const { data: existing } = await supabase
    .from('user_channels')
    .select('id, last_synced_at, platform_channel_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (existing?.last_synced_at) {
    const diffMin = (Date.now() - new Date(existing.last_synced_at).getTime()) / 60000
    if (diffMin < 30) {
      return NextResponse.json(
        { error: `Sync available in ${Math.ceil(30 - diffMin)} minutes` },
        { status: 429 }
      )
    }
  }

  // Resolve URL: if resync, use existing platform_channel_id; otherwise resolve from URL
  const resolveTarget = (!url || url === '__resync__')
    ? (existing?.platform_channel_id ?? null)
    : url

  if (!resolveTarget) {
    return NextResponse.json({ error: 'Missing url' }, { status: 400 })
  }

  const channelData = await resolveChannelUrl(resolveTarget)
  if (!channelData) {
    return NextResponse.json({ error: 'Could not find YouTube channel for this URL' }, { status: 404 })
  }

  // Upsert user_channels (one per user)
  const { data: userChannel, error: ucError } = await supabase
    .from('user_channels')
    .upsert({
      user_id: user.id,
      platform: 'youtube',
      platform_channel_id: channelData.platform_channel_id,
      name: channelData.name,
      avatar_url: channelData.avatar_url,
      subscribers: channelData.subscribers,
      total_views: channelData.total_views,
      last_synced_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' })
    .select('id')
    .single()

  if (ucError || !userChannel) {
    console.error('user_channels upsert error:', ucError)
    return NextResponse.json({ error: 'Failed to save channel' }, { status: 500 })
  }

  // Fetch and save latest videos
  let videoCount = 0
  if (channelData.uploads_playlist_id) {
    const videos = await getLatestVideos(channelData.uploads_playlist_id, 20)

    const avgViews = videos.length > 0
      ? Math.round(videos.reduce((s, v) => s + v.views, 0) / videos.length)
      : 0

    await supabase
      .from('user_channels')
      .update({ avg_views_per_video: avgViews, video_count: videos.length })
      .eq('id', userChannel.id)

    for (const video of videos) {
      const performanceRatio = avgViews > 0 ? video.views / avgViews : null
      await supabase.from('user_channel_videos').upsert({
        user_channel_id: userChannel.id,
        platform_video_id: video.platform_video_id,
        title: video.title,
        published_at: video.published_at,
        views: video.views,
        likes: video.likes,
        comments: video.comments,
        duration_seconds: video.duration_seconds,
        thumbnail_url: video.thumbnail_url,
        tags: video.tags,
        category: video.category,
        performance_ratio: performanceRatio,
      }, { onConflict: 'platform_video_id' })
      videoCount++
    }
  }

  return NextResponse.json({
    success: true,
    channel: {
      id: userChannel.id,
      name: channelData.name,
      subscribers: channelData.subscribers,
      avatar_url: channelData.avatar_url,
    },
    videos_synced: videoCount,
  })
}
