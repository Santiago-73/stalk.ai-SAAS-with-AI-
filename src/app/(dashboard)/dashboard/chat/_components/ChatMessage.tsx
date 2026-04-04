'use client'

interface Props {
  message: { role: 'user' | 'assistant'; content: string }
  isStreaming?: boolean
}

// Minimal markdown renderer: bold, inline code, headers, lists
function renderMarkdown(text: string) {
  const lines = text.split('\n')
  const elements: React.ReactNode[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    // Blank line
    if (!line.trim()) {
      i++
      continue
    }

    // H3
    if (line.startsWith('### ')) {
      elements.push(
        <p key={i} style={{ fontWeight: 700, fontSize: 14, marginBottom: 4, marginTop: 8 }}>
          {inlineFormat(line.slice(4))}
        </p>
      )
      i++
      continue
    }

    // H2
    if (line.startsWith('## ')) {
      elements.push(
        <p key={i} style={{ fontWeight: 800, fontSize: 15, marginBottom: 4, marginTop: 10 }}>
          {inlineFormat(line.slice(3))}
        </p>
      )
      i++
      continue
    }

    // Unordered list
    if (line.match(/^[-*•] /)) {
      const items: string[] = []
      while (i < lines.length && lines[i].match(/^[-*•] /)) {
        items.push(lines[i].replace(/^[-*•] /, ''))
        i++
      }
      elements.push(
        <ul key={`ul-${i}`} style={{ paddingLeft: 18, margin: '4px 0' }}>
          {items.map((item, j) => (
            <li key={j} style={{ marginBottom: 3, fontSize: 13, lineHeight: 1.55 }}>
              {inlineFormat(item)}
            </li>
          ))}
        </ul>
      )
      continue
    }

    // Ordered list
    if (line.match(/^\d+\. /)) {
      const items: string[] = []
      while (i < lines.length && lines[i].match(/^\d+\. /)) {
        items.push(lines[i].replace(/^\d+\. /, ''))
        i++
      }
      elements.push(
        <ol key={`ol-${i}`} style={{ paddingLeft: 18, margin: '4px 0' }}>
          {items.map((item, j) => (
            <li key={j} style={{ marginBottom: 3, fontSize: 13, lineHeight: 1.55 }}>
              {inlineFormat(item)}
            </li>
          ))}
        </ol>
      )
      continue
    }

    // Regular paragraph
    elements.push(
      <p key={i} style={{ margin: '3px 0', fontSize: 13, lineHeight: 1.6 }}>
        {inlineFormat(line)}
      </p>
    )
    i++
  }

  return elements
}

// Inline: **bold**, *italic*, `code`
function inlineFormat(text: string): React.ReactNode {
  const parts: React.ReactNode[] = []
  const regex = /(\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`)/g
  let last = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) {
      parts.push(text.slice(last, match.index))
    }
    if (match[2]) {
      parts.push(<strong key={match.index}>{match[2]}</strong>)
    } else if (match[3]) {
      parts.push(<em key={match.index}>{match[3]}</em>)
    } else if (match[4]) {
      parts.push(
        <code key={match.index} style={{
          background: 'rgba(255,255,255,0.1)', borderRadius: 4,
          padding: '1px 5px', fontSize: 12, fontFamily: 'monospace',
        }}>
          {match[4]}
        </code>
      )
    }
    last = match.index + match[0].length
  }

  if (last < text.length) {
    parts.push(text.slice(last))
  }

  return parts.length === 1 && typeof parts[0] === 'string' ? parts[0] : <>{parts}</>
}

export default function ChatMessage({ message, isStreaming }: Props) {
  const isUser = message.role === 'user'

  return (
    <div style={{
      display: 'flex',
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      marginBottom: 4,
    }}>
      {!isUser && (
        <div style={{
          width: 28, height: 28, borderRadius: 8, flexShrink: 0,
          background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(232,121,249,0.2))',
          border: '1px solid rgba(124,58,237,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, marginRight: 10, marginTop: 2,
        }}>
          🤖
        </div>
      )}

      <div style={{
        maxWidth: '78%',
        padding: isUser ? '10px 14px' : '12px 16px',
        borderRadius: isUser ? '16px 16px 4px 16px' : '4px 16px 16px 16px',
        background: isUser
          ? 'linear-gradient(135deg, #7c3aed, #9333ea)'
          : 'var(--bg-secondary)',
        border: isUser ? 'none' : '1px solid var(--border)',
        color: 'var(--text-primary)',
      }}>
        {isUser ? (
          <p style={{ fontSize: 13, lineHeight: 1.55, margin: 0 }}>{message.content}</p>
        ) : (
          <div>
            {message.content
              ? renderMarkdown(message.content)
              : isStreaming
                ? <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>▋</span>
                : null
            }
            {isStreaming && message.content && (
              <span style={{ display: 'inline-block', width: 8, height: 14, background: 'var(--accent-bright)', borderRadius: 2, marginLeft: 2, verticalAlign: 'text-bottom', animation: 'blink 0.8s step-end infinite' }} />
            )}
          </div>
        )}
      </div>
    </div>
  )
}
