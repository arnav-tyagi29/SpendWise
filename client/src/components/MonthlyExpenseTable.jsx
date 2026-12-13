import { expenseCategories } from '../constants/expenses.js'
import { formatCurrency } from '../utils/formatters.js'

function buildMonthRows(expenses, selectedMonth) {
  const [year, month] = selectedMonth.split('-').map(Number)
  const daysInMonth = new Date(year, month, 0).getDate()
  const rows = Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1
    const date = `${selectedMonth}-${String(day).padStart(2, '0')}`
    const localDate = new Date(year, month - 1, day)

    return {
      date,
      day,
      weekday: new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(localDate),
      expensesByCategory: Object.fromEntries(expenseCategories.map((category) => [category, []])),
    }
  })

  for (const expense of expenses) {
    const expenseDate = String(expense.date).slice(0, 10)
    const day = Number(expenseDate.slice(8, 10))
    const row = rows[day - 1]
    if (row?.expensesByCategory[expense.category]) {
      row.expensesByCategory[expense.category].push(expense)
    }
  }

  return rows
}

function MonthlyExpenseTable({
  expenses,
  selectedMonth,
  monthLabel,
  status = 'ready',
  error = '',
  onRetry,
  onEdit,
  onDelete,
  deletingId = '',
  hasFilters = false,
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

  const rows = buildMonthRows(expenses, selectedMonth)
  const categoryTotals = Object.fromEntries(expenseCategories.map((category) => [
    category,
    expenses
      .filter((expense) => expense.category === category)
      .reduce((total, expense) => total + Number(expense.amount), 0),
  ]))

  return (
    <>
      {expenses.length === 0 && (
        <p className="matrix-empty-message" role="status">
          {hasFilters ? 'No expenses match these filters for this month.' : `No expenses recorded in ${monthLabel} yet.`}
        </p>
      )}
      <div className="monthly-table-scroll" role="region" aria-label={`${monthLabel} expenses by date and category`} tabIndex={0}>
        <table className="monthly-expense-table">
          <caption className="visually-hidden">
            Daily expenses by category for {monthLabel}. Each row is a date and each category is a column.
          </caption>
          <colgroup>
            <col className="matrix-date-column" />
            {expenseCategories.map((category) => <col className="matrix-category-column" key={category} />)}
          </colgroup>
          <thead>
            <tr>
              <th className="matrix-date-heading" scope="col">Date</th>
              {expenseCategories.map((category) => (
                <th className="matrix-category-heading" scope="col" key={category}>{category}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.date}>
                <th className="matrix-date-cell" scope="row">
                  <time dateTime={row.date}>
                    <strong>{row.day}</strong>
                    <span>{row.weekday}</span>
                  </time>
                </th>
                {expenseCategories.map((category) => {
                  const cellExpenses = row.expensesByCategory[category]
                  return (
                    <td className="matrix-category-cell" key={category}>
                      {cellExpenses.length > 0 ? (
                        <div className="matrix-cell-expenses">
                          {cellExpenses.map((expense) => (
                            <article className="matrix-expense" key={expense._id}>
                              <div className="matrix-expense-main">
                                <span className="matrix-expense-description">{expense.description}</span>
                                <strong className="matrix-expense-amount">{formatCurrency(expense.amount)}</strong>
                              </div>
                              {expense.notes && <span className="matrix-expense-notes">{expense.notes}</span>}
                              <div className="matrix-expense-actions">
                                <button type="button" onClick={() => onEdit(expense)} aria-label={`Edit ${expense.description}`}>
                                  Edit
                                </button>
                                <button type="button" onClick={() => onDelete(expense._id)} aria-label={`Delete ${expense.description}`} disabled={deletingId === expense._id}>
                                  {deletingId === expense._id ? 'Deleting…' : 'Delete'}
                                </button>
                              </div>
                            </article>
                          ))}
                        </div>
                      ) : (
                        <span className="matrix-empty-cell" aria-label={`No ${category} expense`}>—</span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th className="matrix-total-heading" scope="row">{hasFilters ? 'Visible total' : 'Month total'}</th>
              {expenseCategories.map((category) => (
                <td className="matrix-total-cell" key={category}>{formatCurrency(categoryTotals[category])}</td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </>
  )
}

export default MonthlyExpenseTable
