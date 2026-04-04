import { NextRequest } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { createClient } from '@/lib/supabase/server'

const RATE_LIMITS: Record<string, number> = {
  pro: 50,
  ultra: 200,
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan')
    .eq('id', user.id)
    .single()

  const plan = profile?.plan ?? 'free'

  if (plan === 'free') {
    return Response.json({ error: 'Chat IA disponible en Pro y Ultra' }, { status: 403 })
  }

  // Rate limit check
  const limit = RATE_LIMITS[plan] ?? 50
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { count } = await supabase
    .from('chat_messages')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('role', 'user')
    .gte('created_at', since)

  if ((count ?? 0) >= limit) {
    return Response.json({
      error: `Has alcanzado el límite de ${limit} mensajes por día. Se reinicia a medianoche.`
    }, { status: 429 })
  }

  const { message, history, subjectId } = await req.json()

  if (!message?.trim()) {
    return Response.json({ error: 'Message required' }, { status: 400 })
  }

  // ─── Gather context ───────────────────────────────────────────────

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
          .eq('subject_id', subjectId)
          .eq('user_id', user.id)
          .order('subscribers', { ascending: false })
          .limit(15)
      : { data: [] },
    subjectId
      ? supabase.from('trends')
          .select('topic, status, strength_score, detail, metadata')
          .eq('subject_id', subjectId)
          .eq('user_id', user.id)
          .in('status', ['emerging', 'peak'])
          .order('strength_score', { ascending: false })
          .limit(10)
      : { data: [] },
    subjectId
      ? supabase.from('digests')
          .select('content, created_at')
          .eq('subject_id', subjectId)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
      : { data: [] },
  ])

  // User videos (needs userChannel id)
  let userVideos: any[] = []
  if (userChannel?.id) {
    const { data } = await supabase
      .from('user_channel_videos')
      .select('title, views, published_at, performance_ratio')
      .eq('user_channel_id', userChannel.id)
      .order('published_at', { ascending: false })
      .limit(20)
    userVideos = data ?? []
  }

  // Thumbnail insights: top analyzed videos from niche
  let thumbnailInsights: any[] = []
  if (subjectId) {
    const { data: channelRows } = await supabase
      .from('channels')
      .select('id')
      .eq('subject_id', subjectId)
      .eq('user_id', user.id)
    const channelIds = (channelRows ?? []).map((c: any) => c.id)
    if (channelIds.length > 0) {
      const { data } = await supabase
        .from('videos')
        .select('title, thumbnail_analysis')
        .eq('user_id', user.id)
        .in('channel_id', channelIds)
        .not('thumbnail_analysis', 'is', null)
        .order('created_at', { ascending: false })
        .limit(5)
      thumbnailInsights = (data ?? []).filter((v: any) => v.thumbnail_analysis?.score != null)
    }
  }

  const lastDigest = digestRows?.[0] ?? null

  // ─── System prompt ────────────────────────────────────────────────

  const systemPrompt = buildSystemPrompt({
    userChannel,
    userVideos,
    nicheChannels: nicheChannels ?? [],
    trends: trends ?? [],
    lastDigest,
    thumbnailInsights,
  })

  // ─── Save user message ────────────────────────────────────────────

  await supabase.from('chat_messages').insert({
    user_id: user.id,
    subject_id: subjectId ?? null,
    role: 'user',
    content: message,
  })

  // ─── Gemini streaming ─────────────────────────────────────────────

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

  const chatHistory = [
    {
      role: 'user' as const,
      parts: [{ text: 'SYSTEM CONTEXT:\n' + systemPrompt }],
    },
    {
      role: 'model' as const,
      parts: [{ text: 'Entendido. Soy el asistente IA de Stalk-AI con acceso completo al contexto del nicho y canal del usuario. ¿En qué te ayudo?' }],
    },
    ...(history ?? []).map((msg: { role: string; content: string }) => ({
      role: msg.role === 'user' ? 'user' as const : 'model' as const,
      parts: [{ text: msg.content }],
    })),
  ]

  const chat = model.startChat({ history: chatHistory })
  const result = await chat.sendMessageStream(message)

  const encoder = new TextEncoder()
  let assistantContent = ''

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of result.stream) {
          const text = chunk.text()
          if (text) {
            assistantContent += text
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`))
          }
        }
        controller.enqueue(encoder.encode('data: [DONE]\n\n'))
        controller.close()

        // Save assistant message after stream completes
        await supabase.from('chat_messages').insert({
          user_id: user.id,
          subject_id: subjectId ?? null,
          role: 'assistant',
          content: assistantContent,
        })
      } catch (error) {
        controller.error(error)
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

function buildSystemPrompt({ userChannel, userVideos, nicheChannels, trends, lastDigest, thumbnailInsights }: {
  userChannel: any
  userVideos: any[]
  nicheChannels: any[]
  trends: any[]
  lastDigest: any
  thumbnailInsights: any[]
}): string {
  let prompt = `Eres el asistente IA de Stalk-AI, una herramienta de inteligencia de nichos para creadores de contenido.

Tu objetivo es ayudar al usuario a tomar decisiones sobre su contenido basándote en datos reales de su nicho.

REGLAS:
- Responde en el idioma del usuario (detecta si escribe en español o inglés).
- Sé directo y accionable. No des respuestas genéricas. Usa los datos que tienes.
- Cuando recomiendes un tema, cita el trend o dato específico que lo respalda.
- Si no tienes datos suficientes para responder algo, dilo honestamente.
- Formatea las respuestas con markdown cuando sea útil (listas, negritas).
- No inventes datos. Solo usa la información que se te proporciona abajo.
- Cuando compares al usuario con el nicho, sé constructivo, no condescendiente.

`

  if (userChannel) {
    const fmt = (n: number | null) => n ? n.toLocaleString('es-ES') : '—'
    prompt += `─── CANAL DEL USUARIO ───
Nombre: ${userChannel.name}
Handle: ${userChannel.handle ?? 'N/A'}
Suscriptores: ${fmt(userChannel.subscribers)}
Vistas totales: ${fmt(userChannel.total_views)}
Vistas medias/vídeo: ${fmt(userChannel.avg_views_per_video)}
Crecimiento 30d: ${userChannel.growth_rate_30d ?? '—'}%
Total vídeos: ${userChannel.video_count ?? '—'}

`
  } else {
    prompt += `─── CANAL DEL USUARIO ───
El usuario no ha conectado su canal todavía. Si pregunta sobre su canal, sugiérele conectarlo en "Mi Canal".

`
  }

  if (userVideos.length > 0) {
    prompt += `─── ÚLTIMOS VÍDEOS DEL USUARIO ───\n`
    for (const v of userVideos) {
      const ratio = v.performance_ratio ? ` (${v.performance_ratio.toFixed(1)}x avg)` : ''
      const date = v.published_at?.split('T')[0] ?? ''
      prompt += `- "${v.title}" · ${(v.views ?? 0).toLocaleString('es-ES')} views${ratio} · ${date}\n`
    }
    prompt += '\n'
  }

  if (nicheChannels.length > 0) {
    prompt += `─── CANALES DEL NICHO (competidores) ───\n`
    for (const c of nicheChannels) {
      prompt += `- ${c.name}: ${(c.subscribers ?? 0).toLocaleString('es-ES')} subs, ${(c.avg_views_per_video ?? 0).toLocaleString('es-ES')} avg views, ${c.growth_rate_30d ?? 0}% growth 30d\n`
    }
    prompt += '\n'
  }

  if (trends.length > 0) {
    prompt += `─── TRENDS ACTIVOS DEL NICHO ───\n`
    for (const t of trends) {
      prompt += `- "${t.topic}" · ${t.status?.toUpperCase()} · Score: ${((t.strength_score ?? 0) * 10).toFixed(1)}/10\n`
      if (t.detail) prompt += `  ${t.detail}\n`
    }
    prompt += '\n'
  }

  if (lastDigest) {
    const date = lastDigest.created_at?.split('T')[0] ?? ''
    const content = (typeof lastDigest.content === 'string'
      ? lastDigest.content
      : JSON.stringify(lastDigest.content)
    ).slice(0, 1500)
    prompt += `─── ÚLTIMO DIGEST (${date}) ───\n${content}\n\n`
  }

  if (thumbnailInsights.length > 0) {
    prompt += `─── INSIGHTS DE THUMBNAILS ───\n`
    for (const v of thumbnailInsights) {
      const score = v.thumbnail_analysis?.score?.toFixed(1) ?? '?'
      const summary = v.thumbnail_analysis?.summary ?? v.thumbnail_analysis?.analysis ?? ''
      prompt += `- "${v.title}" · Score: ${score}/10\n`
      if (summary) prompt += `  ${String(summary).slice(0, 200)}\n`
    }
    prompt += '\n'
  }

  return prompt
}
