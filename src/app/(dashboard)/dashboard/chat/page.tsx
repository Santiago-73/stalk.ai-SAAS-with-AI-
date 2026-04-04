export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import ChatContainer from './_components/ChatContainer'

export default async function ChatPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const userId = user?.id ?? ''

  const [{ data: profile }, { data: subjects }] = await Promise.all([
    supabase.from('profiles').select('plan').eq('id', userId).single(),
    supabase.from('subjects').select('id, name').eq('user_id', userId).order('created_at', { ascending: true }),
  ])

  const isPro = profile?.plan === 'pro' || profile?.plan === 'ultra'

  if (!isPro) {
    return (
      <div style={{ maxWidth: 500, margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 20 }}>🤖</div>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 12 }}>
          Chat IA
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 8 }}>
          El chat con IA te da recomendaciones personalizadas basadas en los datos de tu nicho y tu canal.
        </p>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 28 }}>
          Disponible en Pro ($29/mo)
        </p>
        <Link href="/settings" style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '12px 28px', borderRadius: 12, textDecoration: 'none',
          background: 'linear-gradient(135deg, #7c3aed, #9333ea)',
          color: 'white', fontSize: 14, fontWeight: 700,
        }}>
          Upgrade a Pro →
        </Link>

        <div style={{
          marginTop: 36, padding: '20px 24px', background: 'var(--bg-secondary)',
          border: '1px solid var(--border)', borderRadius: 14, textAlign: 'left',
        }}>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 12 }}>
            Ejemplo de lo que puedes preguntar:
          </p>
          {[
            '¿Sobre qué hago mi próximo vídeo?',
            '¿Qué thumbnails funcionan mejor en mi nicho?',
            '¿Cómo comparo con mi competencia?',
          ].map(q => (
            <div key={q} style={{
              padding: '8px 12px', marginBottom: 6, borderRadius: 8,
              background: 'var(--bg-primary)', border: '1px solid var(--border)',
              fontSize: 13, color: 'var(--text-secondary)',
            }}>
              "{q}"
            </div>
          ))}
        </div>
      </div>
    )
  }

  const subjectList = subjects ?? []
  const defaultSubjectId = subjectList[0]?.id ?? null

  // Load sessions server-side
  const { data: sessions } = await supabase
    .from('chat_sessions')
    .select('id, title, created_at, updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(30)

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <ChatContainer
        subjects={subjectList}
        initialSubjectId={defaultSubjectId}
        initialSessions={sessions ?? []}
      />
    </div>
  )
}
