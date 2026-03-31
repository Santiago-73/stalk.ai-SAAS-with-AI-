import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { ImageIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import ThumbnailInsights from '../../../../_components/ThumbnailInsights'

interface ThumbnailAnalysis {
  score?: number
  emotional_tone?: string
  has_face?: boolean
  has_text?: boolean
  dominant_theme?: string
  strength?: string
  weakness?: string
}

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 8 ? '#10b981' : score >= 6 ? '#f59e0b' : '#f87171'
  const bg = score >= 8 ? 'rgba(16,185,129,0.12)' : score >= 6 ? 'rgba(245,158,11,0.12)' : 'rgba(248,113,113,0.12)'
  return (
    <div style={{
      position: 'absolute', top: 8, right: 8,
      background: bg, color, border: `1px solid ${color}40`,
      borderRadius: 6, fontSize: 12, fontWeight: 700, padding: '2px 8px', backdropFilter: 'blur(4px)',
    }}>
      {score.toFixed(1)}
    </div>
  )
}

function TagPill({ label, color, bg }: { label: string; color: string; bg: string }) {
  return (
    <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 100, background: bg, color, fontWeight: 600, whiteSpace: 'nowrap' }}>
      {label}
    </span>
  )
}

interface VideoRow {
  id: string
  title: string
  views: number | null
  thumbnail_url: string
  thumbnail_analysis: ThumbnailAnalysis | null
  channel_id: string
}

