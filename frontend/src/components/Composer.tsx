import { useComposer } from '../hooks/useComposer'

interface Props {
  onSend: (text: string) => void
  isPending: boolean
}

export function Composer({ onSend, isPending }: Props) {
  const { value, setValue, canSend, handleSubmit, handleKeyDown } = useComposer(onSend, isPending)

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <textarea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={1}
        maxLength={4000}
        placeholder="Ask about a document"
        aria-label="Message"
        autoFocus
      />
      <button className="button button-primary" disabled={!canSend}>
        Send
      </button>
    </form>
  )
}
