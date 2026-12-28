import { ChatPanel } from './components/ChatPanel'
import { DocumentList } from './components/DocumentList'
import { DocumentViewer } from './components/DocumentViewer'
import { useChat } from './hooks/useChat'
import { useDocuments } from './hooks/useDocuments'

export function App() {
  const chat = useChat()
  const documents = useDocuments()

  return (
    <div className="app">
      <DocumentList documents={documents} />
      <ChatPanel chat={chat} documentsById={documents.documentsById} onOpenDocument={documents.open} />
      {documents.selected && <DocumentViewer document={documents.selected} onClose={documents.close} />}
    </div>
  )
}
