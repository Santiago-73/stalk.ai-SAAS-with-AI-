'use client'

import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Check } from 'lucide-react'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'
import QuickActions from './QuickActions'
import ChatEmptyState from './ChatEmptyState'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}

interface Subject {
  id: string
  name: string
}

interface Props {
  subjects: Subject[]
  initialSubjectId: string | null
}

export default function ChatContainer({ subjects, initialSubjectId }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(initialSubjectId)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const activeSubject = subjects.find(s => s.id === activeSubjectId)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage(content: string) {
    if (!content.trim() || isStreaming) return
    setError(null)

    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content }
    const assistantId = crypto.randomUUID()
    const assistantMsg: Message = { id: assistantId, role: 'assistant', content: '' }

    setMessages(prev => [...prev, userMsg, assistantMsg])
    setIsStreaming(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          history: messages.map(m => ({ role: m.role, content: m.content })),
          subjectId: activeSubjectId,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => null)
        throw new Error(data?.error || `Error del servidor (${res.status})`)
      }

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      if (!reader) throw new Error('No stream reader')

      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        for (const line of chunk.split('\n')) {
          if (!line.startsWith('data: ')) continue
          const data = line.slice(6)
          if (data === '[DONE]') break
          try {
            const parsed = JSON.parse(data)
            if (parsed.text) {
              fullText += parsed.text
              setMessages(prev =>
                prev.map(m => m.id === assistantId ? { ...m, content: fullText } : m)
              )
            }
          } catch { /* partial chunk */ }
        }
      }
    } catch (err: any) {
      setError(err.message)
      setMessages(prev => prev.filter(m => m.id !== assistantId))
    } finally {
      setIsStreaming(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 20px', borderBottom: '1px solid var(--border)', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 18 }}>🤖</span>
          <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>Chat IA</span>
        </div>

        {/* Subject selector */}
        {subjects.length > 0 && (
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setDropdownOpen(o => !o)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '7px 12px',
                background: 'var(--bg-secondary)', border: '1px solid var(--border-bright)',
                borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit',
                color: 'var(--text-primary)', fontSize: 13, fontWeight: 500,
              }}
            >
              <span style={{
                width: 20, height: 20, borderRadius: 5, flexShrink: 0,
                background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(232,121,249,0.15))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 10, fontWeight: 800, color: 'var(--accent-bright)',
              }}>
                {activeSubject?.name.charAt(0).toUpperCase() ?? '?'}
              </span>
              <span>{activeSubject?.name ?? 'Select niche'}</span>
              <ChevronDown size={13} color="var(--text-muted)" style={{
                transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s',
              }} />
            </button>

            {dropdownOpen && (
              <>
                <div
                  style={{ position: 'fixed', inset: 0, zIndex: 40 }}
                  onClick={() => setDropdownOpen(false)}
                />
                <div style={{
                  position: 'absolute', top: 'calc(100% + 4px)', right: 0, minWidth: 180,
                  background: 'var(--bg-card)', border: '1px solid var(--border-bright)',
                  borderRadius: 10, overflow: 'hidden', zIndex: 100,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                }}>
                  {subjects.map(s => (
                    <button
                      key={s.id}
                      onClick={() => { setActiveSubjectId(s.id); setDropdownOpen(false) }}
                      style={{
                        width: '100%', display: 'flex', alignItems: 'center', gap: 8,
                        padding: '10px 14px', background: s.id === activeSubjectId ? 'rgba(124,58,237,0.12)' : 'transparent',
                        border: 'none', color: s.id === activeSubjectId ? 'var(--accent-bright)' : 'var(--text-secondary)',
                        cursor: 'pointer', fontFamily: 'inherit', fontSize: 13,
                        textAlign: 'left', transition: 'background 0.1s',
                      }}
                    >
                      <span style={{ flex: 1 }}>{s.name}</span>
                      {s.id === activeSubjectId && <Check size={13} />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
        {messages.length === 0 ? (
          <ChatEmptyState onSelect={sendMessage} />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {messages.map((msg, i) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                isStreaming={isStreaming && i === messages.length - 1 && msg.role === 'assistant'}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div style={{
          margin: '0 16px 8px', padding: '10px 14px', borderRadius: 10,
          background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)',
          fontSize: 13, color: '#f87171',
        }}>
          {error}
        </div>
      )}

      {/* Quick actions */}
      {messages.length > 0 && !isStreaming && (
        <QuickActions onSelect={sendMessage} />
      )}

      {/* Input */}
      <ChatInput onSend={sendMessage} disabled={isStreaming} />
    </div>
  )
}
