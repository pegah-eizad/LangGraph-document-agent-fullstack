import { useCallback, useEffect, useRef, type MouseEvent } from 'react'

export function useModal(onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  const handleBackdropClick = useCallback(
    (event: MouseEvent) => {
      if (event.target === ref.current) onClose()
    },
    [onClose],
  )

  return { ref, handleBackdropClick }
}
