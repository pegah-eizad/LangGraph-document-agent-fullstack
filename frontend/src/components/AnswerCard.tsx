import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { formatIntent, formatTools } from '../format'
import type { Answer, Document } from '../types'

interface Props {
  answer: Answer
  documentsById: Map<string, Document>
  onOpenDocument: (id: string) => void
}

export function AnswerCard({ answer, documentsById, onOpenDocument }: Props) {
  const sources = answer.sources.filter((id) => documentsById.has(id))

  return (
    <article className="answer">
      <div className="markdown">
        <Markdown remarkPlugins={[remarkGfm]}>{answer.response}</Markdown>
      </div>
      {sources.length > 0 && (
        <ul className="sources" aria-label="Sources">
          {sources.map((id) => (
            <li key={id}>
              <button className="source" data-type={documentsById.get(id)?.type} onClick={() => onOpenDocument(id)}>
                {id}
              </button>
            </li>
          ))}
        </ul>
      )}
      <details>
        <summary>How this was answered</summary>
        <dl>
          <dt>Handled as</dt>
          <dd>{formatIntent(answer.intent)}</dd>
          <dt>Tools used</dt>
          <dd>{formatTools(answer.tools_used) || 'None'}</dd>
          {answer.summary && (
            <>
              <dt>Chat so far</dt>
              <dd>{answer.summary}</dd>
            </>
          )}
        </dl>
      </details>
    </article>
  )
}
