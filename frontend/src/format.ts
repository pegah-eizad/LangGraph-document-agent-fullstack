export const formatAmount = (amount: number | null) =>
  amount === null
    ? 'No total listed'
    : amount.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      })

const INTENTS: Record<string, string> = {
  qa: 'Question',
  summarization: 'Summary',
  calculation: 'Calculation',
}

export const formatIntent = (intent: string | null) => (intent && INTENTS[intent]) || 'General'

const TOOLS: Record<string, string> = {
  calculator: 'calculator',
  document_search: 'document search',
  document_reader: 'document reader',
  document_statistics: 'document statistics',
}

export const formatTools = (tools: string[]) => [...new Set(tools)].map((tool) => TOOLS[tool] ?? tool).join(', ')
