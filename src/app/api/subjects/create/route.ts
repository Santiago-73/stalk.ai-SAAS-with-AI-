import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { name, description } = await req.json()
  if (!name?.trim()) return NextResponse.json({ error: 'Name required' }, { status: 400 })

  // Ensure profile row exists (service role bypasses RLS)
  const service = createServiceClient()
  await service
    .from('profiles')
    .upsert({ id: user.id, plan: 'free' }, { onConflict: 'id' })

  const { data, error } = await supabase
    .from('subjects')
    .insert({ name: name.trim(), description: description?.trim() ?? null, user_id: user.id })
    .select('id, name')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
