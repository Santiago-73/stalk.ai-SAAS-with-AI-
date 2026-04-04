export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { TrendingUp, Play, Eye, BarChart2, Users, Plus } from 'lucide-react'
import SyncMyChannelButton from './_components/SyncMyChannelButton'
import DeleteChannelButton from './_components/DeleteChannelButton'

function formatNum(n: number | null | undefined) {
  if (!n) return '—'
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${Math.floor(n / 1_000)}K`
  return String(n)
}

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

function ratioColor(r: number | null) {
  if (!r) return 'var(--text-muted)'
  if (r >= 1.5) return '#10b981'
  if (r >= 0.8) return '#f59e0b'
  return '#f87171'
}

export default async function MyChannelPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const userId = user?.id ?? ''

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan')
    .eq('id', userId)
    .single()

  const isPro = profile?.plan === 'pro' || profile?.plan === 'ultra'
  if (!isPro) redirect('/dashboard')

  // Fetch all user channels
  const { data: channels } = await supabase
    .from('user_channels')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })

  // Fetch recent videos for all channels
  const channelIds = (channels ?? []).map(c => c.id)
  const { data: allVideos } = channelIds.length > 0
    ? await supabase
        .from('user_channel_videos')
        .select('id, user_channel_id, title, views, published_at, thumbnail_url, performance_ratio')
        .in('user_channel_id', channelIds)
        .order('published_at', { ascending: false })
        .limit(20)
    : { data: [] }

  // Niche channels for comparison
  const { data: nicheChannels } = await supabase
    .from('channels')
    .select('avg_views_per_video')
    .eq('user_id', userId)

  const nicheAvgViews = nicheChannels && nicheChannels.length > 0
    ? Math.round(nicheChannels.reduce((s, c) => s + (c.avg_views_per_video ?? 0), 0) / nicheChannels.length)
    : null

  const hasChannels = channels && channels.length > 0

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>My Channels</h1>
        <Link href="/dashboard/my-channel/setup" style={{
          display: 'flex', alignItems: 'center', gap: 7,
          padding: '9px 18px', borderRadius: 10, textDecoration: 'none',
          background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)',
          color: 'var(--accent-bright)', fontSize: 13, fontWeight: 600,
        }}>
          <Plus size={15} /> Add channel
        </Link>
      </div>

      {/* No channels state */}
      {!hasChannels && (
        <div style={{
          textAlign: 'center', padding: '60px 24px',
          background: 'var(--bg-secondary)', border: '1px solid var(--border)',
          borderRadius: 16,
        }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>📺</div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
            Connect your YouTube channel
          </h2>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 24, maxWidth: 400, margin: '0 auto 24px' }}>
            Link your channel to compare your performance against your niche.
          </p>
          <Link href="/dashboard/my-channel/setup" style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '11px 24px', borderRadius: 10, textDecoration: 'none',
            background: 'var(--accent)', color: 'white', fontSize: 14, fontWeight: 600,
          }}>
            <Plus size={16} /> Connect channel
          </Link>
        </div>
      )}

      {/* Channel cards */}
      {hasChannels && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 32 }}>
          {channels!.map(channel => {
            const channelAvgViews = channel.avg_views_per_video ?? 0
            const channelPosition = nicheChannels
              ? nicheChannels.filter(c => (c.avg_views_per_video ?? 0) > channelAvgViews).length + 1
              : null

            return (
              <div key={channel.id} style={{
                background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                borderRadius: 16, padding: '20px 24px',
              }}>
                {/* Channel header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20, flexWrap: 'wrap' }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12, flexShrink: 0,
                    background: channel.avatar_url ? `url(${channel.avatar_url}) center/cover` : 'rgba(124,58,237,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--accent-bright)', fontWeight: 800, fontSize: 20,
                    border: '2px solid rgba(124,58,237,0.25)',
                  }}>
                    {!channel.avatar_url && channel.name.charAt(0)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>{channel.name}</span>
                      <Play size={14} color="#ff4444" />
                    </div>
                    {channel.last_synced_at && (
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                        Synced {timeAgo(channel.last_synced_at)}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <SyncMyChannelButton channelId={channel.id} />
                    <DeleteChannelButton channelId={channel.id} channelName={channel.name} />
                  </div>
                </div>

                {/* KPIs */}
                <div style={{
                  display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                  gap: 10, marginBottom: nicheAvgViews ? 16 : 0,
                }}>
                  {[
                    { label: 'Subscribers', value: formatNum(channel.subscribers), icon: <Users size={15} color="#7c3aed" /> },
                    { label: 'Avg views', value: formatNum(channel.avg_views_per_video), icon: <Eye size={15} color="#06b6d4" /> },
                    { label: 'Videos', value: formatNum(channel.video_count), icon: <Play size={15} color="#f59e0b" /> },
                    { label: '30d growth', value: channel.growth_rate_30d ? `${channel.growth_rate_30d > 0 ? '+' : ''}${channel.growth_rate_30d.toFixed(1)}%` : '—', icon: <TrendingUp size={15} color="#10b981" /> },
                  ].map(kpi => (
                    <div key={kpi.label} style={{
                      background: 'var(--bg-primary)', border: '1px solid var(--border)',
                      borderRadius: 10, padding: '12px 14px',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                        {kpi.icon}
                        <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          {kpi.label}
                        </span>
                      </div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>
                        {kpi.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Comparison bar */}
                {nicheAvgViews !== null && nicheAvgViews > 0 && (
                  <div style={{
                    marginTop: 12, padding: '12px 14px',
                    background: 'var(--bg-primary)', border: '1px solid var(--border)',
                    borderRadius: 10,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                      <BarChart2 size={13} color="var(--accent-bright)" />
                      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)' }}>
                        vs niche average · #{channelPosition} of {(nicheChannels?.length ?? 0) + 1} · Niche avg: {formatNum(nicheAvgViews)} views
                      </span>
                    </div>
                    <div style={{ height: 5, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', borderRadius: 99,
                        background: 'linear-gradient(90deg, #7c3aed, #e879f9)',
                        width: `${Math.min(100, (channelAvgViews / nicheAvgViews) * 100)}%`,
                      }} />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Recent videos across all channels */}
      {allVideos && allVideos.length > 0 && (
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 14 }}>
            Recent videos
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {allVideos.map(video => (
              <div key={video.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                borderRadius: 12, padding: '10px 14px',
              }}>
                <div style={{
                  width: 72, height: 42, borderRadius: 8, flexShrink: 0,
                  background: video.thumbnail_url
                    ? `url(${video.thumbnail_url}) center/cover`
                    : 'rgba(124,58,237,0.15)',
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 13, fontWeight: 600, color: 'var(--text-primary)',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {video.title}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                    {formatNum(video.views)} views · {video.published_at ? timeAgo(video.published_at) : ''}
                  </div>
                </div>
                {video.performance_ratio !== null && (
                  <div style={{
                    fontSize: 12, fontWeight: 700, flexShrink: 0,
                    color: ratioColor(video.performance_ratio),
                    background: `${ratioColor(video.performance_ratio)}15`,
                    padding: '3px 10px', borderRadius: 99,
                  }}>
                    {video.performance_ratio.toFixed(1)}x avg
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
