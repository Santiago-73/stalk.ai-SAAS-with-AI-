'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
    Eye, Settings, LogOut, LayoutDashboard, TrendingUp,
    Users, ImageIcon, MessageSquare, Plus,
} from 'lucide-react'
import { logout } from '@/app/(auth)/actions'
import UpgradeModal from './UpgradeModal'

interface Subject {
    id: string
    name: string
}

interface Props {
    subjects: Subject[]
    userPlan: string
}

export default function Sidebar({ subjects, userPlan }: Props) {
    const pathname = usePathname()
    const isPro = userPlan === 'pro' || userPlan === 'ultra'
    const [showUpgrade, setShowUpgrade] = useState(false)

    // Extract active nicheId from pathname
    const nicheMatch = pathname.match(/\/dashboard\/niche\/([^/]+)/)
    const activeNicheId = nicheMatch?.[1] ?? subjects[0]?.id ?? null
    const activeSubject = subjects.find(s => s.id === activeNicheId)

    const nicheLinks = activeNicheId ? [
        { href: `/dashboard/niche/${activeNicheId}`, icon: <LayoutDashboard size={18} />, label: 'Overview', exact: true },
        { href: `/dashboard/niche/${activeNicheId}/channels`, icon: <Users size={18} />, label: 'Channels' },
        { href: `/dashboard/niche/${activeNicheId}/trends`, icon: <TrendingUp size={18} />, label: 'Trends' },
        { href: `/dashboard/niche/${activeNicheId}/thumbnails`, icon: <ImageIcon size={18} />, label: 'Thumbnails' },
    ] : []

    const generalLinks = [
        { href: '/dashboard/digest', icon: <MessageSquare size={18} />, label: 'Digest' },
        { href: '/settings', icon: <Settings size={18} />, label: 'Settings' },
    ]

    function isActive(href: string, exact: boolean) {
        if (exact) return pathname === href
        return pathname.startsWith(href)
    }

    function handleAddNiche() {
        if (!isPro && subjects.length >= 1) {
            setShowUpgrade(true)
        } else {
            window.location.href = '/dashboard/subjects'
        }
    }

    const linkStyle = (active: boolean) => ({
        display: 'flex', alignItems: 'center', gap: 12, padding: '9px 12px',
        borderRadius: 8, marginBottom: 2, textDecoration: 'none',
        background: active ? 'rgba(124,58,237,0.2)' : 'transparent',
        border: active ? '1px solid rgba(124,58,237,0.3)' : '1px solid transparent',
        color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
        fontWeight: active ? 600 : 400, fontSize: 14,
        transition: 'all 0.15s ease',
    } as React.CSSProperties)

    return (
        <>
            {showUpgrade && <UpgradeModal onClose={() => setShowUpgrade(false)} reason="niche_limit" />}

            {/* Desktop sidebar */}
            <aside className="sidebar-aside" style={{
                width: 230, minHeight: '100vh', background: 'var(--bg-secondary)',
                borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column',
                padding: '24px 16px', position: 'fixed', left: 0, top: 0, zIndex: 50,
            }}>
                {/* Logo */}
                <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                    <div style={{
                        width: 32, height: 32, borderRadius: 8,
                        background: 'linear-gradient(135deg, #7c3aed, #e879f9)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <Eye size={16} color="white" />
                    </div>
                    <span style={{ fontWeight: 800, fontSize: 18, color: 'var(--text-primary)' }}>
                        Stalk<span style={{ color: 'var(--accent-bright)' }}>.ai</span>
                    </span>
                </Link>

                {/* Niche tabs — only if >1 subject OR Pro */}
                {(subjects.length > 1 || isPro) && (
                    <div style={{ marginBottom: 12 }}>
                        <div style={{
                            overflowX: 'auto', display: 'flex', gap: 4,
                            paddingBottom: 4, scrollbarWidth: 'none',
                        }}>
                            {subjects.map(s => (
                                <Link
                                    key={s.id}
                                    href={`/dashboard/niche/${s.id}`}
                                    title={s.name}
                                    style={{
                                        flexShrink: 0, padding: '4px 10px', borderRadius: 6, fontSize: 11,
                                        fontWeight: s.id === activeNicheId ? 700 : 400,
                                        background: s.id === activeNicheId ? 'rgba(124,58,237,0.2)' : 'var(--bg-primary)',
                                        border: `1px solid ${s.id === activeNicheId ? 'rgba(124,58,237,0.4)' : 'var(--border)'}`,
                                        color: s.id === activeNicheId ? 'var(--accent-bright)' : 'var(--text-muted)',
                                        textDecoration: 'none', whiteSpace: 'nowrap',
                                        overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 90,
                                        transition: 'all 0.15s',
                                    }}
                                >
                                    {s.name.length > 11 ? s.name.slice(0, 11) + '…' : s.name}
                                </Link>
                            ))}
                            <button
                                onClick={handleAddNiche}
                                title={isPro ? 'New niche' : 'Upgrade to add more niches'}
                                style={{
                                    flexShrink: 0, padding: '4px 8px', borderRadius: 6, fontSize: 11,
                                    background: 'transparent', border: '1px dashed var(--border)',
                                    color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'inherit',
                                    display: 'flex', alignItems: 'center', transition: 'all 0.15s',
                                }}
                            >
                                <Plus size={12} />
                            </button>
                        </div>
                    </div>
                )}

                {/* Active niche name */}
                {activeSubject && (
                    <div style={{ marginBottom: 8, paddingLeft: 12 }}>
                        <div style={{
                            fontSize: 9, color: 'var(--text-muted)', fontWeight: 700,
                            textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 4,
                        }}>
                            Niche
                        </div>
                        <div style={{
                            fontSize: 13, fontWeight: 700, color: 'var(--text-primary)',
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}>
                            {activeSubject.name}
                        </div>
                    </div>
                )}

                {/* Niche nav */}
                <nav style={{ flex: 1 }}>
                    {nicheLinks.map(item => (
                        <Link key={item.href} href={item.href} style={linkStyle(isActive(item.href, item.exact ?? false))}>
                            {item.icon}
                            {item.label}
                        </Link>
                    ))}

                    {/* Divider + General */}
                    <div style={{ margin: '14px 0 8px', borderTop: '1px solid var(--border)' }} />
                    <div style={{
                        fontSize: 9, color: 'var(--text-muted)', fontWeight: 700,
                        textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 6, paddingLeft: 12,
                    }}>
                        General
                    </div>
                    {generalLinks.map(item => (
                        <Link key={item.href} href={item.href} style={linkStyle(pathname.startsWith(item.href))}>
                            {item.icon}
                            {item.label}
                        </Link>
                    ))}
                </nav>

                {/* Logout */}
                <form action={logout}>
                    <button type="submit" style={{
                        display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
                        borderRadius: 8, width: '100%', background: 'none', border: 'none',
                        color: 'var(--text-muted)', cursor: 'pointer', fontSize: 14,
                        fontFamily: 'inherit', transition: 'color 0.15s',
                    }}
                        onMouseEnter={e => (e.currentTarget.style.color = '#ef4444')}
                        onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
                    >
                        <LogOut size={18} /> Log out
                    </button>
                </form>
            </aside>

            {/* Mobile bottom nav */}
            <nav className="mobile-nav">
                {nicheLinks.map(item => {
                    const active = isActive(item.href, item.exact ?? false)
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            style={{
                                display: 'flex', flexDirection: 'column', alignItems: 'center',
                                gap: 3, padding: '8px 12px', borderRadius: 10, textDecoration: 'none',
                                color: active ? 'var(--accent-bright)' : 'var(--text-muted)',
                                fontSize: 10, fontWeight: active ? 700 : 400,
                                background: active ? 'rgba(124,58,237,0.15)' : 'transparent',
                                flex: 1,
                            }}
                        >
                            {item.icon}
                            <span>{item.label}</span>
                        </Link>
                    )
                })}
                <Link href="/settings" style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    gap: 3, padding: '8px 12px', borderRadius: 10, textDecoration: 'none',
                    color: pathname.startsWith('/settings') ? 'var(--accent-bright)' : 'var(--text-muted)',
                    fontSize: 10, fontWeight: pathname.startsWith('/settings') ? 700 : 400,
                    background: pathname.startsWith('/settings') ? 'rgba(124,58,237,0.15)' : 'transparent',
                    flex: 1,
                }}>
                    <Settings size={18} />
                    <span>Settings</span>
                </Link>
                <form action={logout} style={{ flex: 1, display: 'flex' }}>
                    <button type="submit" style={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center',
                        gap: 3, padding: '8px 12px', borderRadius: 10, width: '100%',
                        background: 'none', border: 'none', color: 'var(--text-muted)',
                        cursor: 'pointer', fontSize: 10, fontFamily: 'inherit',
                    }}>
                        <LogOut size={18} />
                        <span>Log out</span>
                    </button>
                </form>
            </nav>
        </>
    )
}
