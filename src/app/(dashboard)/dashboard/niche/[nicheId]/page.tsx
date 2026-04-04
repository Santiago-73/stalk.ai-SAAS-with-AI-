import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import {
  TrendingUp, Users, Flame, Bell, BellRing,
  ArrowRight, RefreshCw, ImageIcon, BookOpen,
} from 'lucide-react'
import Link from 'next/link'
import DetectTrendsButton from '../../../_components/DetectTrendsButton'
import DeleteNicheButton from '../../../_components/DeleteNicheButton'

const platformColor: Record<string, string> = {
  youtube: '#ff4444', reddit: '#ff6314', twitch: '#9146ff',
}

const statusColor: Record<string, { bg: string; text: string }> = {
  emerging:  { bg: 'rgba(16,185,129,0.12)',  text: '#10b981' },
  peak:      { bg: 'rgba(255,92,92,0.12)',   text: '#ff7c7c' },
  declining: { bg: 'rgba(245,158,11,0.12)',  text: '#f59e0b' },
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

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatViews(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${Math.floor(n / 1_000)}K`
  return String(n)
}

function getGreeting() {
  const hour = new Date().getUTCHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export default async function NicheOverviewPage({ params }: { params: Promise<{ nicheId: string }> }) {
  const { nicheId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const userId = user?.id ?? ''

  // Fetch subject
  const { data: subject } = await supabase
    .from('subjects')
    .select('id, name, description')
    .eq('id', nicheId)
    .eq('user_id', userId)
    .single()

  if (!subject) notFound()

  // Channels in this niche
  const { data: channels, count: channelCount } = await supabase
    .from('channels')
    .select('id, name, platform, subscribers, avg_views_per_video, growth_rate_30d', { count: 'exact' })
    .eq('subject_id', nicheId)
    .eq('user_id', userId)

  const channelIds = (channels ?? []).map(c => c.id)

  // Trends for this niche
  const { data: trends } = await supabase
    .from('trends')
    .select('*')
    .eq('subject_id', nicheId)
    .eq('user_id', userId)
    .neq('status', 'dead')
    .order('strength_score', { ascending: false })
    .limit(5)

  // Top videos this week from channels in this niche
  let videos: any[] = []
  if (channelIds.length > 0) {
    const { data: videosRaw } = await supabase
      .from('videos')
      .select('id, title, views, thumbnail_url, published_at, channel_id')
      .eq('user_id', userId)
      .in('channel_id', channelIds)
      .gte('published_at', new Date(Date.now() - 7 * 86400000).toISOString())
      .order('views', { ascending: false })
      .limit(5)
    videos = videosRaw ?? []
  }

  // Alerts for this niche
  const { data: alerts } = await supabase
    .from('alerts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(4)

  // Thumbnail stats
  let thumbnailStats = { count: 0, avgScore: 0, topThumbnail: null as any }
  if (channelIds.length > 0) {
    const { data: thumbVideos } = await supabase
      .from('videos')
      .select('id, title, thumbnail_url, thumbnail_analysis, views')
      .eq('user_id', userId)
      .in('channel_id', channelIds)
      .not('thumbnail_analysis', 'is', null)
    const withScore = (thumbVideos ?? []).filter(
      (v: any) => v.thumbnail_analysis?.score != null
    )
    thumbnailStats.count = withScore.length
    if (withScore.length > 0) {
      thumbnailStats.avgScore =
        withScore.reduce((sum: number, v: any) => sum + (v.thumbnail_analysis?.score ?? 0), 0) /
        withScore.length
      thumbnailStats.topThumbnail = [...withScore].sort(
        (a: any, b: any) => (b.thumbnail_analysis?.score ?? 0) - (a.thumbnail_analysis?.score ?? 0)
      )[0]
    }
  }

  // Latest digest for this niche
  const { data: digestRows } = await supabase
    .from('digests')
    .select('id, content, created_at, source_name')
    .eq('subject_id', nicheId)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
  const latestDigest = digestRows?.[0] ?? null

  const channelMap = new Map((channels ?? []).map(c => [c.id, c]))
  for (const v of videos) {
    const ch = channelMap.get(v.channel_id)
    v.channel_name = ch?.name ?? 'Unknown'
    v.avg_channel_views = ch?.avg_views_per_video ?? v.views
  }

  const activeTrends = (trends ?? []).filter(t => t.status !== 'declining')
  const emergingTrends = (trends ?? []).filter(t => t.status === 'emerging')
  const topTrend = (trends ?? [])[0] ?? null
  const unreadAlerts = (alerts ?? []).filter(a => !a.read_at).length

  const thumbGradients = [
    'linear-gradient(135deg, #1a1a2e, #16213e)',
    'linear-gradient(135deg, #2d132c, #1a1a2e)',
    'linear-gradient(135deg, #1a2a1a, #0a1a0a)',
    'linear-gradient(135deg, #1a1a1a, #2a1a2a)',
    'linear-gradient(135deg, #0a1a2a, #1a0a2a)',
  ]

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div>
      {/* Greeting */}
      <div style={{ marginBottom: 28 }}>
        <p className="mono" style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', marginBottom: 6 }}>
          {getGreeting()} · {today}
        </p>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
          flexWrap: 'wrap', gap: 16,
        }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 4, letterSpacing: '-0.5px' }}>
              {subject.name}
            </h1>
            {subject.description && (
              <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{subject.description}</p>
            )}
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <DetectTrendsButton subjectId={nicheId} lastTrendAt={topTrend?.first_detected_at ?? null} />
            <Link href={`/dashboard/niche/${nicheId}/channels`} className="btn-primary" style={{ padding: '9px 18px', fontSize: 13 }}>
              <RefreshCw size={14} /> Manage channels
            </Link>
            <DeleteNicheButton nicheId={nicheId} nicheName={subject.name} />
          </div>
        </div>
      </div>

      {/* KPI cards — 4 columns */}
      <div className="dash-kpi-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 28 }}>
        {[
          {
            label: 'Channels', value: channelCount ?? 0,
            icon: <Users size={18} />, color: '#f59e0b',
            sub: 'in this niche',
            href: `/dashboard/niche/${nicheId}/channels`,
          },
          {
            label: 'Active Trends', value: activeTrends.length,
            icon: <TrendingUp size={18} />, color: '#10b981',
            sub: `${emergingTrends.length} emerging`,
            href: `/dashboard/niche/${nicheId}/trends`,
          },
          {
            label: 'Thumbnails', value: thumbnailStats.count,
            icon: <ImageIcon size={18} />, color: '#9146ff',
            sub: thumbnailStats.count > 0
              ? `avg ${thumbnailStats.avgScore.toFixed(1)}/10`
              : 'none analyzed',
            href: `/dashboard/niche/${nicheId}/thumbnails`,
          },
          {
            label: 'Alerts', value: unreadAlerts,
            icon: <BellRing size={18} />, color: '#ff5c5c',
            sub: `${(alerts ?? []).length} total`,
            href: '#alerts',
          },
        ].map((kpi, i) => (
          <Link key={i} href={kpi.href} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ padding: '18px 20px', position: 'relative', overflow: 'hidden', height: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10, background: `${kpi.color}18`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: kpi.color,
                }}>
                  {kpi.icon}
                </div>
                <ArrowRight size={13} color="var(--text-muted)" />
              </div>
              <div className="dash-stat-value" style={{ fontSize: 28, fontWeight: 800, marginBottom: 2, letterSpacing: '-1px' }}>
                {kpi.value}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>{kpi.label}</div>
              <div style={{ fontSize: 11, color: kpi.color, fontWeight: 600 }}>{kpi.sub}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Main grid */}
      <div className="dash-main-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, alignItems: 'start' }}>
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Trends */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <TrendingUp size={16} color="var(--accent-bright)" />
                <span style={{ fontWeight: 700, fontSize: 14 }}>Trends in {subject.name}</span>
              </div>
              <Link href={`/dashboard/niche/${nicheId}/trends`} className="mono" style={{ fontSize: 11, color: 'var(--accent-bright)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                See all <ArrowRight size={11} />
              </Link>
            </div>
            {(trends ?? []).length === 0 ? (
              <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                No trends detected yet.{' '}
                <span style={{ color: 'var(--accent-bright)' }}>Use &quot;Refresh Trends&quot; above to start.</span>
              </div>
            ) : (
              <div>
                {(trends ?? []).map((trend: any, i: number) => {
                  const sc = statusColor[trend.status] ?? statusColor.emerging
                  return (
                    <div key={trend.id} className="hover-bg" style={{
                      padding: '12px 20px', borderBottom: i < (trends ?? []).length - 1 ? '1px solid var(--border)' : 'none',
                      transition: 'background 0.15s',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ width: 7, height: 7, borderRadius: '50%', background: platformColor[trend.source_platform] ?? '#7c3aed', flexShrink: 0 }} />
                          <span style={{ fontWeight: 600, fontSize: 14 }}>{trend.topic}</span>
                        </div>
                        <span className="mono" style={{
                          fontSize: 9, fontWeight: 700, padding: '2px 8px', borderRadius: 100,
                          background: sc.bg, color: sc.text, textTransform: 'uppercase', letterSpacing: '0.04em',
                        }}>
                          {trend.status}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{trend.detail}</div>
                      <div className="mono" style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
                        {timeAgo(trend.first_detected_at)} · Strength {(trend.strength_score * 10).toFixed(1)}/10
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Top videos */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Flame size={16} color="#ff4444" />
                <span style={{ fontWeight: 700, fontSize: 14 }}>Top Videos This Week</span>
              </div>
              <Link href={`/dashboard/niche/${nicheId}/thumbnails`} className="mono" style={{ fontSize: 11, color: 'var(--accent-bright)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                Thumbnails <ArrowRight size={11} />
              </Link>
            </div>
            {videos.length === 0 ? (
              <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                No videos tracked yet.{' '}
                <Link href={`/dashboard/niche/${nicheId}/channels`} style={{ color: 'var(--accent-bright)', textDecoration: 'none' }}>
                  Add channels →
                </Link>
              </div>
            ) : (
              <div>
                {videos.map((video: any, i: number) => {
                  const avgViews = video.avg_channel_views || video.views
                  const multiplier = video.views / avgViews
                  const isHot = multiplier >= 3
                  const perfColor = isHot ? '#ff7c7c' : multiplier >= 2 ? '#10b981' : '#f59e0b'
                  const perfBg = isHot ? 'rgba(255,92,92,0.12)' : multiplier >= 2 ? 'rgba(16,185,129,0.12)' : 'rgba(245,158,11,0.12)'
                  return (
                    <div key={video.id} className="hover-bg" style={{
                      padding: '12px 20px', borderBottom: i < videos.length - 1 ? '1px solid var(--border)' : 'none',
                      display: 'grid', gridTemplateColumns: '80px 1fr auto auto',
                      gap: 14, alignItems: 'center', transition: 'background 0.15s',
                    }}>
                      <div style={{
                        width: 80, height: 46, borderRadius: 8,
                        background: video.thumbnail_url
                          ? `url(${video.thumbnail_url}) center/cover`
                          : thumbGradients[i % thumbGradients.length],
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 14, color: 'rgba(255,255,255,0.3)', flexShrink: 0,
                      }}>
                        {!video.thumbnail_url && '▶'}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {video.title}
                        </div>
                        <div className="mono" style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                          {video.channel_name} · {timeAgo(video.published_at)}
                        </div>
                      </div>
                      <span className="mono" style={{ fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap' }}>
                        {formatViews(video.views)}
                      </span>
                      <span className="mono" style={{ fontSize: 10, fontWeight: 700, whiteSpace: 'nowrap', padding: '3px 8px', borderRadius: 100, background: perfBg, color: perfColor }}>
                        {isHot ? '🔥 ' : '↑ '}{multiplier.toFixed(1)}x
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Latest Digest */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BookOpen size={16} color="#a78bfa" />
                <span style={{ fontWeight: 700, fontSize: 14 }}>Latest Digest</span>
              </div>
              <Link href={`/dashboard/digests`} className="mono" style={{ fontSize: 11, color: 'var(--accent-bright)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                All digests <ArrowRight size={11} />
              </Link>
            </div>
            {latestDigest ? (
              <div style={{ padding: '14px 18px' }}>
                <div className="mono" style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 8 }}>
                  {formatDate(latestDigest.created_at)}
                  {latestDigest.source_name && ` · ${latestDigest.source_name}`}
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 12,
                  display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                }}>
                  {latestDigest.content}
                </p>
                <Link href={`/dashboard/digest`} className="mono" style={{
                  fontSize: 11, color: 'var(--accent-bright)', textDecoration: 'none',
                  display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600,
                }}>
                  Read full digest <ArrowRight size={11} />
                </Link>
              </div>
            ) : (
              <div style={{ padding: '24px 18px', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 12 }}>
                  No digest generated yet.
                </p>
                <Link href={`/dashboard/digest`} className="btn-secondary" style={{ fontSize: 12, padding: '7px 14px' }}>
                  Generate first digest →
                </Link>
              </div>
            )}
          </div>

          {/* Alerts */}
          <div id="alerts" className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bell size={16} color="#ff5c5c" />
                <span style={{ fontWeight: 700, fontSize: 14 }}>Alerts</span>
                {unreadAlerts > 0 && (
                  <span style={{ fontSize: 10, fontWeight: 700, background: '#ff5c5c', color: 'white', borderRadius: 100, padding: '1px 6px' }}>
                    {unreadAlerts}
                  </span>
                )}
              </div>
            </div>
            {(alerts ?? []).length === 0 ? (
              <div style={{ padding: '24px 18px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                No alerts yet.
              </div>
            ) : (
              <div>
                {(alerts ?? []).map((alert: any, i: number) => (
                  <div key={alert.id} className="hover-bg" style={{
                    padding: '12px 18px', borderBottom: i < (alerts ?? []).length - 1 ? '1px solid var(--border)' : 'none',
                    opacity: alert.read_at ? 0.6 : 1, transition: 'background 0.15s',
                  }}>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2, lineHeight: 1.3 }}>{alert.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4 }}>{alert.message}</div>
                    <div className="mono" style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 4 }}>{timeAgo(alert.created_at)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Channels quick list */}
          {(channels ?? []).length > 0 && (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Users size={16} color="#f59e0b" />
                  <span style={{ fontWeight: 700, fontSize: 14 }}>Channels</span>
                </div>
                <Link href={`/dashboard/niche/${nicheId}/channels`} className="mono" style={{ fontSize: 11, color: 'var(--accent-bright)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                  Manage <ArrowRight size={11} />
                </Link>
              </div>
              <div>
                {(channels ?? []).slice(0, 5).map((ch: any, i: number) => (
                  <div key={ch.id} className="hover-bg" style={{
                    padding: '10px 18px', borderBottom: i < Math.min((channels ?? []).length, 5) - 1 ? '1px solid var(--border)' : 'none',
                    display: 'flex', alignItems: 'center', gap: 10,
                  }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                      background: `${platformColor[ch.platform] ?? '#7c3aed'}22`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 800, color: platformColor[ch.platform] ?? '#7c3aed',
                    }}>
                      {ch.name.charAt(0)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ch.name}</div>
                      <div className="mono" style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                        {ch.subscribers ? formatViews(ch.subscribers) + ' subs' : ch.platform}
                      </div>
                    </div>
                    {ch.growth_rate_30d > 0 && (
                      <span className="mono" style={{ fontSize: 11, color: '#10b981', fontWeight: 700 }}>+{ch.growth_rate_30d}%</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Thumbnails insight */}
          <div className="card" style={{
            padding: 20, overflow: 'hidden',
            background: 'linear-gradient(135deg, rgba(124,58,237,0.08) 0%, rgba(232,121,249,0.04) 100%)',
            border: '1px solid rgba(124,58,237,0.2)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <ImageIcon size={16} color="var(--accent-bright)" />
              <span style={{ fontWeight: 700, fontSize: 14 }}>Thumbnail Insights</span>
            </div>
            {thumbnailStats.count > 0 ? (
              <>
                <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                  <div style={{ flex: 1, background: 'var(--bg-secondary)', borderRadius: 10, padding: '10px 12px', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: '#a78bfa', letterSpacing: '-0.5px' }}>
                      {thumbnailStats.avgScore.toFixed(1)}
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>/10</span>
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>avg score</div>
                  </div>
                  <div style={{ flex: 1, background: 'var(--bg-secondary)', borderRadius: 10, padding: '10px 12px', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: '#f59e0b', letterSpacing: '-0.5px' }}>
                      {thumbnailStats.count}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>analyzed</div>
                  </div>
                </div>
                {thumbnailStats.topThumbnail && (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.4 }}>
                    🏆 Top:{' '}
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {thumbnailStats.topThumbnail.title?.slice(0, 40)}…
                    </span>
                    {' '}
                    <span style={{ color: '#10b981', fontWeight: 700 }}>
                      {thumbnailStats.topThumbnail.thumbnail_analysis?.score?.toFixed(1)}/10
                    </span>
                  </div>
                )}
              </>
            ) : (
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 14 }}>
                Analyze what makes thumbnails perform in your niche.
              </p>
            )}
            <Link href={`/dashboard/niche/${nicheId}/thumbnails`} className="mono" style={{
              fontSize: 12, color: 'var(--accent-bright)', textDecoration: 'none',
              display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600,
            }}>
              {thumbnailStats.count > 0 ? 'View full analysis' : 'Analyze thumbnails'} <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
