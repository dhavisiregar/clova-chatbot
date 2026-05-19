import { useState, useEffect, useRef } from 'react'
import ChatMessage from './components/ChatMessage'
import ChatInput from './components/ChatInput'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export default function App() {
  const [messages, setMessages] = useState([])
  const [isStreaming, setIsStreaming] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    fetch(`${API_BASE}/history`)
      .then(r => r.json())
      .then(data => setMessages(data.history ?? []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage(text, attachedFile) {
    if (!text.trim() && !attachedFile) return
    if (isStreaming) return

    const isImage = attachedFile?.type.startsWith('image/')
    const imageUrl = isImage ? URL.createObjectURL(attachedFile) : null
    const fileName = attachedFile && !isImage ? attachedFile.name : null
    setMessages(prev => [...prev, { role: 'user', content: text, imageUrl, fileName }])
    setIsStreaming(true)
    setMessages(prev => [...prev, { role: 'assistant', content: '' }])

    try {
      const formData = new FormData()
      formData.append('message', text)
      if (attachedFile) formData.append('file', attachedFile)

      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        body: formData,
      })

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        const lines = buffer.split('\n')
        buffer = lines.pop()

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const payload = JSON.parse(line.slice(6))

          if (payload.error) {
            setMessages(prev => {
              const copy = [...prev]
              copy[copy.length - 1] = { role: 'assistant', content: `❌ ${payload.error}` }
              return copy
            })
          } else if (payload.text) {
            setMessages(prev => {
              const copy = [...prev]
              copy[copy.length - 1] = {
                role: 'assistant',
                content: copy[copy.length - 1].content + payload.text,
              }
              return copy
            })
          }
        }
      }
    } catch {
      setMessages(prev => {
        const copy = [...prev]
        copy[copy.length - 1] = { role: 'assistant', content: '❌ Gagal terhubung ke server.' }
        return copy
      })
    } finally {
      setIsStreaming(false)
    }
  }

  async function resetHistory() {
    await fetch(`${API_BASE}/history`, { method: 'DELETE' })
    setMessages([])
  }

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-gray-100 w-full">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-4 bg-gray-900 border-b border-gray-800 shrink-0">
        <span className="text-lg font-semibold text-violet-400">🤖 Clova</span>
        <button
          onClick={resetHistory}
          disabled={isStreaming}
          className="px-3 py-1.5 text-sm text-gray-400 border border-gray-700 rounded-lg hover:bg-gray-800 hover:text-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Reset
        </button>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-4">
        {messages.length === 0 && (
          <p className="text-center text-gray-500 mt-10 text-sm">
            Mulai percakapan dengan Claude...
          </p>
        )}
        {messages.map((msg, i) => (
          <ChatMessage
            key={i}
            role={msg.role}
            content={msg.content}
            imageUrl={msg.imageUrl}
            fileName={msg.fileName}
            isStreaming={isStreaming && i === messages.length - 1 && msg.role === 'assistant'}
          />
        ))}
        <div ref={bottomRef} />
      </main>

      {/* Input */}
      <ChatInput onSend={sendMessage} disabled={isStreaming} />
    </div>
  )
}
