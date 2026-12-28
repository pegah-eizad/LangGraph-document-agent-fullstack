import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import { fetchDocuments } from '../api/client'
import type { Document } from '../types'
import { useDocuments } from './useDocuments'

vi.mock('../api/client', () => ({ fetchDocuments: vi.fn() }))

const documents: Document[] = [
  { id: 'INV-001', title: 'Invoice', type: 'invoice', amount: null, content: 'Acme' },
  { id: 'CON-001', title: 'Agreement', type: 'contract', amount: 180000, content: 'Healthcare' },
]

beforeEach(() => {
  vi.mocked(fetchDocuments).mockReset().mockResolvedValue(documents)
})

test('loads and filters documents', async () => {
  const { result } = renderHook(() => useDocuments())
  await waitFor(() => expect(result.current.visibleDocuments).toHaveLength(2))
  act(() => result.current.setFilter(' acme '))
  expect(result.current.visibleDocuments.map(({ id }) => id)).toEqual(['INV-001'])
})

test('opens and closes a document', async () => {
  const { result } = renderHook(() => useDocuments())
  await waitFor(() => expect(result.current.isLoading).toBe(false))
  act(() => result.current.open('CON-001'))
  expect(result.current.selected?.title).toBe('Agreement')
  act(() => result.current.close())
  expect(result.current.selected).toBeNull()
})

test('recovers from a failed load', async () => {
  vi.mocked(fetchDocuments).mockRejectedValueOnce(new Error('Offline'))
  const { result } = renderHook(() => useDocuments())
  await waitFor(() => expect(result.current.error).toBe('Offline'))
  await act(() => result.current.reload())
  expect(result.current.error).toBeNull()
  expect(result.current.visibleDocuments).toHaveLength(2)
})
