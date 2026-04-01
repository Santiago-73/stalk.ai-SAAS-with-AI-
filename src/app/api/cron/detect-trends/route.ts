import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'
import { detectTrendsForSubject } from '@/lib/api/trends'

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createServiceClient()

  // Get all subjects that have at least one channel
  const { data: subjectsWithChannels } = await supabase
    .from('channels')
    .select('subject_id, user_id')
    .not('subject_id', 'is', null)

  if (!subjectsWithChannels?.length) {
    return NextResponse.json({ success: true, processed: 0, message: 'No subjects with channels found' })
  }

  // Deduplicate subject_id + user_id pairs
  const seen = new Set<string>()
  const subjects: { subject_id: string; user_id: string }[] = []
  for (const row of subjectsWithChannels) {
    const key = `${row.subject_id}:${row.user_id}`
    if (!seen.has(key)) {
      seen.add(key)
      subjects.push({ subject_id: row.subject_id, user_id: row.user_id })
    }
  }

  let succeeded = 0
  let failed = 0
  const results: { subject_id: string; trends: number; error?: string }[] = []

  for (const { subject_id, user_id } of subjects) {
    try {
      // Small delay between subjects to avoid rate limit spikes
      if (results.length > 0) {
        await new Promise(r => setTimeout(r, 500))
      }

      const result = await detectTrendsForSubject(supabase, user_id, subject_id)

      if (result.error && result.videosAnalyzed < 3) {
        failed++
        results.push({ subject_id, trends: 0, error: result.error })
      } else {
        succeeded++
        results.push({ subject_id, trends: result.trendsDetected })
      }
    } catch (err) {
      failed++
      results.push({ subject_id, trends: 0, error: String(err) })
    }
  }

  return NextResponse.json({
    success: true,
    processed: subjects.length,
    succeeded,
    failed,
    results,
  })
}
