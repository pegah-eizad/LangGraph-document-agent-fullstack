import { useCallback, useRef, useState } from 'react'
import { ApiError, createSession, sendMessage } from '../api/client'
import type { Message } from '../types'

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const sessionId = useRef<string | null>(null)
  const chatVersion = useRef(0)
  const nextId = useRef(0)
  const inFlight = useRef(false)
  const lastText = useRef('')

  const request = useCallback(async (text: string) => {
    const version = chatVersion.current
    inFlight.current = true
    setIsPending(true)
    setError(null)
    try {
      const id = sessionId.current ?? (await createSession())
      if (version !== chatVersion.current) return
      sessionId.current = id
      const answer = await sendMessage(id, text)
      if (version !== chatVersion.current) return
      setMessages((current) => [...current, { id: nextId.current++, role: 'assistant', answer }])
    } catch (cause) {
      if (version !== chatVersion.current) return
      if (cause instanceof ApiError && cause.status === 404) sessionId.current = null
      setError(cause instanceof Error ? cause.message : 'Something went wrong. Try again.')
    } finally {
      if (version === chatVersion.current) {
        inFlight.current = false
        setIsPending(false)
      }
    }
  }, [])

  const send = useCallback(
    (input: string) => {
      const text = input.trim()
      if (!text || inFlight.current) return
      lastText.current = text
      setMessages((current) => [...current, { id: nextId.current++, role: 'user', text }])
      void request(text)
    },
    [request],
  )

  const retry = useCallback(() => {
    if (!lastText.current || inFlight.current) return
    void request(lastText.current)
  }, [request])

  const startNewChat = useCallback(() => {
    chatVersion.current++
    sessionId.current = null
    inFlight.current = false
    lastText.current = ''
    setMessages([])
    setIsPending(false)
    setError(null)
  }, [])

  return { messages, isPending, error, isEmpty: messages.length === 0, send, retry, startNewChat }
}
