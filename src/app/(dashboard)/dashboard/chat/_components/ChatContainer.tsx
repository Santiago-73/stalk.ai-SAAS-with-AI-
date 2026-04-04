'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { ChevronDown, Check } from 'lucide-react'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'
import QuickActions from './QuickActions'
import ChatEmptyState from './ChatEmptyState'
import SessionsList from './SessionsList'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}

interface Session {
  id: string
  title: string | null
  created_at: string
  updated_at: string
}

interface Subject {
  id: string
  name: string
}

interface Props {
  subjects: Subject[]
  initialSubjectId: string | null
  initialSessions: Session[]
}

export default function ChatContainer({ subjects, initialSubjectId, initialSessions }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [sessions, setSessions] = useState<Session[]>(initialSessions)
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(initialSubjectId)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const activeSubject = subjects.find(s => s.id === activeSubjectId)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const loadSessionMessages = useCallback(async (sessionId: string) => {
    setIsLoadingMessages(true)
    setError(null)
    try {
      const res = await fetch(`/api/chat/sessions/${sessionId}/messages`)
      const data = await res.json()
      const loaded: Message[] = (data.messages ?? []).map((m: any) => ({
        id: m.id,
        role: m.role,
        content: m.content,
      }))
      setMessages(loaded)
      setActiveSessionId(sessionId)
    } catch {
      setError('Error loading conversation')
    } finally {
      setIsLoadingMessages(false)
    }
  }, [])

  function startNewChat() {
    setMessages([])
    setActiveSessionId(null)
    setError(null)
  }

  async function deleteSession(sessionId: string) {
    await fetch(`/api/chat/sessions/${sessionId}/messages`, { method: 'DELETE' })
    setSessions(prev => prev.filter(s => s.id !== sessionId))
    if (activeSessionId === sessionId) startNewChat()
  }

  async function sendMessage(content: string) {
    if (!content.trim() || isStreaming) return
    setError(null)

    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content }
    const assistantId = crypto.randomUUID()
    setMessages(prev => [...prev, userMsg, { id: assistantId, role: 'assistant', content: '' }])
    setIsStreaming(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          history: messages.map(m => ({ role: m.role, content: m.content })),
          subjectId: activeSubjectId,
          sessionId: activeSessionId,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => null)
        throw new Error(data?.error || `Error del servidor (${res.status})`)
      }

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      if (!reader) throw new Error('No stream')

      let fullText = ''
      let currentSessionId = activeSessionId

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

            // New session created server-side
            if (parsed.sessionId && !currentSessionId) {
              currentSessionId = parsed.sessionId
              setActiveSessionId(parsed.sessionId)
              // Add to sessions list
              const newSession: Session = {
                id: parsed.sessionId,
                title: content.slice(0, 60),
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              }
              setSessions(prev => [newSession, ...prev])
            }

            if (parsed.text) {
              fullText += parsed.text
              setMessages(prev =>
                prev.map(m => m.id === assistantId ? { ...m, content: fullText } : m)
              )
            }
          } catch { /* partial */ }
        }
      }

      // Update session updated_at in list
      if (currentSessionId) {
        setSessions(prev => prev.map(s =>
          s.id === currentSessionId ? { ...s, updated_at: new Date().toISOString() } : s
        ))
      }
    } catch (err: any) {
      setError(err.message)
      setMessages(prev => prev.filter(m => m.id !== assistantId))
    } finally {
      setIsStreaming(false)
    }
  }

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Sessions sidebar */}
      <SessionsList
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelect={loadSessionMessages}
        onNew={startNewChat}
        onDelete={deleteSession}
      />

      {/* Chat area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 20px', borderBottom: '1px solid var(--border)', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 16 }}>🤖</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
              {activeSessionId
                ? (sessions.find(s => s.id === activeSessionId)?.title || 'Conversation')
                : 'New Chat'}
            </span>
          </div>

          {/* Subject selector */}
          {subjects.length > 0 && (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setDropdownOpen(o => !o)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 7, padding: '6px 12px',
                  background: 'var(--bg-secondary)', border: '1px solid var(--border-bright)',
                  borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit',
                  color: 'var(--text-primary)', fontSize: 12, fontWeight: 500,
                }}
              >
                <span style={{
                  width: 18, height: 18, borderRadius: 4, flexShrink: 0,
                  background: 'rgba(124,58,237,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 9, fontWeight: 800, color: 'var(--accent-bright)',
                }}>
                  {activeSubject?.name.charAt(0).toUpperCase() ?? '?'}
                </span>
                <span>{activeSubject?.name ?? 'Select niche'}</span>
                <ChevronDown size={12} color="var(--text-muted)" style={{
                  transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s',
                }} />
              </button>

              {dropdownOpen && (
                <>
                  <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setDropdownOpen(false)} />
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 4px)', right: 0, minWidth: 170,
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
                          padding: '9px 12px', border: 'none', cursor: 'pointer',
                          fontFamily: 'inherit', fontSize: 13, textAlign: 'left',
                          background: s.id === activeSubjectId ? 'rgba(124,58,237,0.12)' : 'transparent',
                          color: s.id === activeSubjectId ? 'var(--accent-bright)' : 'var(--text-secondary)',
                        }}
                      >
                        <span style={{ flex: 1 }}>{s.name}</span>
                        {s.id === activeSubjectId && <Check size={12} />}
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
          {isLoadingMessages ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Loading...</div>
            </div>
          ) : messages.length === 0 ? (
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

        {error && (
          <div style={{
            margin: '0 16px 8px', padding: '9px 14px', borderRadius: 10,
            background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)',
            fontSize: 13, color: '#f87171',
          }}>
            {error}
          </div>
        )}

        {messages.length > 0 && !isStreaming && <QuickActions onSelect={sendMessage} />}
        <ChatInput onSend={sendMessage} disabled={isStreaming} />
      </div>
    </div>
  )
}
