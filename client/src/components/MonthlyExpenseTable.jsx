import { useEffect, useState } from 'react'
import { expenseCategories, getExpenseCategoryLabel } from '../constants/expenses.js'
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
    const category = getExpenseCategoryLabel(expense.category)
    if (row?.expensesByCategory[category]) {
      row.expensesByCategory[category].push(expense)
    }
  }

  return rows
}

function InlineExpenseEditor({ expense, date, category, onSave, onCancel, onComplete }) {
  const [values, setValues] = useState(() => ({
    description: expense?.description ?? '',
    amount: expense?.amount ?? '',
    category: expense ? getExpenseCategoryLabel(expense.category) : category,
    date: expense?.date ? String(expense.date).slice(0, 10) : date,
    notes: expense?.notes ?? '',
  }))
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const description = values.description.trim()
    const amount = Number(values.amount)

    if (!description) return setError('Add a description.')
    if (!Number.isFinite(amount) || amount <= 0) return setError('Enter an amount above zero.')
    if (!expenseCategories.includes(values.category)) return setError('Choose a category.')
    if (!values.date) return setError('Choose a date.')

    setIsSaving(true)
    setError('')
    try {
      await onSave({
        description,
        amount,
        category: values.category,
        date: values.date,
        notes: values.notes.trim(),
      }, expense?._id ?? null, true)
      onComplete()
    } catch (saveError) {
      setError(saveError.message || 'Could not save this expense. Try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className="matrix-editor" onSubmit={handleSubmit} noValidate>
      <label className="visually-hidden" htmlFor={`matrix-description-${expense?._id ?? date + category}`}>Description</label>
      <input
        id={`matrix-description-${expense?._id ?? date + category}`}
        name="description"
        type="text"
        maxLength="120"
        placeholder="Description"
        value={values.description}
        onChange={updateField}
        autoComplete="off"
        autoFocus
        required
      />
      <label className="visually-hidden" htmlFor={`matrix-amount-${expense?._id ?? date + category}`}>Amount</label>
      <input
        id={`matrix-amount-${expense?._id ?? date + category}`}
        name="amount"
        type="number"
        min="0.01"
        step="0.01"
        placeholder="Amount ₹"
        value={values.amount}
        onChange={updateField}
        required
      />
      <label className="visually-hidden" htmlFor={`matrix-date-${expense?._id ?? date + category}`}>Date</label>
      <input
        id={`matrix-date-${expense?._id ?? date + category}`}
        name="date"
        type="date"
        value={values.date}
        onChange={updateField}
        required
      />
      <label className="visually-hidden" htmlFor={`matrix-category-${expense?._id ?? date + category}`}>Category</label>
      <select
        id={`matrix-category-${expense?._id ?? date + category}`}
        name="category"
        value={values.category}
        onChange={updateField}
        required
      >
        {expenseCategories.map((item) => <option value={item} key={item}>{item}</option>)}
      </select>
      <label className="visually-hidden" htmlFor={`matrix-notes-${expense?._id ?? date + category}`}>Notes</label>
      <textarea
        id={`matrix-notes-${expense?._id ?? date + category}`}
        name="notes"
        rows="2"
        maxLength="500"
        placeholder="Notes (optional)"
        value={values.notes}
        onChange={updateField}
      />
      {error && <p className="matrix-editor-error" role="alert">{error}</p>}
      <div className="matrix-editor-actions">
        <button type="button" onClick={onCancel} disabled={isSaving}>Cancel</button>
        <button type="submit" disabled={isSaving}>{isSaving ? 'Saving…' : expense ? 'Save' : 'Add'}</button>
      </div>
    </form>
  )
}

function MonthlyExpenseTable({
  expenses,
  selectedMonth,
  monthLabel,
  status = 'ready',
  error = '',
  onRetry,
  onSave,
  onDelete,
  deletingId = '',
  hasFilters = false,
  filters = {},
}) {
  const [activeEditor, setActiveEditor] = useState(null)

  useEffect(() => {
    setActiveEditor(null)
  }, [selectedMonth, filters])

  useEffect(() => {
    if (activeEditor?.type === 'edit' && !expenses.some((expense) => expense._id === activeEditor.expenseId)) {
      setActiveEditor(null)
    }
  }, [activeEditor, expenses])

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
      .filter((expense) => getExpenseCategoryLabel(expense.category) === category)
      .reduce((total, expense) => total + Number(expense.amount), 0),
  ]))

  function canAddExpense(date, category) {
    if (filters.search?.trim()) return false
    if (filters.category && filters.category !== category) return false
    if (filters.startDate && date < filters.startDate) return false
    if (filters.endDate && date > filters.endDate) return false
    return true
  }

  function startCreate(date, category) {
    setActiveEditor({ type: 'create', date, category })
  }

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
                  const activeCreate = activeEditor?.type === 'create'
                    && activeEditor.date === row.date
                    && activeEditor.category === category
                  const canAdd = canAddExpense(row.date, category)
                  const anotherEditorIsOpen = activeEditor && !activeCreate

                  return (
                    <td className="matrix-category-cell" key={category}>
                      {cellExpenses.length > 0 && (
                        <div className="matrix-cell-expenses">
                          {cellExpenses.map((expense) => {
                            const isEditing = activeEditor?.type === 'edit' && activeEditor.expenseId === expense._id
                            return isEditing ? (
                              <InlineExpenseEditor
                                key={expense._id}
                                expense={expense}
                                onSave={onSave}
                                onCancel={() => setActiveEditor(null)}
                                onComplete={() => setActiveEditor(null)}
                              />
                            ) : (
                              <article className="matrix-expense" key={expense._id}>
                                <div className="matrix-expense-main">
                                  <span className="matrix-expense-description">{expense.description}</span>
                                  <strong className="matrix-expense-amount">{formatCurrency(expense.amount)}</strong>
                                </div>
                                {expense.notes && <span className="matrix-expense-notes">{expense.notes}</span>}
                                <div className="matrix-expense-actions">
                                  <button
                                    type="button"
                                    onClick={() => setActiveEditor({ type: 'edit', expenseId: expense._id })}
                                    aria-label={`Edit ${expense.description}`}
                                    disabled={Boolean(activeEditor)}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onDelete(expense._id)}
                                    aria-label={`Delete ${expense.description}`}
                                    disabled={deletingId === expense._id || Boolean(activeEditor)}
                                  >
                                    {deletingId === expense._id ? 'Deleting…' : 'Delete'}
                                  </button>
                                </div>
                              </article>
                            )
                          })}
                        </div>
                      )}
                      {activeCreate ? (
                        <InlineExpenseEditor
                          key={`create-${row.date}-${category}`}
                          date={row.date}
                          category={category}
                          onSave={onSave}
                          onCancel={() => setActiveEditor(null)}
                          onComplete={() => setActiveEditor(null)}
                        />
                      ) : (
                        canAdd && (
                          <button
                            className="matrix-add-expense"
                            type="button"
                            onClick={() => startCreate(row.date, category)}
                            disabled={Boolean(anotherEditorIsOpen)}
                            aria-label={`Add ${category} expense on ${monthLabel} ${row.day}`}
                            title={`Add ${category} expense on ${row.date}`}
                          >
                            {cellExpenses.length > 0 ? '+ Add' : '+'}
                          </button>
                        )
                      )}
                      {cellExpenses.length === 0 && !activeCreate && !canAdd && (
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
