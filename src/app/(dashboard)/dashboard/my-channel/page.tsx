import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { RefreshCw, Youtube, TrendingUp, Play, Eye, BarChart2, Users } from 'lucide-react'
import SyncMyChannelButton from './_components/SyncMyChannelButton'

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

function ratioLabel(r: number | null) {
  if (!r) return null
  return `${r.toFixed(1)}x avg`
}

export default async function MyChannelPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const userId = user?.id ?? ''

  // Check plan
  const { data: profile } = await supabase
    .from('profiles')
    .select('plan')
    .eq('id', userId)
    .single()

  const isPro = profile?.plan === 'pro' || profile?.plan === 'ultra'
  if (!isPro) redirect('/dashboard')

  // Get user's channel
  const { data: channel } = await supabase
    .from('user_channels')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()

  // No channel connected → send to setup
  if (!channel) redirect('/dashboard/my-channel/setup')

  // Get recent videos
  const { data: videos } = await supabase
    .from('user_channel_videos')
    .select('id, title, views, likes, published_at, thumbnail_url, performance_ratio')
    .eq('user_channel_id', channel.id)
    .order('published_at', { ascending: false })
    .limit(12)

  // Get niche channels for comparison
  const { data: nicheChannels } = await supabase
    .from('channels')
    .select('name, subscribers, avg_views_per_video')
    .eq('user_id', userId)
    .order('subscribers', { ascending: false })

  const nicheAvgViews = nicheChannels && nicheChannels.length > 0
    ? Math.round(
        nicheChannels.reduce((s, c) => s + (c.avg_views_per_video ?? 0), 0) / nicheChannels.length
      )
    : null

  const channelPosition = nicheChannels
    ? nicheChannels.filter(c => (c.avg_views_per_video ?? 0) > (channel.avg_views_per_video ?? 0)).length + 1
    : null

  const kpis = [
    { label: 'Subscribers', value: formatNum(channel.subscribers), icon: <Users size={18} color="#7c3aed" /> },
    { label: 'Avg views/video', value: formatNum(channel.avg_views_per_video), icon: <Eye size={18} color="#06b6d4" /> },
    { label: '30d growth', value: channel.growth_rate_30d ? `${channel.growth_rate_30d > 0 ? '+' : ''}${channel.growth_rate_30d.toFixed(1)}%` : '—', icon: <TrendingUp size={18} color="#10b981" /> },
    { label: 'Videos', value: formatNum(channel.video_count), icon: <Play size={18} color="#f59e0b" /> },
  ]

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
      {/* Channel header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 16,
        marginBottom: 32, flexWrap: 'wrap',
      }}>
        <div style={{
          width: 56, height: 56, borderRadius: 14, flexShrink: 0,
          background: channel.avatar_url ? `url(${channel.avatar_url}) center/cover` : 'rgba(124,58,237,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--accent-bright)', fontWeight: 800, fontSize: 22,
          border: '2px solid rgba(124,58,237,0.3)',
        }}>
          {!channel.avatar_url && channel.name.charAt(0)}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>
              {channel.name}
            </h1>
            <Youtube size={16} color="#ff4444" />
          </div>
          {channel.last_synced_at && (
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
              Last synced: {timeAgo(channel.last_synced_at)}
            </div>
          )}
        </div>
        <SyncMyChannelButton lastSyncedAt={channel.last_synced_at} />
      </div>

      {/* KPI grid */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
        gap: 12, marginBottom: 28,
      }}>
        {kpis.map(kpi => (
          <div key={kpi.label} style={{
            background: 'var(--bg-secondary)', border: '1px solid var(--border)',
            borderRadius: 12, padding: '16px 18px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              {kpi.icon}
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {kpi.label}
              </span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Comparison vs niche */}
      {nicheChannels && nicheChannels.length > 0 && nicheAvgViews !== null && (
        <div style={{
          background: 'var(--bg-secondary)', border: '1px solid var(--border)',
          borderRadius: 14, padding: '20px 24px', marginBottom: 28,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <BarChart2 size={16} color="var(--accent-bright)" />
            <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>
              Your performance vs niche
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600 }}>YOUR AVG VIEWS</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent-bright)' }}>
                {formatNum(channel.avg_views_per_video)}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600 }}>NICHE AVERAGE</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>
                {formatNum(nicheAvgViews)}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600 }}>YOUR RANK</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>
                #{channelPosition} <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-muted)' }}>of {nicheChannels.length + 1}</span>
              </div>
            </div>
          </div>

          {/* Progress bar */}
          {channel.avg_views_per_video !== null && nicheAvgViews > 0 && (
            <div style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
                <span>You</span>
                <span>Niche avg</span>
              </div>
              <div style={{ height: 6, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 99,
                  background: 'linear-gradient(90deg, #7c3aed, #e879f9)',
                  width: `${Math.min(100, (channel.avg_views_per_video / nicheAvgViews) * 100)}%`,
                  transition: 'width 0.5s ease',
                }} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recent videos */}
      {videos && videos.length > 0 && (
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 14 }}>
            Recent videos
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {videos.map(video => (
              <div key={video.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                borderRadius: 12, padding: '10px 14px',
              }}>
                {/* Thumbnail */}
                <div style={{
                  width: 72, height: 42, borderRadius: 8, flexShrink: 0,
                  background: video.thumbnail_url
                    ? `url(${video.thumbnail_url}) center/cover`
                    : 'rgba(124,58,237,0.15)',
                }} />
                {/* Title */}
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
                {/* Performance ratio */}
                {video.performance_ratio !== null && (
                  <div style={{
                    fontSize: 12, fontWeight: 700, flexShrink: 0,
                    color: ratioColor(video.performance_ratio),
                    background: `${ratioColor(video.performance_ratio)}15`,
                    padding: '3px 10px', borderRadius: 99,
                  }}>
                    {ratioLabel(video.performance_ratio)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No videos yet */}
      {(!videos || videos.length === 0) && (
        <div style={{
          textAlign: 'center', padding: '40px 24px',
          color: 'var(--text-muted)', fontSize: 14,
        }}>
          No videos synced yet. Try syncing your channel.
        </div>
      )}
    </div>
  )
}
