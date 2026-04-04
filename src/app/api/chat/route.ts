import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const RATE_LIMITS: Record<string, number> = { pro: 50, ultra: 200 }
const MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash']

function getApiKey() {
  return (
    process.env.GOOGLE_GEMINI_API_KEY_PAID ||
    process.env.GOOGLE_GEMINI_API_KEY ||
    process.env.GOOGLE_GEMINI_API_KEY_FREE
  )
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles').select('plan').eq('id', user.id).single()

  const plan = profile?.plan ?? 'free'
  if (plan === 'free') {
    return Response.json({ error: 'Chat IA disponible en Pro y Ultra' }, { status: 403 })
  }

  // Rate limit
  const limit = RATE_LIMITS[plan] ?? 50
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { count } = await supabase
    .from('chat_messages')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id).eq('role', 'user').gte('created_at', since)

  if ((count ?? 0) >= limit) {
    return Response.json({
      error: `Has alcanzado el límite de ${limit} mensajes/día. Se reinicia a medianoche.`
    }, { status: 429 })
  }

  const { message, history, subjectId, sessionId: existingSessionId } = await req.json()
  if (!message?.trim()) return Response.json({ error: 'Message required' }, { status: 400 })

  // ─── Session (create if first message) ───────────────────────────────────

  let sessionId: string | null = existingSessionId ?? null
  const isFirstMessage = !sessionId

  if (!sessionId) {
    const title = message.trim().slice(0, 60)
    const { data: newSession } = await supabase
      .from('chat_sessions')
      .insert({ user_id: user.id, subject_id: subjectId ?? null, title })
      .select('id')
      .single()
    sessionId = newSession?.id ?? null
  } else {
    // Update session updated_at
    await supabase
      .from('chat_sessions')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', sessionId)
      .eq('user_id', user.id)
  }

  const apiKey = getApiKey()
  if (!apiKey) return Response.json({ error: 'Gemini API key not configured' }, { status: 500 })

  // ─── Context ──────────────────────────────────────────────────────────────

  const [
    { data: userChannel },
    { data: nicheChannels },
    { data: trends },
    { data: digestRows },
  ] = await Promise.all([
    supabase.from('user_channels').select('*').eq('user_id', user.id).maybeSingle(),
    subjectId
      ? supabase.from('channels')
          .select('name, subscribers, avg_views_per_video, growth_rate_30d')
          .eq('subject_id', subjectId).eq('user_id', user.id)
          .order('subscribers', { ascending: false }).limit(15)
      : { data: [] },
    subjectId
      ? supabase.from('trends')
          .select('topic, status, strength_score, detail')
          .eq('subject_id', subjectId).eq('user_id', user.id)
          .in('status', ['emerging', 'peak'])
          .order('strength_score', { ascending: false }).limit(10)
      : { data: [] },
    subjectId
      ? supabase.from('digests')
          .select('content, created_at')
          .eq('subject_id', subjectId).eq('user_id', user.id)
          .order('created_at', { ascending: false }).limit(1)
      : { data: [] },
  ])

  let userVideos: any[] = []
  if (userChannel?.id) {
    const { data } = await supabase
      .from('user_channel_videos')
      .select('title, views, published_at, performance_ratio')
      .eq('user_channel_id', userChannel.id)
      .order('published_at', { ascending: false }).limit(15)
    userVideos = data ?? []
  }

  let thumbnailInsights: any[] = []
  if (subjectId) {
    const { data: chRows } = await supabase
      .from('channels').select('id')
      .eq('subject_id', subjectId).eq('user_id', user.id)
    const ids = (chRows ?? []).map((c: any) => c.id)
    if (ids.length > 0) {
      const { data } = await supabase
        .from('videos').select('title, thumbnail_analysis')
        .eq('user_id', user.id).in('channel_id', ids)
        .not('thumbnail_analysis', 'is', null)
        .order('created_at', { ascending: false }).limit(5)
      thumbnailInsights = (data ?? []).filter((v: any) => v.thumbnail_analysis?.score != null)
    }
  }

  // ─── System prompt ────────────────────────────────────────────────────────

  const systemPrompt = buildSystemPrompt({
    userChannel,
    userVideos,
    nicheChannels: nicheChannels ?? [],
    trends: trends ?? [],
    lastDigest: digestRows?.[0] ?? null,
    thumbnailInsights,
  })

  // ─── Save user message ────────────────────────────────────────────────────

  await supabase.from('chat_messages').insert({
    user_id: user.id,
    subject_id: subjectId ?? null,
    session_id: sessionId,
    role: 'user',
    content: message,
  })

  // ─── Build Gemini contents ────────────────────────────────────────────────

  const contents = [
    { role: 'user', parts: [{ text: 'SYSTEM:\n' + systemPrompt }] },
    { role: 'model', parts: [{ text: 'Entendido. Soy el asistente IA de Stalk-AI. ¿En qué te ayudo?' }] },
    ...(history ?? []).map((m: { role: string; content: string }) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    })),
    { role: 'user', parts: [{ text: message }] },
  ]

  // ─── Gemini streaming (try models in order) ───────────────────────────────

  let geminiRes: Response | null = null
  for (const model of MODELS) {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents }),
        signal: AbortSignal.timeout(60000),
      }
    )
    if (r.status === 404) continue
    geminiRes = r
    break
  }

  if (!geminiRes || !geminiRes.ok) {
    const errText = await geminiRes?.text().catch(() => 'Unknown error')
    return Response.json({ error: `Gemini error: ${errText?.slice(0, 200)}` }, { status: 500 })
  }

  // ─── Stream to client ─────────────────────────────────────────────────────

  const encoder = new TextEncoder()
  let assistantContent = ''

  const stream = new ReadableStream({
    async start(controller) {
      try {
        // First chunk: send sessionId so client can track the session
        if (isFirstMessage && sessionId) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ sessionId })}\n\n`))
        }

        const reader = geminiRes!.body!.getReader()
        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() ?? ''

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            const data = line.slice(6).trim()
            if (!data || data === '[DONE]') continue
            try {
              const parsed = JSON.parse(data)
              const text = parsed?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
              if (text) {
                assistantContent += text
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`))
              }
            } catch { /* partial */ }
          }
        }

        controller.enqueue(encoder.encode('data: [DONE]\n\n'))
        controller.close()

        // Save assistant message
        if (assistantContent) {
          await supabase.from('chat_messages').insert({
            user_id: user.id,
            subject_id: subjectId ?? null,
            session_id: sessionId,
            role: 'assistant',
            content: assistantContent,
          })
        }
      } catch (err) {
        controller.error(err)
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}

