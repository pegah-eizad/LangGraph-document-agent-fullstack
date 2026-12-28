import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import { ApiError, createSession, sendMessage } from '../api/client'
import type { Answer } from '../types'
import { useChat } from './useChat'

vi.mock('../api/client', async (original) => ({
  ...(await original<typeof import('../api/client')>()),
  createSession: vi.fn(),
  sendMessage: vi.fn(),
}))

const answer: Answer = { response: 'Hello', intent: 'qa', sources: [], tools_used: [], summary: null }

beforeEach(() => {
  vi.mocked(createSession).mockReset().mockResolvedValue('s1')
  vi.mocked(sendMessage).mockReset().mockResolvedValue(answer)
})

test('sends a trimmed message and appends the answer', async () => {
  const { result } = renderHook(() => useChat())
  act(() => result.current.send('  hi '))
  expect(result.current.isPending).toBe(true)
  await waitFor(() => expect(result.current.messages).toHaveLength(2))
  expect(sendMessage).toHaveBeenCalledWith('s1', 'hi')
  expect(result.current.isPending).toBe(false)
})

test('reuses the session for follow-ups', async () => {
  const { result } = renderHook(() => useChat())
  act(() => result.current.send('one'))
  await waitFor(() => expect(result.current.messages).toHaveLength(2))
  act(() => result.current.send('two'))
  await waitFor(() => expect(result.current.messages).toHaveLength(4))
  expect(createSession).toHaveBeenCalledTimes(1)
})

test('ignores blank messages and sends while pending', async () => {
  const { result } = renderHook(() => useChat())
  act(() => {
    result.current.send('  ')
    result.current.send('one')
    result.current.send('two')
  })
  await waitFor(() => expect(result.current.messages).toHaveLength(2))
  expect(sendMessage).toHaveBeenCalledTimes(1)
})

test('retries a failed message without duplicating it', async () => {
  vi.mocked(sendMessage).mockRejectedValueOnce(new ApiError('Failed', 502))
  const { result } = renderHook(() => useChat())
  act(() => result.current.send('hi'))
  await waitFor(() => expect(result.current.error).toBe('Failed'))
  act(() => result.current.retry())
  await waitFor(() => expect(result.current.messages).toHaveLength(2))
  expect(result.current.error).toBeNull()
})

test('starts a new session after the old one expires', async () => {
  vi.mocked(sendMessage).mockRejectedValueOnce(new ApiError('Ended', 404))
  const { result } = renderHook(() => useChat())
  act(() => result.current.send('hi'))
  await waitFor(() => expect(result.current.error).toBe('Ended'))
  vi.mocked(createSession).mockResolvedValue('s2')
  act(() => result.current.retry())
  await waitFor(() => expect(sendMessage).toHaveBeenLastCalledWith('s2', 'hi'))
  await waitFor(() => expect(result.current.isPending).toBe(false))
})

test('drops an answer that arrives after starting a new chat', async () => {
  let resolve!: (value: Answer) => void
  vi.mocked(sendMessage).mockReturnValueOnce(new Promise((done) => (resolve = done)))
  const { result } = renderHook(() => useChat())
  act(() => result.current.send('hi'))
  await waitFor(() => expect(sendMessage).toHaveBeenCalled())
  act(() => result.current.startNewChat())
  await act(async () => resolve(answer))
  expect(result.current.isEmpty).toBe(true)
  expect(result.current.isPending).toBe(false)
})
