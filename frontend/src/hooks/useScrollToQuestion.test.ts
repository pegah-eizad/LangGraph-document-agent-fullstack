import { renderHook } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import type { Message } from '../types'
import { useScrollToQuestion } from './useScrollToQuestion'

const answer = { response: 'Hi', intent: 'qa', sources: [], tools_used: [], summary: null }
const messages: Message[] = [
  { id: 0, role: 'user', text: 'one' },
  { id: 1, role: 'assistant', answer },
  { id: 2, role: 'user', text: 'two' },
]

test('targets the latest question and scrolls to it when the answer arrives', () => {
  const { result, rerender } = renderHook(
    ({ list, isPending }) => useScrollToQuestion<HTMLElement>(list, isPending),
    { initialProps: { list: messages, isPending: true } },
  )
  expect(result.current.questionId).toBe(2)
  const scrollIntoView = vi.fn()
  result.current.ref.current = { scrollIntoView } as unknown as HTMLElement
  rerender({ list: [...messages, { id: 3, role: 'assistant', answer }], isPending: false })
  expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start' })
})
