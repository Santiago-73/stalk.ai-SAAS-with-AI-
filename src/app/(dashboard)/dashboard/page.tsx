import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import OnboardingFlow from '../_components/OnboardingFlow'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: subjects, count } = await supabase
    .from('subjects')
    .select('id', { count: 'exact' })
    .eq('user_id', user?.id ?? '')
    .order('created_at', { ascending: true })
    .limit(1)

  if (!count || count === 0) {
    return <OnboardingFlow userId={user?.id ?? ''} />
  }

  redirect(`/dashboard/niche/${subjects![0].id}`)
}
