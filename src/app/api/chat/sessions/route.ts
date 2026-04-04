import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: sessions } = await supabase
    .from('chat_sessions')
    .select('id, title, subject_id, created_at, updated_at')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })
    .limit(30)

  return Response.json({ sessions: sessions ?? [] })
}

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const { subjectId, title } = await req.json().catch(() => ({}))

  const { data, error } = await supabase
    .from('chat_sessions')
    .insert({ user_id: user.id, subject_id: subjectId ?? null, title: title ?? null })
    .select('id')
    .single()

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ sessionId: data.id })
}
