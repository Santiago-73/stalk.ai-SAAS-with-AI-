import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ExternalLink, RefreshCw, TrendingUp, Eye, Video, BarChart2 } from 'lucide-react'
import ChannelGrowthChart from '@/app/(dashboard)/_components/ChannelGrowthChart'
import SyncChannelButton from './SyncChannelButton'

function fmt(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${Math.floor(n / 1_000)}K`
  return String(n)
}

function fmtDuration(s: number) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${sec.toString().padStart(2, '0')}`
}

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d < 30) return `${d}d ago`
  return `${Math.floor(d / 30)}mo ago`
}

function performanceBadge(ratio: number) {
  if (ratio >= 3) return { label: '🔥 viral', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' }
  if (ratio >= 1.5) return { label: '↑ above avg', color: '#10b981', bg: 'rgba(16,185,129,0.10)' }
  if (ratio >= 0.7) return { label: '~ average', color: 'var(--text-muted)', bg: 'var(--bg-secondary)' }
  return { label: '↓ below avg', color: '#ef4444', bg: 'rgba(239,68,68,0.08)' }
}

interface PageProps {
  params: Promise<{ nicheId: string; channelId: string }>
}

export default async function ChannelDetailPage({ params }: PageProps) {
  const { nicheId, channelId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) notFound()

  // Fetch channel (must belong to this niche/subject)
  const { data: channel } = await supabase
    .from('channels')
    .select('*')
    .eq('id', channelId)
    .eq('subject_id', nicheId)
    .single()

  if (!channel) notFound()

  // Fetch subject name
  const { data: subject } = await supabase
    .from('subjects')
    .select('name')
    .eq('id', nicheId)
    .eq('user_id', user.id)
    .single()

  // Fetch plan
  const { data: profile } = await supabase
    .from('profiles')
    .select('plan')
    .eq('id', user.id)
    .single()

  const isPro = profile?.plan === 'pro' || profile?.plan === 'ultra'

  // Fetch snapshots for chart (last 30)
  const { data: snapshots } = await supabase
    .from('channel_snapshots')
    .select('snapshot_date, subscribers, total_views')
    .eq('channel_id', channelId)
    .order('snapshot_date', { ascending: false })
    .limit(30)

  // Fetch videos
  const { data: videos } = await supabase
    .from('videos')
    .select('id, title, published_at, views, likes, comments, duration_seconds, thumbnail_url, platform_video_id')
    .eq('channel_id', channelId)
    .order('published_at', { ascending: false })
    .limit(50)

  const avgViews = channel.avg_views_per_video ?? 1
  const growth = channel.growth_rate_30d ?? 0
  const totalVideos = videos?.length ?? 0

  const platformColor: Record<string, string> = {
    youtube: '#ff4444',
    twitch: '#9146ff',
    reddit: '#ff6314',
  }
  const color = platformColor[channel.platform] ?? '#7c3aed'

  const youtubeUrl = channel.platform === 'youtube' && channel.platform_channel_id
    ? `https://www.youtube.com/channel/${channel.platform_channel_id}`
    : null

  const twitchUrl = channel.platform === 'twitch' && channel.platform_channel_id
    ? `https://www.twitch.tv/${channel.platform_channel_id}`
    : null

  const externalUrl = youtubeUrl ?? twitchUrl

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
      {/* Back */}
      <Link
        href={`/dashboard/niche/${nicheId}/channels`}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: 13, textDecoration: 'none', marginBottom: 24 }}
      >
        <ArrowLeft size={14} /> Back to Channels
      </Link>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32, flexWrap: 'wrap' }}>
        <div style={{
          width: 64, height: 64, borderRadius: 16, flexShrink: 0,
          background: channel.avatar_url ? `url(${channel.avatar_url}) center/cover` : `${color}22`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color, fontSize: 26, fontWeight: 800,
        }}>
          {!channel.avatar_url && channel.name.charAt(0)}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>{channel.name}</h1>
            <span style={{
              fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 20,
              background: `${color}22`, color,
              textTransform: 'uppercase', letterSpacing: 1,
            }}>
              {channel.platform}
            </span>
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            {fmt(channel.subscribers ?? 0)} subscribers
            {subject && <> · in <span style={{ color: 'var(--text-secondary)' }}>{subject.name}</span></>}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          {externalUrl && (
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                color: 'var(--text-secondary)', textDecoration: 'none',
              }}
            >
              <ExternalLink size={14} /> View
            </a>
          )}
          <SyncChannelButton
            channelId={channelId}
            channelUrl={externalUrl ?? ''}
            subjectId={nicheId}
            platform={channel.platform}
          />
        </div>
      </div>

      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12, marginBottom: 32 }}>
        {[
          { icon: <Eye size={16} />, label: 'Avg Views', value: fmt(channel.avg_views_per_video ?? 0) },
          {
            icon: <TrendingUp size={16} />,
            label: '30d Growth',
            value: `${growth > 0 ? '+' : ''}${growth}%`,
            valueColor: growth > 0 ? '#10b981' : growth < 0 ? '#ef4444' : undefined,
          },
          { icon: <Video size={16} />, label: 'Videos Tracked', value: String(totalVideos) },
          { icon: <BarChart2 size={16} />, label: 'Total Views', value: fmt(channel.total_views ?? 0) },
        ].map(card => (
          <div key={card.label} style={{
            padding: '16px 18px', borderRadius: 12,
            background: 'var(--bg-card)', border: '1px solid var(--border)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', marginBottom: 8 }}>
              {card.icon}
              <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8 }}>{card.label}</span>
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: card.valueColor ?? 'var(--text-primary)' }}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Growth chart */}
      <div style={{
        padding: '20px 20px', borderRadius: 14,
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        marginBottom: 32,
      }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, margin: '0 0 16px' }}>Growth Over Time</h2>
        <ChannelGrowthChart snapshots={snapshots ?? []} />
      </div>

      {/* Video list */}
      <div>
        <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>
          Recent Videos {totalVideos > 0 && <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({totalVideos})</span>}
        </h2>

        {(!videos || videos.length === 0) ? (
          <div style={{
            padding: '32px 20px', textAlign: 'center',
            background: 'var(--bg-card)', border: '1px dashed var(--border)',
            borderRadius: 14, color: 'var(--text-muted)', fontSize: 13,
          }}>
            No videos yet — sync this channel to load its videos
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {videos.map((video, i) => {
              const ratio = avgViews > 0 ? video.views / avgViews : 0
              const badge = performanceBadge(ratio)
              const isBlurred = !isPro && i >= 5

              return (
                <div key={video.id} style={{ position: 'relative' }}>
                  {isBlurred && (
                    <div style={{
                      position: 'absolute', inset: 0, zIndex: 2, borderRadius: 10,
                      backdropFilter: 'blur(6px)',
                      background: 'rgba(0,0,0,0.5)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Link
                        href="/#pricing"
                        style={{
                          padding: '8px 18px', borderRadius: 8, fontSize: 13, fontWeight: 700,
                          background: 'linear-gradient(135deg, #7c3aed, #e879f9)',
                          color: 'white', textDecoration: 'none',
                        }}
                      >
                        Upgrade to Pro
                      </Link>
                    </div>
                  )}

                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
                    borderRadius: 10, background: 'var(--bg-card)', border: '1px solid var(--border)',
                    transition: 'border-color 0.15s',
                    filter: isBlurred ? 'blur(2px)' : 'none',
                  }}>
                    {/* Thumbnail */}
                    {video.thumbnail_url ? (
                      <img
                        src={video.thumbnail_url}
                        alt=""
                        style={{ width: 80, height: 45, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
                      />
                    ) : (
                      <div style={{
                        width: 80, height: 45, borderRadius: 6, flexShrink: 0,
                        background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <Video size={16} color="var(--text-muted)" />
                      </div>
                    )}

                    {/* Title + meta */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      {video.platform_video_id && channel.platform === 'youtube' ? (
                        <a
                          href={`https://www.youtube.com/watch?v=${video.platform_video_id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            fontWeight: 600, fontSize: 13, color: 'var(--text-primary)',
                            textDecoration: 'none', display: 'block',
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          }}
                        >
                          {video.title}
                        </a>
                      ) : (
                        <div style={{
                          fontWeight: 600, fontSize: 13, color: 'var(--text-primary)',
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}>
                          {video.title}
                        </div>
                      )}
                      <div className="mono" style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3, display: 'flex', gap: 10 }}>
                        <span>{video.published_at ? timeAgo(video.published_at) : '—'}</span>
                        {video.duration_seconds > 0 && <span>{fmtDuration(video.duration_seconds)}</span>}
                        {video.likes > 0 && <span>{fmt(video.likes)} likes</span>}
                      </div>
                    </div>

                    {/* Views + badge */}
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
                        {fmt(video.views)}
                      </div>
                      <div style={{
                        fontSize: 10, fontWeight: 600, padding: '2px 7px', borderRadius: 12,
                        background: badge.bg, color: badge.color, marginTop: 4,
                        whiteSpace: 'nowrap',
                      }}>
                        {badge.label}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {!isPro && videos && videos.length > 5 && (
          <div style={{ textAlign: 'center', marginTop: 16, color: 'var(--text-muted)', fontSize: 13 }}>
            {videos.length - 5} more videos · <Link href="/#pricing" style={{ color: 'var(--accent-bright)', textDecoration: 'none', fontWeight: 600 }}>Upgrade to Pro</Link> to unlock all
          </div>
        )}
      </div>
    </div>
  )
}
