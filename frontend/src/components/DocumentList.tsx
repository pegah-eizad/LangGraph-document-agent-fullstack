import { formatAmount } from '../format'
import type { useDocuments } from '../hooks/useDocuments'

interface Props {
  documents: ReturnType<typeof useDocuments>
}

export function DocumentList({ documents }: Props) {
  const { visibleDocuments, isLoading, error, filter, setFilter, open, reload } = documents

  return (
    <aside className="documents" aria-labelledby="documents-title">
      <div className="documents-header">
        <h2 id="documents-title">Documents</h2>
        <input
          type="search"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Filter documents"
          aria-label="Filter documents"
        />
      </div>
      {isLoading && <p className="note">Loading documents…</p>}
      {error && (
        <div className="note" role="alert">
          <p>{error}</p>
          <button className="text-button" onClick={reload}>
            Try again
          </button>
        </div>
      )}
      {!isLoading && !error && visibleDocuments.length === 0 && <p className="note">No documents match “{filter}”.</p>}
      <ul className="slips">
        {visibleDocuments.map((document) => (
          <li key={document.id}>
            <button className="slip" data-type={document.type} onClick={() => open(document.id)}>
              <span className="slip-title">{document.title}</span>
              <span className="slip-id">{document.id}</span>
              <span className="slip-amount" data-empty={document.amount === null}>
                {formatAmount(document.amount)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}
