import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const { email, feature = 'ai_digest' } = await req.json()
  if (!email) return NextResponse.json({ error: 'Email required' }, { status: 400 })

  const supabase = await createClient()

  try {
    const { error } = await supabase
      .from('waitlist')
      .insert({ email: email.toLowerCase().trim(), feature })

    if (error) {
      // Duplicate email is fine
      if (error.code === '23505') {
        return NextResponse.json({ success: true, already: true })
      }
      // Table may not exist yet
      if (error.code === '42P01') {
        return NextResponse.json({ success: true, note: 'waitlist table pending' })
      }
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ success: true })
  }
}
