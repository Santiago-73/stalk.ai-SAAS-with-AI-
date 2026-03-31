import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'
import { generateNicheSnapshot } from '@/lib/snapshots/generateNicheSnapshot'

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createServiceClient()

  // Get all subject IDs that have at least one synced channel
  const { data: syncedChannels } = await supabase
    .from('channels')
    .select('subject_id')
    .not('last_synced_at', 'is', null)

  const subjectIds = [...new Set((syncedChannels ?? []).map(c => c.subject_id))]
  if (subjectIds.length === 0) return NextResponse.json({ processed: 0 })

  const { data: subjects } = await supabase
    .from('subjects')
    .select('id')
    .in('id', subjectIds)

  if (!subjects || subjects.length === 0) {
    return NextResponse.json({ processed: 0 })
  }

  let processed = 0
  for (const subject of subjects) {
    try {
      await generateNicheSnapshot(subject.id)
      processed++
    } catch (err) {
      console.error(`Snapshot error for subject ${subject.id}:`, err)
    }
  }

  return NextResponse.json({ processed })
}
