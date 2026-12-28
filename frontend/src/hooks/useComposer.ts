import { useCallback, useState, type FormEvent, type KeyboardEvent } from 'react'

export function useComposer(onSend: (text: string) => void, isPending: boolean) {
  const [value, setValue] = useState('')
  const canSend = value.trim().length > 0 && !isPending

  const submit = useCallback(() => {
    if (!canSend) return
    onSend(value)
    setValue('')
  }, [canSend, onSend, value])

  const handleSubmit = useCallback(
    (event: FormEvent) => {
      event.preventDefault()
      submit()
    },
    [submit],
  )

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
      event.preventDefault()
      submit()
    },
    [submit],
  )

  return { value, setValue, canSend, handleSubmit, handleKeyDown }
}
