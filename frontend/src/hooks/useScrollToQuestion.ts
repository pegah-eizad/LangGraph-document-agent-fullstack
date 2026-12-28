import { useEffect, useRef } from 'react'
import type { Message } from '../types'

export function useScrollToQuestion<T extends HTMLElement>(messages: Message[], isPending: boolean) {
  const ref = useRef<T>(null)
  const questionId = messages.findLast(({ role }) => role === 'user')?.id

  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'start' })
  }, [questionId, isPending])

  return { ref, questionId }
}
