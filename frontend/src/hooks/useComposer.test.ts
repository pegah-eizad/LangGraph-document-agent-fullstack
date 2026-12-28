import { act, renderHook } from '@testing-library/react'
import type { KeyboardEvent } from 'react'
import { expect, test, vi } from 'vitest'
import { useComposer } from './useComposer'

const enter = (options: { shiftKey?: boolean; isComposing?: boolean } = {}) =>
  ({
    key: 'Enter',
    shiftKey: options.shiftKey ?? false,
    nativeEvent: { isComposing: options.isComposing ?? false },
    preventDefault: vi.fn(),
  }) as unknown as KeyboardEvent

test('Enter sends and clears the input', () => {
  const onSend = vi.fn()
  const { result } = renderHook(() => useComposer(onSend, false))
  act(() => result.current.setValue('hi'))
  act(() => result.current.handleKeyDown(enter()))
  expect(onSend).toHaveBeenCalledWith('hi')
  expect(result.current.value).toBe('')
})

test.each([{ shiftKey: true }, { isComposing: true }])('Enter with %o does not send', (options) => {
  const onSend = vi.fn()
  const { result } = renderHook(() => useComposer(onSend, false))
  act(() => result.current.setValue('hi'))
  act(() => result.current.handleKeyDown(enter(options)))
  expect(onSend).not.toHaveBeenCalled()
})

test('keeps the draft while an answer is pending', () => {
  const onSend = vi.fn()
  const { result } = renderHook(() => useComposer(onSend, true))
  act(() => result.current.setValue('hi'))
  act(() => result.current.handleKeyDown(enter()))
  expect(onSend).not.toHaveBeenCalled()
  expect(result.current.value).toBe('hi')
})
