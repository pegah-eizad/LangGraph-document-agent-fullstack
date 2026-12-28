import { useModal } from '../hooks/useModal'
import type { Document } from '../types'

interface Props {
  document: Document
  onClose: () => void
}

export function DocumentViewer({ document, onClose }: Props) {
  const { ref, handleBackdropClick } = useModal(onClose)

  return (
    <dialog
      ref={ref}
      className="viewer"
      data-type={document.type}
      aria-labelledby="viewer-title"
      onCancel={onClose}
      onClick={handleBackdropClick}
    >
      <div className="viewer-sheet">
        <header>
          <div>
            <h2 id="viewer-title">{document.title}</h2>
            <p>{document.id}</p>
          </div>
          <button className="button" onClick={onClose}>
            Close
          </button>
        </header>
        <pre>{document.content}</pre>
      </div>
    </dialog>
  )
}
