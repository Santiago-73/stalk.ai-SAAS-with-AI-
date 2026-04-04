import { Resend } from 'resend'

// Lazily initialised so module evaluation doesn't throw during Next.js
// build-time page data collection when the env var is absent.
let _resend: Resend | null = null
function getResend(): Resend {
    if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY)
    return _resend
}

export interface DigestTrend {
    topic: string
    status: string
    detail: string
    strength_score: number
}

export interface DigestThumbnail {
    title: string
    channel_name: string
    score: number
    strength: string
}

export interface DigestItem {
    subject_name: string
    content: string
    trends?: DigestTrend[]
    top_thumbnails?: DigestThumbnail[]
}

function formatContent(content: string): string {
    return content
        .split('\n')
        .map(line => {
            const t = line.trim()
            if (!t) return ''
            if (t.startsWith('**') && t.endsWith('**')) {
                const label = t.slice(2, -2)
                return `<p style="margin:16px 0 6px;font-size:13px;font-weight:700;color:#a78bfa;text-transform:uppercase;letter-spacing:0.05em;">${label}</p>`
            }
            if (t.startsWith('**') && t.includes(':**')) {
                const rest = t.replace(/\*\*/g, '')
                return `<p style="margin:14px 0 4px;font-size:14px;font-weight:700;color:#e2e8f0;">${rest}</p>`
            }
            if (t.startsWith('•')) {
                const text = t.slice(1).trim()
                return `<li style="margin:5px 0;color:#d1d5db;line-height:1.6;font-size:14px;">${text}</li>`
            }
            return `<p style="margin:4px 0;color:#9ca3af;font-size:13px;">${t}</p>`
        })
        .join('')
}

const statusColor: Record<string, string> = {
    emerging: '#10b981', peak: '#f59e0b', declining: '#6b7280',
}

function buildTrendsSection(trends: DigestTrend[]): string {
    if (!trends.length) return ''
    const rows = trends.map(t => `
      <div style="padding:12px 0;border-bottom:1px solid #2a2240;">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;">
          <span style="font-weight:700;font-size:13px;color:#f3f4f6;">${t.topic}</span>
          <span style="font-size:10px;font-weight:700;padding:2px 8px;border-radius:12px;background:${statusColor[t.status] ?? '#7c3aed'}22;color:${statusColor[t.status] ?? '#a78bfa'};text-transform:uppercase;letter-spacing:0.05em;">${t.status}</span>
        </div>
        <p style="margin:0;font-size:12px;color:#9ca3af;line-height:1.5;">${t.detail}</p>
      </div>`).join('')

    return `
    <div style="background:#17142a;border:1px solid #2a2240;border-radius:10px;padding:18px 20px;margin-top:16px;">
      <p style="margin:0 0 10px;font-size:11px;font-weight:700;color:#7c3aed;text-transform:uppercase;letter-spacing:0.08em;">🔥 Trending Topics</p>
      ${rows}
    </div>`
}

function buildThumbnailsSection(thumbs: DigestThumbnail[]): string {
    if (!thumbs.length) return ''
    const scoreBar = (score: number) => {
        const pct = Math.round((score / 10) * 100)
        const color = score >= 7.5 ? '#10b981' : score >= 5 ? '#f59e0b' : '#ef4444'
        return `
          <div style="display:flex;align-items:center;gap:8px;margin-top:4px;">
            <div style="flex:1;height:4px;background:#2a2240;border-radius:2px;">
              <div style="width:${pct}%;height:100%;background:${color};border-radius:2px;"></div>
            </div>
            <span style="font-size:11px;font-weight:700;color:${color};">${score.toFixed(1)}/10</span>
          </div>`
    }

    const rows = thumbs.map(t => `
      <div style="padding:12px 0;border-bottom:1px solid #2a2240;">
        <div style="font-size:12px;font-weight:600;color:#e5e7eb;line-height:1.4;margin-bottom:2px;">${t.title}</div>
        <div style="font-size:11px;color:#6b7280;margin-bottom:4px;">${t.channel_name}</div>
        ${scoreBar(t.score)}
        <p style="margin:6px 0 0;font-size:12px;color:#a78bfa;line-height:1.5;">💡 ${t.strength}</p>
      </div>`).join('')

    return `
    <div style="background:#17142a;border:1px solid #2a2240;border-radius:10px;padding:18px 20px;margin-top:16px;">
      <p style="margin:0 0 10px;font-size:11px;font-weight:700;color:#7c3aed;text-transform:uppercase;letter-spacing:0.08em;">🖼️ Top Thumbnails This Week</p>
      ${rows}
    </div>`
}

