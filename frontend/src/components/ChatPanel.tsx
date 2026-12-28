import type { useChat } from '../hooks/useChat'
import { useScrollToQuestion } from '../hooks/useScrollToQuestion'
import type { Document } from '../types'
import { AnswerCard } from './AnswerCard'
import { Composer } from './Composer'
import { Welcome } from './Welcome'

interface Props {
  chat: ReturnType<typeof useChat>
  documentsById: Map<string, Document>
  onOpenDocument: (id: string) => void
}

export function ChatPanel({ chat, documentsById, onOpenDocument }: Props) {
  const { messages, isPending, error, isEmpty, send, retry, startNewChat } = chat
  const { ref: questionRef, questionId } = useScrollToQuestion<HTMLParagraphElement>(messages, isPending)

  return (
    <main className="chat">
      <header className="chat-header">
        <h1>DocDacity</h1>
        <button className="button" onClick={startNewChat} disabled={isEmpty}>
          New chat
        </button>
      </header>
      <div className="thread">
        <div className="thread-inner" aria-live="polite">
          {isEmpty && <Welcome onPick={send} />}
          {messages.map((message) =>
            message.role === 'user' ? (
              <p key={message.id} ref={message.id === questionId ? questionRef : undefined} className="question">
                {message.text}
              </p>
            ) : (
              <AnswerCard
                key={message.id}
                answer={message.answer}
                documentsById={documentsById}
                onOpenDocument={onOpenDocument}
              />
            ),
          )}
          {isPending && (
            <p className="pending">
              <span className="pending-sheets" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              Checking the documents…
            </p>
          )}
          {error && (
            <div className="error" role="alert">
              <p>{error}</p>
              <button className="button" onClick={retry}>
                Try again
              </button>
            </div>
          )}
        </div>
      </div>
      <Composer onSend={send} isPending={isPending} />
    </main>
  )
}
