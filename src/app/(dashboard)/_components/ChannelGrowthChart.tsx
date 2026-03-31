'use client'

import { useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'

interface Snapshot {
  snapshot_date: string
  subscribers: number
  total_views: number
}

interface Props {
  snapshots: Snapshot[]
}

function fmt(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

const tabs = ['Subscribers', 'Total Views'] as const
type Tab = typeof tabs[number]

export default function ChannelGrowthChart({ snapshots }: Props) {
  const [active, setActive] = useState<Tab>('Subscribers')

  const data = snapshots
    .slice()
    .sort((a, b) => a.snapshot_date.localeCompare(b.snapshot_date))
    .map(s => ({
      date: s.snapshot_date.slice(5), // "MM-DD"
      value: active === 'Subscribers' ? (s.subscribers ?? 0) : (s.total_views ?? 0),
    }))

  if (snapshots.length === 0) {
    return (
      <div style={{
        height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'var(--text-muted)', fontSize: 13,
        background: 'var(--bg-secondary)', borderRadius: 12,
      }}>
        No growth data yet — sync the channel to start tracking
      </div>
    )
  }

  return (
    <div>
      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {tabs.map(t => (
          <button
            key={t}
            onClick={() => setActive(t)}
            style={{
              padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
              cursor: 'pointer', border: '1px solid',
              borderColor: active === t ? 'rgba(124,58,237,0.5)' : 'var(--border)',
              background: active === t ? 'rgba(124,58,237,0.15)' : 'transparent',
              color: active === t ? 'var(--accent-bright)' : 'var(--text-muted)',
              transition: 'all 0.15s',
              fontFamily: 'inherit',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tickFormatter={fmt}
            tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
            tickLine={false}
            axisLine={false}
            width={44}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 8, fontSize: 12, color: 'var(--text-primary)',
            }}
            formatter={(v) => [fmt(Number(v ?? 0)), active]}
            labelStyle={{ color: 'var(--text-muted)', marginBottom: 4 }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#7c3aed"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: '#7c3aed' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
