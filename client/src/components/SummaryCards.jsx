import { formatCurrency } from '../utils/formatters.js'

function SummaryCards({ expenses }) {
  const totalSpent = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0)
  const today = new Date()
  const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  const monthlySpent = expenses
    .filter((expense) => String(expense.date).slice(0, 7) === currentMonth)
    .reduce((sum, expense) => sum + Number(expense.amount), 0)

  const cards = [
    { label: 'Total spending', value: formatCurrency(totalSpent), note: 'Across all recorded expenses', tone: 'green' },
    { label: 'This month', value: formatCurrency(monthlySpent), note: 'Spent so far this month', tone: 'sand' },
    { label: 'Transactions', value: String(expenses.length), note: 'Expenses recorded', tone: 'blue' },
  ]

  return (
    <section className="summary-grid" aria-label="Spending summary">
      {cards.map((card) => (
        <article className={`summary-card summary-${card.tone}`} key={card.label}>
          <p>{card.label}</p>
          <strong>{card.value}</strong>
          <span>{card.note}</span>
        </article>
      ))}
    </section>
  )
}

export default SummaryCards
