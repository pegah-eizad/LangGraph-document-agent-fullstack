import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchDocuments } from '../api/client'
import type { Document } from '../types'

export function useDocuments() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      setDocuments(await fetchDocuments())
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Documents failed to load.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const visibleDocuments = useMemo(() => {
    const query = filter.trim().toLowerCase()
    return documents.filter(({ id, title, type, content }) =>
      [id, title, type, content].some((value) => value.toLowerCase().includes(query)),
    )
  }, [documents, filter])

  const documentsById = useMemo(() => new Map(documents.map((document) => [document.id, document])), [documents])
  const close = useCallback(() => setSelectedId(null), [])

  return {
    visibleDocuments,
    documentsById,
    isLoading,
    error,
    filter,
    setFilter,
    selected: selectedId ? (documentsById.get(selectedId) ?? null) : null,
    open: setSelectedId,
    close,
    reload: load,
  }
}
