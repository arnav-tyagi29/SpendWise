import { formatCurrency, formatExpenseDate } from '../utils/formatters.js'

function ExpenseList({ expenses, onEdit, onDelete }) {
  if (expenses.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon" aria-hidden="true">↗</span>
        <h3>No expenses yet</h3>
        <p>Add your first expense to start seeing where your money goes.</p>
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
            <button type="button" onClick={() => onDelete(expense._id)} aria-label={`Delete ${expense.description}`}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default ExpenseList
