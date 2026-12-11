import { formatCurrency } from '../utils/formatters.js'

function SummaryCards({ expenses, selectedMonth }) {
  const totalSpent = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0)
  const [year, month] = selectedMonth.split('-').map(Number)
  const selectedMonthLabel = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' })
    .format(new Date(year, month - 1, 1))
  const monthlySpent = expenses
    .filter((expense) => String(expense.date).slice(0, 7) === selectedMonth)
    .reduce((sum, expense) => sum + Number(expense.amount), 0)

  const cards = [
    { label: 'Total spending', value: formatCurrency(totalSpent), note: 'Across all recorded expenses', tone: 'green' },
    { label: 'Selected month', value: formatCurrency(monthlySpent), note: `Spent in ${selectedMonthLabel}`, tone: 'sand' },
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