// ─── System prompt builder ────────────────────────────────────────────────────

function buildSystemPrompt({ userChannel, userVideos, nicheChannels, trends, lastDigest, thumbnailInsights }: any): string {
  let p = `Eres el asistente IA de Stalk-AI, una herramienta de análisis de nichos para creadores de contenido.

REGLAS:
- Responde en el idioma del usuario (español o inglés según escriba).
- Sé directo y accionable. Usa los datos que tienes, no des respuestas genéricas.
- Cita el trend o dato específico que respalda cada recomendación.
- Si no tienes datos suficientes, dilo honestamente.
- Formatea con markdown cuando ayude (listas, negritas).
- No inventes datos. Solo usa la información de abajo.

`

  if (userChannel) {
    p += `─── CANAL DEL USUARIO ───
Nombre: ${userChannel.name}
Suscriptores: ${userChannel.subscribers?.toLocaleString() ?? '—'}
Vistas medias/vídeo: ${userChannel.avg_views_per_video?.toLocaleString() ?? '—'}
Crecimiento 30d: ${userChannel.growth_rate_30d ?? '—'}%
Total vídeos: ${userChannel.video_count ?? '—'}

`
  } else {
    p += `─── CANAL DEL USUARIO ───
Sin canal conectado. Si pregunta sobre su canal, sugiérele conectarlo en "Mi Canal".\n\n`
  }

  if (userVideos.length > 0) {
    p += `─── ÚLTIMOS VÍDEOS DEL USUARIO ───\n`
    for (const v of userVideos) {
      const ratio = v.performance_ratio ? ` (${v.performance_ratio.toFixed(1)}x avg)` : ''
      p += `- "${v.title}" · ${(v.views ?? 0).toLocaleString()} views${ratio}\n`
    }
    p += '\n'
  }

  if (nicheChannels.length > 0) {
    p += `─── CANALES DEL NICHO ───\n`
    for (const c of nicheChannels) {
      p += `- ${c.name}: ${(c.subscribers ?? 0).toLocaleString()} subs, ${(c.avg_views_per_video ?? 0).toLocaleString()} avg views\n`
    }
    p += '\n'
  }

  if (trends.length > 0) {
    p += `─── TRENDS ACTIVOS ───\n`
    for (const t of trends) {
      p += `- "${t.topic}" · ${t.status?.toUpperCase()} · Score: ${((t.strength_score ?? 0) * 10).toFixed(1)}/10\n`
      if (t.detail) p += `  ${t.detail}\n`
    }
    p += '\n'
  }

  if (lastDigest) {
    const content = (typeof lastDigest.content === 'string'
      ? lastDigest.content : JSON.stringify(lastDigest.content)).slice(0, 1200)
    p += `─── ÚLTIMO DIGEST ───\n${content}\n\n`
  }

  if (thumbnailInsights.length > 0) {
    p += `─── THUMBNAILS DESTACADOS ───\n`
    for (const v of thumbnailInsights) {
      p += `- "${v.title}" · Score: ${v.thumbnail_analysis.score?.toFixed(1)}/10\n`
    }
    p += '\n'
  }

  return p
}
