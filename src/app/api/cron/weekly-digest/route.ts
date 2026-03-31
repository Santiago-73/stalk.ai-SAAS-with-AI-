import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'
import { sendWeeklyDigest } from '@/lib/email'

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createServiceClient()
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

  // Only Pro/Ultra users with email_digest_enabled
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, email, plan, email_digest_enabled')
    .in('plan', ['pro', 'ultra'])
    .eq('email_digest_enabled', true)
    .not('email', 'is', null)

  if (!profiles || profiles.length === 0) {
    return NextResponse.json({ sent: 0 })
  }

  let sent = 0

  for (const profile of profiles) {
    if (!profile.email) continue

    // Get all subjects for this user
    const { data: subjects } = await supabase
      .from('subjects')
      .select('id, name')
      .eq('user_id', profile.id)

    for (const subject of subjects ?? []) {
      try {
        // Fetch top emerging trends for this subject
        const { data: trends } = await supabase
          .from('trends')
          .select('topic, status, detail, strength_score')
          .eq('subject_id', subject.id)
          .eq('user_id', profile.id)
          .neq('status', 'dead')
          .order('strength_score', { ascending: false })
          .limit(5)

        // Fetch top videos from last 7 days
        const { data: channels } = await supabase
          .from('channels')
          .select('id, name')
          .eq('subject_id', subject.id)

        const channelIds = (channels ?? []).map((c: { id: string }) => c.id)
        const channelNameMap = new Map((channels ?? []).map((c: { id: string; name: string }) => [c.id, c.name]))

        const { data: videos } = channelIds.length > 0
          ? await supabase
              .from('videos')
              .select('title, views, channel_id, platform_video_id')
              .in('channel_id', channelIds)
              .gte('published_at', sevenDaysAgo)
              .order('views', { ascending: false })
              .limit(5)
          : { data: [] }

        if ((!trends || trends.length === 0) && (!videos || videos.length === 0)) continue

        await sendWeeklyDigest(
          profile.email,
          subject.name,
          trends ?? [],
          (videos ?? []).map((v: { title: string; views: number; channel_id: string; platform_video_id?: string }) => ({
            title: v.title,
            views: v.views ?? 0,
            channel_name: channelNameMap.get(v.channel_id) ?? 'Unknown',
            platform_video_id: v.platform_video_id,
          })),
        )
        sent++
      } catch (err) {
        console.error(`Weekly digest error for ${profile.email} / ${subject.id}:`, err)
      }
    }
  }

  return NextResponse.json({ sent })
}
