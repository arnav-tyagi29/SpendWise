import { formatCurrency } from '../utils/formatters.js'

function formatDay(dateValue) {
  const [year, month, day] = String(dateValue).slice(0, 10).split('-').map(Number)
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, day))
}

function groupExpensesByDay(expenses) {
  const sortedExpenses = [...expenses].sort((first, second) => {
    const byDate = String(second.date).slice(0, 10).localeCompare(String(first.date).slice(0, 10))
    if (byDate !== 0) return byDate
    return String(second.createdAt || '').localeCompare(String(first.createdAt || ''))
  })

  const groups = new Map()
  for (const expense of sortedExpenses) {
    const day = String(expense.date).slice(0, 10)
    if (!groups.has(day)) groups.set(day, [])
    groups.get(day).push(expense)
  }

  return Array.from(groups, ([date, dayExpenses]) => ({
    date,
    label: formatDay(date),
    expenses: dayExpenses,
    total: dayExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0),
  }))
}

function MonthlyExpenseTable({
  expenses,
  monthLabel,
  status = 'ready',
  error = '',
  onRetry,
  onEdit,
  onDelete,
  deletingId = '',
  hasFilters = false,
  onClearFilters,
}) {
  if (status === 'loading') {
    return (
      <div className="list-message" role="status">
        <span className="loading-spinner" aria-hidden="true" />
        Loading your expenses…
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="list-message list-error" role="alert">
        <p>{error}</p>
        <button className="button button-secondary" type="button" onClick={onRetry}>Try again</button>
      </div>
    )
  }

  if (expenses.length === 0) {
    return (
      <div className="empty-state monthly-empty-state">
        <span className="empty-icon" aria-hidden="true">↗</span>
        <h3>{hasFilters ? 'No matching expenses' : `No expenses in ${monthLabel}`}</h3>
        <p>{hasFilters
          ? 'Try changing your search or filters.'
          : 'Choose another month or add an expense for this one.'}</p>
        {hasFilters && <button className="button button-secondary" type="button" onClick={onClearFilters}>Clear filters</button>}
      </div>
    )
  }

  const dayGroups = groupExpensesByDay(expenses)

  return (
    <div className="monthly-table-scroll" role="region" aria-label={`${monthLabel} expenses by day`} tabIndex={0}>
      <table className="monthly-expense-table">
        <caption className="visually-hidden">Expenses grouped by day for {monthLabel}</caption>
        <thead>
          <tr>
            <th scope="col">Expense</th>
            <th scope="col">Category</th>
            <th scope="col">Notes</th>
            <th className="table-amount-heading" scope="col">Amount</th>
            <th className="table-actions-heading" scope="col">Actions</th>
          </tr>
        </thead>
        {dayGroups.map((group) => (
          <tbody key={group.date}>
            <tr className="expense-day-row">
              <th colSpan="5" scope="rowgroup">
                <div className="expense-day-heading">
                  <span className="expense-day-label">
                    <strong>{group.label}</strong>
                    <small>{group.expenses.length} {group.expenses.length === 1 ? 'expense' : 'expenses'}</small>
                  </span>
                  <span className="expense-day-total">
                    <small>{hasFilters ? 'Visible total' : 'Day total'}</small>
                    <strong>{formatCurrency(group.total)}</strong>
                  </span>
                </div>
              </th>
            </tr>
            {group.expenses.map((expense) => (
              <tr className="monthly-expense-row" key={expense._id}>
                <th className="table-description" scope="row">{expense.description}</th>
                <td><span className="expense-category-pill">{expense.category}</span></td>
                <td className="table-notes">{expense.notes || '—'}</td>
                <td className="table-amount">{formatCurrency(expense.amount)}</td>
                <td>
                  <div className="table-actions">
                    <button type="button" onClick={() => onEdit(expense)} aria-label={`Edit ${expense.description}`}>
                      Edit
                    </button>
                    <button type="button" onClick={() => onDelete(expense._id)} aria-label={`Delete ${expense.description}`} disabled={deletingId === expense._id}>
                      {deletingId === expense._id ? 'Deleting…' : 'Delete'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  )
}

export default MonthlyExpenseTable
