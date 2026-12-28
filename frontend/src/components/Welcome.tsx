const EXAMPLES = [
  "What's the total amount in invoice INV-002?",
  'Summarize all contracts',
  'Calculate the sum of all invoice totals',
  'Find documents with amounts over $50,000',
]

interface Props {
  onPick: (text: string) => void
}

export function Welcome({ onPick }: Props) {
  return (
    <section className="welcome">
      <h2>Ask your invoices, contracts and claims a question</h2>
      <p>Get answers, summaries and totals, with the source documents attached.</p>
      <ul>
        {EXAMPLES.map((example) => (
          <li key={example}>
            <button onClick={() => onPick(example)}>{example}</button>
          </li>
        ))}
      </ul>
    </section>
  )
}
