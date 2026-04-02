import Sidebar from './_components/Sidebar'
import { createClient } from '@/lib/supabase/server'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const [subjectsRes, profileRes, myChannelRes] = await Promise.all([
        supabase.from('subjects').select('id, name').eq('user_id', user?.id ?? '').order('created_at', { ascending: true }),
        supabase.from('profiles').select('plan').eq('id', user?.id ?? '').single(),
        supabase.from('user_channels').select('id').eq('user_id', user?.id ?? '').maybeSingle(),
    ])

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <Sidebar
                subjects={subjectsRes.data ?? []}
                userPlan={profileRes.data?.plan ?? 'free'}
                hasMyChannel={!!myChannelRes.data}
            />
            <main className="dashboard-main">
                {children}
            </main>
        </div>
    )
}
