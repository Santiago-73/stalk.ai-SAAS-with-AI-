import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { resolveChannelUrl, getLatestVideos } from '@/lib/api/youtube'

/**
 * POST /api/my-channel/sync
 *
 * Two modes:
 *   { url: string }        → add a new channel (or sync existing by URL)
 *   { channel_id: string } → resync an existing channel by its DB id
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
    return NextResponse.json({ error: 'My Channel is available on Pro and Ultra plans' }, { status: 403 })
  }

  const body = await req.json()
  const { url, channel_id } = body as { url?: string; channel_id?: string }

  let resolveTarget: string | null = null
  let existingChannelId: string | null = null

  if (channel_id) {
    // Resync mode: look up existing channel
    const { data: existing, error: lookupError } = await supabase
      .from('user_channels')
      .select('id, platform_channel_id')
      .eq('id', channel_id)
      .eq('user_id', user.id)
      .single()

    if (lookupError || !existing) {
      return NextResponse.json({ error: 'Channel not found' }, { status: 404 })
    }
    resolveTarget = existing.platform_channel_id
    existingChannelId = existing.id
  } else if (url) {
    resolveTarget = url
  } else {
    return NextResponse.json({ error: 'Missing url or channel_id' }, { status: 400 })
  }

  const channelData = await resolveChannelUrl(resolveTarget!)
  if (!channelData) {
    return NextResponse.json({ error: 'Could not find YouTube channel for this URL' }, { status: 404 })
  }

  let userChannelId: string

  if (existingChannelId) {
    // Update existing channel
    const { error: updateError } = await supabase
      .from('user_channels')
      .update({
        name: channelData.name,
        avatar_url: channelData.avatar_url,
        subscribers: channelData.subscribers,
        total_views: channelData.total_views,
        last_synced_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', existingChannelId)

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }
    userChannelId = existingChannelId
  } else {
    // Check if this channel already exists for this user
    const { data: existing2 } = await supabase
      .from('user_channels')
      .select('id')
      .eq('user_id', user.id)
      .eq('platform_channel_id', channelData.platform_channel_id)
      .maybeSingle()

    if (existing2) {
      // Update existing entry
      const { error: updateErr } = await supabase
        .from('user_channels')
        .update({
          name: channelData.name,
          avatar_url: channelData.avatar_url,
          subscribers: channelData.subscribers,
          total_views: channelData.total_views,
          last_synced_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing2.id)

      if (updateErr) {
        return NextResponse.json({ error: updateErr.message }, { status: 500 })
      }
      userChannelId = existing2.id
    } else {
      // Insert new channel
      const { data: inserted, error: insertErr } = await supabase
        .from('user_channels')
        .insert({
          user_id: user.id,
          platform: 'youtube',
          platform_channel_id: channelData.platform_channel_id,
          name: channelData.name,
          avatar_url: channelData.avatar_url,
          subscribers: channelData.subscribers,
          total_views: channelData.total_views,
          last_synced_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select('id')
        .single()

      if (insertErr || !inserted) {
        console.error('user_channels insert error:', insertErr)
        return NextResponse.json({
          error: insertErr?.message ?? 'Failed to save channel. Make sure to run the SQL migration in Supabase.'
        }, { status: 500 })
      }
      userChannelId = inserted.id
    }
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
      .eq('id', userChannelId)

    for (const video of videos) {
      const performanceRatio = avgViews > 0 ? video.views / avgViews : null
      await supabase.from('user_channel_videos').upsert({
        user_channel_id: userChannelId,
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
      id: userChannelId,
      name: channelData.name,
      subscribers: channelData.subscribers,
      avatar_url: channelData.avatar_url,
    },
    videos_synced: videoCount,
  })
}
