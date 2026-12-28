export type DocumentType = 'invoice' | 'contract' | 'claim'

export interface Document {
  id: string
  title: string
  type: DocumentType
  amount: number | null
  content: string
}

export interface Answer {
  response: string
  intent: string | null
  sources: string[]
  tools_used: string[]
  summary: string | null
}

export type Message =
  | { id: number; role: 'user'; text: string }
  | { id: number; role: 'assistant'; answer: Answer }
