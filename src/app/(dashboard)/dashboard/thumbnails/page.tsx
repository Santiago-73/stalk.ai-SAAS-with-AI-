import { createClient } from '@/lib/supabase/server'
import { ImageIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import ThumbnailInsights from '../../_components/ThumbnailInsights'

interface ThumbnailAnalysis {
  score?: number
  composition?: string
  emotional_tone?: string
  has_face?: boolean
  has_text?: boolean
  dominant_theme?: string
  strength?: string
  weakness?: string
  analyzed_at?: string
}

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 8 ? '#10b981' : score >= 6 ? '#f59e0b' : '#f87171'
  const bg = score >= 8 ? 'rgba(16,185,129,0.12)' : score >= 6 ? 'rgba(245,158,11,0.12)' : 'rgba(248,113,113,0.12)'
  return (
    <div style={{
      position: 'absolute', top: 8, right: 8,
      background: bg, color, border: `1px solid ${color}40`,
      borderRadius: 6, fontSize: 12, fontWeight: 700,
      padding: '2px 8px', backdropFilter: 'blur(4px)',
    }}>
      {score.toFixed(1)}
    </div>
  )
}

function TagPill({ label, color, bg }: { label: string; color: string; bg: string }) {
  return (
    <span style={{
      fontSize: 10, padding: '2px 8px', borderRadius: 100,
      background: bg, color, fontWeight: 600, whiteSpace: 'nowrap',
    }}>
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

function ThumbnailCard({ v, channelName, compact = false }: {
  v: VideoRow
  channelName: string
  compact?: boolean
}) {
  const a = v.thumbnail_analysis
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: compact ? 10 : 12, overflow: 'hidden',
      opacity: a ? 1 : 0.65,
    }} className="thumbnail-card">
      <div style={{ position: 'relative', aspectRatio: '16/9', background: '#0a0a1a' }}>
        <Image src={v.thumbnail_url} alt={v.title} fill style={{ objectFit: 'cover' }} unoptimized />
        {a?.score != null && <ScoreBadge score={a.score} />}
      </div>
      <div style={{ padding: compact ? '10px 12px' : '12px 14px' }}>
        <p style={{
          fontSize: compact ? 11 : 12, fontWeight: 600,
          color: a ? 'var(--text-primary)' : 'var(--text-secondary)',
          marginBottom: 4, lineHeight: 1.4,
          display: '-webkit-box', WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {v.title}
        </p>
        {!compact && a && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
            {a.has_face && <TagPill label="face" color="#9d5cf6" bg="rgba(124,58,237,0.12)" />}
            {a.has_text && <TagPill label="text" color="#60a5fa" bg="rgba(96,165,250,0.1)" />}
            {a.emotional_tone && <TagPill label={a.emotional_tone} color="#f59e0b" bg="rgba(245,158,11,0.1)" />}
          </div>
        )}
        {!compact && a?.strength && (
          <p style={{ fontSize: 11, color: '#10b981', lineHeight: 1.4 }}>✓ {a.strength}</p>
        )}
        {!compact && a?.weakness && (
          <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4, marginTop: 3 }}>↑ {a.weakness}</p>
        )}
        {compact && a?.dominant_theme && (
          <p style={{ fontSize: 10, color: 'var(--text-muted)' }}>{a.dominant_theme}</p>
        )}
        <p style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: compact ? 4 : 8 }}>
          {channelName}{v.views ? ` · ${v.views.toLocaleString()} views` : ''}
        </p>
      </div>
    </div>
  )
}

