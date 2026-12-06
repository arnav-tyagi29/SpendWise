import { formatCurrency, formatExpenseDate } from '../utils/formatters.js'

function ExpenseList({ expenses, onEdit, onDelete, status = 'ready', error = '', onRetry, deletingId = '', hasFilters = false, onClearFilters }) {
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
      <div className="empty-state">
        <span className="empty-icon" aria-hidden="true">↗</span>
        <h3>{hasFilters ? 'No matching expenses' : 'No expenses yet'}</h3>
        <p>{hasFilters ? 'Try changing your search or filters.' : 'Add your first expense to start seeing where your money goes.'}</p>
        {hasFilters && <button className="button button-secondary" type="button" onClick={onClearFilters}>Clear filters</button>}
      </div>
    )
  }

  return (
    <ul className="expense-list">
      {expenses.map((expense) => (
        <li className="expense-item" key={expense._id}>
          <span className="category-mark" aria-hidden="true">{expense.category.slice(0, 1)}</span>
          <div className="expense-description">
            <strong>{expense.description}</strong>
            <span>{expense.category}<span className="detail-separator">·</span>{formatExpenseDate(expense.date)}</span>
          </div>
          <strong className="expense-amount">{formatCurrency(expense.amount)}</strong>
          <div className="expense-actions">
            <button type="button" onClick={() => onEdit(expense)} aria-label={`Edit ${expense.description}`}>
              Edit
            </button>
            <button type="button" onClick={() => onDelete(expense._id)} aria-label={`Delete ${expense.description}`} disabled={deletingId === expense._id}>
              {deletingId === expense._id ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default ExpenseList