function buildEmailHTML(digests: DigestItem[]): string {
    const sections = digests.map(d => `
    <div style="background:#1e1b2e;border:1px solid #2e2b3e;border-radius:12px;padding:24px;margin-bottom:20px;">
      <h2 style="margin:0 0 16px;font-size:17px;font-weight:800;color:#f3f4f6;">📋 ${d.subject_name}</h2>
      <ul style="margin:0;padding-left:0;list-style:none;">
        ${formatContent(d.content)}
      </ul>
      ${d.trends?.length ? buildTrendsSection(d.trends) : ''}
      ${d.top_thumbnails?.length ? buildThumbnailsSection(d.top_thumbnails) : ''}
    </div>
  `).join('')

    return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0f0d1a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:40px 20px;">

    <!-- Header -->
    <div style="text-align:center;margin-bottom:40px;">
      <div style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#e879f9);border-radius:12px;padding:12px 20px;margin-bottom:16px;">
        <span style="color:white;font-size:22px;font-weight:800;">Stalk.ai</span>
      </div>
      <h1 style="margin:0;font-size:20px;color:#f3f4f6;font-weight:700;">Your Daily Digest</h1>
      <p style="margin:6px 0 0;color:#6b7280;font-size:14px;">${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
    </div>

    <!-- Digests -->
    ${sections}

    <!-- Footer -->
    <div style="text-align:center;margin-top:40px;padding-top:24px;border-top:1px solid #1f1b2e;">
      <p style="margin:0;color:#4b5563;font-size:12px;">
        You're receiving this because you have subjects tracked on Stalk.ai.<br>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="color:#7c3aed;">View dashboard</a>
      </p>
    </div>

  </div>
</body>
</html>
  `
}

// ── Weekly digest (Pro/Ultra only) ───────────────────────────────────────────

export interface WeeklyTrend {
  topic: string
  status: string
  detail: string
  strength_score: number
}

export interface WeeklyVideo {
  title: string
  views: number
  channel_name: string
  platform_video_id?: string
}

export async function sendWeeklyDigest(
  to: string,
  subjectName: string,
  trends: WeeklyTrend[],
  topVideos: WeeklyVideo[],
) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://stalk-ai.com'
  const date = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  const statusColor: Record<string, string> = {
    emerging: '#10b981', peak: '#f59e0b', declining: '#6b7280',
  }

  const trendRows = trends.map(t => `
    <div style="padding:14px 0;border-bottom:1px solid #2a2740;">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
        <span style="font-weight:700;font-size:14px;color:#f3f4f6;">${t.topic}</span>
        <span style="font-size:10px;font-weight:700;padding:2px 8px;border-radius:12px;background:${statusColor[t.status] ?? '#7c3aed'}22;color:${statusColor[t.status] ?? '#a78bfa'};text-transform:uppercase;letter-spacing:0.05em;">${t.status}</span>
      </div>
      <p style="margin:0;font-size:13px;color:#9ca3af;line-height:1.6;">${t.detail}</p>
    </div>`).join('')

  const videoRows = topVideos.map(v => `
    <div style="padding:10px 0;border-bottom:1px solid #2a2740;">
      <div style="font-weight:600;font-size:13px;color:#e5e7eb;">${v.title}</div>
      <div style="font-size:12px;color:#6b7280;margin-top:3px;">${v.channel_name} · ${v.views.toLocaleString()} views</div>
    </div>`).join('')

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0f0d1a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
    <div style="text-align:center;margin-bottom:36px;">
      <div style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#e879f9);border-radius:12px;padding:10px 20px;margin-bottom:14px;">
        <span style="color:white;font-size:20px;font-weight:800;">Stalk.ai</span>
      </div>
      <h1 style="margin:0;font-size:20px;color:#f3f4f6;font-weight:700;">Weekly Trend Report</h1>
      <p style="margin:6px 0 0;color:#6b7280;font-size:13px;">${subjectName} · ${date}</p>
    </div>

    ${trends.length > 0 ? `
    <div style="background:#1a1730;border:1px solid #2a2740;border-radius:12px;padding:20px 24px;margin-bottom:20px;">
      <p style="margin:0 0 4px;font-size:11px;font-weight:700;color:#7c3aed;text-transform:uppercase;letter-spacing:0.08em;">🔥 Trending Topics</p>
      ${trendRows}
    </div>` : ''}

    ${topVideos.length > 0 ? `
    <div style="background:#1a1730;border:1px solid #2a2740;border-radius:12px;padding:20px 24px;margin-bottom:28px;">
      <p style="margin:0 0 4px;font-size:11px;font-weight:700;color:#7c3aed;text-transform:uppercase;letter-spacing:0.08em;">📹 Top Videos This Week</p>
      ${videoRows}
    </div>` : ''}

    <div style="text-align:center;">
      <a href="${appUrl}/dashboard" style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#9d5cf6);color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px;">View Full Analysis →</a>
    </div>

    <div style="text-align:center;margin-top:36px;padding-top:20px;border-top:1px solid #1f1b2e;">
      <p style="margin:0;color:#4b5563;font-size:12px;">
        Weekly digest for Pro/Ultra subscribers.<br>
        <a href="${appUrl}/dashboard/settings" style="color:#7c3aed;">Manage email preferences</a>
      </p>
    </div>
  </div>
</body>
</html>`

  const { error } = await getResend().emails.send({
    from: process.env.RESEND_FROM_EMAIL ?? 'digest@stalkai.com',
    to,
    subject: `📊 Weekly trends: ${subjectName} — Stalk.ai`,
    html,
  })
  if (error) throw new Error(`Resend error: ${error.message}`)
}

// ── Daily digest ──────────────────────────────────────────────────────────────

export async function sendDailyDigest(to: string, digests: DigestItem[]) {
    const html = buildEmailHTML(digests)
    const { data, error } = await getResend().emails.send({
        from: process.env.RESEND_FROM_EMAIL ?? 'digest@stalkai.com',
        to,
        subject: `🤖 ${digests[0]?.subject_name ?? 'Daily Digest'} — Stalk.ai`,
        html,
    })
    if (error) throw new Error(`Resend error: ${error.message}`)
    return data
}