export default async function NicheThumbnailsPage({ params }: { params: Promise<{ nicheId: string }> }) {
  const { nicheId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const userId = user?.id ?? ''

  const { data: subject } = await supabase
    .from('subjects')
    .select('id, name')
    .eq('id', nicheId)
    .eq('user_id', userId)
    .single()

  if (!subject) notFound()

  // Channels for this niche
  const { data: channelsRaw } = await supabase
    .from('channels')
    .select('id, name, avg_views_per_video')
    .eq('subject_id', nicheId)
    .eq('user_id', userId)
  const channelMap = new Map((channelsRaw ?? []).map(c => [c.id, c]))
  const channelIds = [...channelMap.keys()]

  // Videos from those channels
  let videos: VideoRow[] = []
  if (channelIds.length > 0) {
    const { data: videosRaw } = await supabase
      .from('videos')
      .select('id, title, views, thumbnail_url, thumbnail_analysis, channel_id')
      .eq('user_id', userId)
      .in('channel_id', channelIds)
      .not('thumbnail_url', 'is', null)
      .order('views', { ascending: false })
      .limit(60)
    videos = (videosRaw ?? []) as VideoRow[]
  }

  const analyzed = videos.filter(v => v.thumbnail_analysis)
  const unanalyzed = videos.filter(v => !v.thumbnail_analysis)
  const topPerformers = analyzed.filter(v => (v.thumbnail_analysis?.score ?? 0) >= 7).slice(0, 6)

  const avgScore = analyzed.length > 0
    ? analyzed.reduce((sum, v) => sum + (v.thumbnail_analysis?.score ?? 0), 0) / analyzed.length
    : 0
  const withFace = analyzed.filter(v => v.thumbnail_analysis?.has_face).length
  const withText = analyzed.filter(v => v.thumbnail_analysis?.has_text).length

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{
          fontSize: 26, fontWeight: 800, marginBottom: 6, letterSpacing: '-0.5px',
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <ImageIcon size={24} color="var(--accent-bright)" /> Thumbnails
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
          AI thumbnail analysis for <strong style={{ color: 'var(--text-primary)' }}>{subject.name}</strong>
        </p>
      </div>

      {/* Stats row */}
      {analyzed.length > 0 && (
        <div className="thumbnails-stats-row" style={{ marginBottom: 28 }}>
          {[
            { label: 'Analyzed', value: analyzed.length, color: 'var(--text-primary)' },
            { label: 'Avg score', value: avgScore.toFixed(1) + '/10', color: avgScore >= 7 ? '#10b981' : avgScore >= 5 ? '#f59e0b' : '#f87171' },
            { label: 'With face', value: withFace, color: 'var(--text-primary)' },
            { label: 'With text', value: withText, color: 'var(--text-primary)' },
            { label: 'Pending', value: unanalyzed.length, color: 'var(--text-muted)' },
          ].map(stat => (
            <div key={stat.label} style={{
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 12, padding: '14px 20px', textAlign: 'center',
            }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* AI Insights */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 16, padding: '20px 24px', marginBottom: 36,
      }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>AI Insights</h2>
        <ThumbnailInsights />
      </div>

      {/* Top performers */}
      {topPerformers.length > 0 && (
        <div style={{ marginBottom: 36 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
            Top performers <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, marginLeft: 6 }}>score ≥ 7</span>
          </h2>
          <div className="thumbnails-grid">
            {topPerformers.map(v => {
              const a = v.thumbnail_analysis!
              const ch = channelMap.get(v.channel_id)
              return (
                <div key={v.id} className="thumbnail-card" style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden',
                }}>
                  <div style={{ position: 'relative', aspectRatio: '16/9', background: '#0a0a1a' }}>
                    <Image src={v.thumbnail_url} alt={v.title} fill style={{ objectFit: 'cover' }} unoptimized />
                    {a?.score != null && <ScoreBadge score={a.score} />}
                  </div>
                  <div style={{ padding: '12px 14px' }}>
                    <p style={{ fontSize: 12, fontWeight: 600, marginBottom: 6, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {v.title}
                    </p>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                      {a?.has_face && <TagPill label="face" color="#9d5cf6" bg="rgba(124,58,237,0.12)" />}
                      {a?.has_text && <TagPill label="text" color="#60a5fa" bg="rgba(96,165,250,0.1)" />}
                      {a?.emotional_tone && <TagPill label={a.emotional_tone} color="#f59e0b" bg="rgba(245,158,11,0.1)" />}
                    </div>
                    {a?.strength && <p style={{ fontSize: 11, color: '#10b981', lineHeight: 1.4 }}>✓ {a.strength}</p>}
                    {a?.weakness && <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4, marginTop: 3 }}>↑ {a.weakness}</p>}
                    <p style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 8 }}>
                      {ch?.name} · {(v.views ?? 0).toLocaleString()} views
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* All analyzed */}
      {analyzed.length > topPerformers.length && (
        <div style={{ marginBottom: 36 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
            All analyzed <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, marginLeft: 6 }}>{analyzed.length}</span>
          </h2>
          <div className="thumbnails-grid-all">
            {analyzed.filter(v => !topPerformers.includes(v)).map(v => {
              const a = v.thumbnail_analysis!
              const ch = channelMap.get(v.channel_id)
              return (
                <div key={v.id} className="thumbnail-card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
                  <div style={{ position: 'relative', aspectRatio: '16/9', background: '#0a0a1a' }}>
                    <Image src={v.thumbnail_url} alt={v.title} fill style={{ objectFit: 'cover' }} unoptimized />
                    {a?.score != null && <ScoreBadge score={a.score} />}
                  </div>
                  <div style={{ padding: '10px 12px' }}>
                    <p style={{ fontSize: 11, fontWeight: 600, marginBottom: 3, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {v.title}
                    </p>
                    {a?.dominant_theme && <p style={{ fontSize: 10, color: 'var(--text-muted)' }}>{a.dominant_theme}</p>}
                    {ch && <p style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>{ch.name}</p>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Pending */}
      {unanalyzed.length > 0 && (
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
            Pending analysis <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, marginLeft: 6 }}>{unanalyzed.length}</span>
          </h2>
          <div className="thumbnails-grid-all">
            {unanalyzed.map(v => {
              const ch = channelMap.get(v.channel_id)
              return (
                <div key={v.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden', opacity: 0.65 }}>
                  <div style={{ position: 'relative', aspectRatio: '16/9', background: '#0a0a1a' }}>
                    <Image src={v.thumbnail_url} alt={v.title} fill style={{ objectFit: 'cover' }} unoptimized />
                  </div>
                  <div style={{ padding: '10px 12px' }}>
                    <p style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {v.title}
                    </p>
                    {ch && <p style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>{ch.name}</p>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Empty state */}
      {videos.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--text-muted)' }}>
          <ImageIcon size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
          <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No thumbnails yet</p>
          <p style={{ fontSize: 14, marginBottom: 20 }}>Add YouTube channels to {subject.name} to start collecting thumbnails.</p>
          <Link href={`/dashboard/niche/${nicheId}/channels`} className="btn-primary" style={{ fontSize: 13 }}>
            Add channels
          </Link>
        </div>
      )}
    </div>
  )
}
