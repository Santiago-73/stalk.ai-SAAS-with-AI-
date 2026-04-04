'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
    Eye, Settings, LogOut, LayoutDashboard, TrendingUp,
    Users, ImageIcon, MessageSquare, Bot, Plus, ChevronDown, Check, Tv2,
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
    hasMyChannel?: boolean
}

export default function Sidebar({ subjects, userPlan, hasMyChannel }: Props) {
    const pathname = usePathname()
    const isPro = userPlan === 'pro' || userPlan === 'ultra'
    const [showUpgrade, setShowUpgrade] = useState(false)
    const [dropdownOpen, setDropdownOpen] = useState(false)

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
        { href: '/dashboard/chat', icon: <Bot size={18} />, label: 'Chat IA', proOnly: true },
        { href: '/dashboard/digest', icon: <MessageSquare size={18} />, label: 'Digest' },
        { href: '/settings', icon: <Settings size={18} />, label: 'Settings' },
    ]

    const myChannelHref = isPro
        ? (hasMyChannel ? '/dashboard/my-channel' : '/dashboard/my-channel/setup')
        : null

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

    const linkClass = (active: boolean) => `sidebar-link${active ? ' active' : ''}`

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
                <Link href="/" className="sidebar-logo">
                    <div className="logo-icon" style={{
                        width: 32, height: 32, borderRadius: 8,
                        background: 'linear-gradient(135deg, #7c3aed, #e879f9)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'box-shadow 0.25s ease, transform 0.25s cubic-bezier(0.34,1.56,0.64,1)',
                    }}>
                        <Eye size={16} color="white" />
                    </div>
                    <span style={{ fontWeight: 800, fontSize: 18, color: 'var(--text-primary)' }}>
                        Stalk<span style={{ color: 'var(--accent-bright)' }}>.ai</span>
                    </span>
                </Link>

                {/* Niche selector */}
                {activeSubject && (
                    <div style={{ marginBottom: 12, position: 'relative' }}>
                        <div style={{
                            fontSize: 9, color: 'var(--text-muted)', fontWeight: 700,
                            textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 6, paddingLeft: 4,
                        }}>
                            Niche
                        </div>

                        {/* Dropdown trigger */}
                        <button
                            onClick={() => setDropdownOpen(o => !o)}
                            style={{
                                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                padding: '10px 14px', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit',
                                background: 'var(--bg-primary)', border: '1px solid var(--border-bright)',
                                color: 'var(--text-primary)', transition: 'all 0.15s',
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                                <div style={{
                                    width: 26, height: 26, borderRadius: 7, flexShrink: 0,
                                    background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(232,121,249,0.15))',
                                    border: '1px solid rgba(124,58,237,0.4)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: 12, fontWeight: 800, color: 'var(--accent-bright)',
                                }}>
                                    {activeSubject.name.charAt(0).toUpperCase()}
                                </div>
                                <span style={{ fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {activeSubject.name}
                                </span>
                            </div>
                            <ChevronDown size={15} color="var(--text-muted)" style={{
                                flexShrink: 0, marginLeft: 6,
                                transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                                transition: 'transform 0.2s',
                            }} />
                        </button>

                        {/* Dropdown list */}
                        {dropdownOpen && (
                            <>
                                {/* Backdrop to close */}
                                <div
                                    style={{ position: 'fixed', inset: 0, zIndex: 40 }}
                                    onClick={() => setDropdownOpen(false)}
                                />
                                <div style={{
                                    position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
                                    background: 'var(--bg-card)', border: '1px solid var(--border-bright)',
                                    borderRadius: 10, overflow: 'hidden', zIndex: 100,
                                    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                                }}>
                                    {subjects.map(s => (
                                        <Link
                                            key={s.id}
                                            href={`/dashboard/niche/${s.id}`}
                                            onClick={() => setDropdownOpen(false)}
                                            style={{
                                                display: 'flex', alignItems: 'center', gap: 10,
                                                padding: '10px 14px', textDecoration: 'none',
                                                background: s.id === activeNicheId ? 'rgba(124,58,237,0.12)' : 'transparent',
                                                color: s.id === activeNicheId ? 'var(--accent-bright)' : 'var(--text-secondary)',
                                                transition: 'background 0.1s',
                                            }}
                                        >
                                            <div style={{
                                                width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                                                background: 'rgba(124,58,237,0.15)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontSize: 11, fontWeight: 800, color: 'var(--accent-bright)',
                                            }}>
                                                {s.name.charAt(0).toUpperCase()}
                                            </div>
                                            <span style={{ fontSize: 13, fontWeight: s.id === activeNicheId ? 700 : 400, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {s.name}
                                            </span>
                                            {s.id === activeNicheId && <Check size={13} color="var(--accent-bright)" style={{ flexShrink: 0 }} />}
                                        </Link>
                                    ))}
                                    {/* Add niche */}
                                    <div style={{ borderTop: '1px solid var(--border)', padding: '6px' }}>
                                        <button
                                            onClick={() => { setDropdownOpen(false); handleAddNiche() }}
                                            style={{
                                                width: '100%', display: 'flex', alignItems: 'center', gap: 8,
                                                padding: '8px 10px', borderRadius: 7, cursor: 'pointer',
                                                background: 'transparent', border: 'none', color: 'var(--text-muted)',
                                                fontSize: 13, fontFamily: 'inherit', transition: 'background 0.1s',
                                            }}
                                        >
                                            <Plus size={14} /> New niche
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* Niche nav */}
                <nav style={{ flex: 1 }}>
                    {nicheLinks.map(item => (
                        <Link key={item.href} href={item.href} className={linkClass(isActive(item.href, item.exact ?? false))}>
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

                    {/* My Channel */}
                    {myChannelHref ? (
                        <Link href={myChannelHref} className={linkClass(pathname.startsWith('/dashboard/my-channel'))}>
                            <Tv2 size={18} />
                            My Channel
                            {!hasMyChannel && (
                                <span style={{
                                    marginLeft: 'auto', fontSize: 10, fontWeight: 700,
                                    background: 'rgba(124,58,237,0.2)', color: 'var(--accent-bright)',
                                    padding: '2px 7px', borderRadius: 99, border: '1px solid rgba(124,58,237,0.3)',
                                }}>
                                    Setup
                                </span>
                            )}
                        </Link>
                    ) : (
                        <div className="sidebar-link" style={{ opacity: 0.4, cursor: 'not-allowed' }}>
                            <Tv2 size={18} />
                            My Channel
                            <span style={{
                                marginLeft: 'auto', fontSize: 10, fontWeight: 700,
                                background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)',
                                padding: '2px 7px', borderRadius: 99,
                            }}>
                                Pro
                            </span>
                        </div>
                    )}

                    {generalLinks.map(item => {
                        if (item.proOnly && !isPro) {
                            return (
                                <div key={item.href} className="sidebar-link" style={{ opacity: 0.4, cursor: 'not-allowed' }}>
                                    {item.icon}
                                    {item.label}
                                    <span style={{
                                        marginLeft: 'auto', fontSize: 10, fontWeight: 700,
                                        background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)',
                                        padding: '2px 7px', borderRadius: 99,
                                    }}>
                                        Pro
                                    </span>
                                </div>
                            )
                        }
                        return (
                            <Link key={item.href} href={item.href} className={linkClass(pathname.startsWith(item.href))}>
                                {item.icon}
                                {item.label}
                            </Link>
                        )
                    })}
                </nav>

                {/* Logout */}
                <form action={logout}>
                    <button type="submit" className="sidebar-logout">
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