export default async function ThumbnailsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: videosRaw } = await supabase
    .from('videos')
    .select('id, title, views, thumbnail_url, thumbnail_analysis, channel_id')
    .eq('user_id', user?.id ?? '')
    .not('thumbnail_url', 'is', null)
    .order('views', { ascending: false })
    .limit(80)

  const videos = (videosRaw ?? []) as VideoRow[]

  // Channels with subject_id
  const channelIds = [...new Set(videos.map(v => v.channel_id).filter(Boolean))]
  const { data: channelsRaw } = await supabase
    .from('channels')
    .select('id, name, avg_views_per_video, subject_id')
    .in('id', channelIds.length ? channelIds : ['_'])
  const channelMap = new Map((channelsRaw ?? []).map(c => [c.id, c]))

  // Subjects
  const subjectIds = [...new Set((channelsRaw ?? []).map(c => c.subject_id).filter(Boolean))]
  const { data: subjectsRaw } = await supabase
    .from('subjects')
    .select('id, name')
    .in('id', subjectIds.length ? subjectIds : ['_'])
  const subjectMap = new Map((subjectsRaw ?? []).map(s => [s.id, s]))

  // Group videos by subject
  const bySubject = new Map<string, VideoRow[]>()
  const noSubject: VideoRow[] = []
  for (const v of videos) {
    const ch = channelMap.get(v.channel_id)
    const sid = ch?.subject_id
    if (sid) {
      if (!bySubject.has(sid)) bySubject.set(sid, [])
      bySubject.get(sid)!.push(v)
    } else {
      noSubject.push(v)
    }
  }

  // Global stats
  const analyzed = videos.filter(v => v.thumbnail_analysis)
  const unanalyzed = videos.filter(v => !v.thumbnail_analysis)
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
          AI analysis of what makes thumbnails perform in your niche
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

      {/* AI Insights — persisted in localStorage */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 16, padding: '20px 24px', marginBottom: 36,
      }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>AI Insights</h2>
        <ThumbnailInsights />
      </div>

      {/* Subjects */}
      {[...bySubject.entries()].map(([sid, svids]) => {
        const subject = subjectMap.get(sid)
        const sAnalyzed = svids.filter(v => v.thumbnail_analysis)
        const sPending = svids.filter(v => !v.thumbnail_analysis)
        const sTop = sAnalyzed.filter(v => (v.thumbnail_analysis?.score ?? 0) >= 7).slice(0, 6)

        return (
          <div key={sid} style={{ marginBottom: 48 }}>
            {/* Subject header */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              marginBottom: 20, paddingBottom: 12,
              borderBottom: '1px solid var(--border)',
            }}>
              <div style={{
                width: 8, height: 8, borderRadius: '50%',
                background: 'var(--accent-bright)', flexShrink: 0,
              }} />
              <Link href={`/dashboard/subjects/${sid}`} style={{
                fontSize: 18, fontWeight: 700, color: 'var(--text-primary)',
                textDecoration: 'none',
              }}>
                {subject?.name ?? 'Subject'}
              </Link>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {sAnalyzed.length} analyzed · {sPending.length} pending
              </span>
            </div>

            {/* Top performers for this subject */}
            {sTop.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>
                  Top performers (score ≥ 7)
                </p>
                <div className="thumbnails-grid">
                  {sTop.map(v => (
                    <ThumbnailCard
                      key={v.id}
                      v={v}
                      channelName={channelMap.get(v.channel_id)?.name ?? ''}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* All videos for this subject (compact) */}
            {svids.length > sTop.length && (
              <div>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>
                  All thumbnails
                </p>
                <div className="thumbnails-grid-all">
                  {svids.filter(v => !sTop.includes(v)).map(v => (
                    <ThumbnailCard
                      key={v.id}
                      v={v}
                      channelName={channelMap.get(v.channel_id)?.name ?? ''}
                      compact
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      })}

      {/* Videos with no subject (fallback) */}
      {noSubject.length > 0 && (
        <div style={{ marginBottom: 36 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Other</h2>
          <div className="thumbnails-grid-all">
            {noSubject.map(v => (
              <ThumbnailCard
                key={v.id}
                v={v}
                channelName={channelMap.get(v.channel_id)?.name ?? ''}
                compact
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {videos.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--text-muted)' }}>
          <ImageIcon size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
          <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No thumbnails yet</p>
          <p style={{ fontSize: 14 }}>Add YouTube channels to your subjects to start collecting thumbnails</p>
        </div>
      )}
    </div>
  )
}
