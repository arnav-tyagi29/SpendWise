import { useEffect, useState } from 'react'

export const expenseCategories = [
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Health',
  'Entertainment',
  'Education',
  'Other',
]

function getToday() {
  const date = new Date()
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

function getFormValues(expense) {
  return {
    description: expense?.description ?? '',
    amount: expense?.amount ?? '',
    category: expense?.category ?? '',
    date: expense?.date ? String(expense.date).slice(0, 10) : getToday(),
    notes: expense?.notes ?? '',
  }
}

function ExpenseForm({ editingExpense, onSave, onCancel, isSaving = false, error = '' }) {
  const [values, setValues] = useState(() => getFormValues(editingExpense))
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    setValues(getFormValues(editingExpense))
    setValidationError('')
  }, [editingExpense])

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setValidationError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const description = values.description.trim()
    const amount = Number(values.amount)

    if (!description) {
      setValidationError('Add a short description for this expense.')
      return
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setValidationError('Enter an amount greater than zero.')
      return
    }
    if (!expenseCategories.includes(values.category)) {
      setValidationError('Choose a category for this expense.')
      return
    }
    if (!values.date) {
      setValidationError('Choose the date of this expense.')
      return
    }

    try {
      await onSave({
        description,
        amount,
        category: values.category,
        date: values.date,
        notes: values.notes.trim(),
      })
      if (!editingExpense) setValues(getFormValues(null))
      setValidationError('')
    } catch {
      // The parent displays API errors and keeps the entered values for another try.
    }
  }

  return (
    <form className="expense-form" onSubmit={handleSubmit} noValidate>
      <label className="field-label" htmlFor="expense-description">Description</label>
      <input
        id="expense-description"
        name="description"
        type="text"
        maxLength="120"
        placeholder="e.g. Coffee with a friend"
        value={values.description}
        onChange={updateField}
        autoComplete="off"
        required
      />

      <div className="form-row">
        <div className="field-group">
          <label className="field-label" htmlFor="expense-amount">Amount</label>
          <div className="amount-input-wrap">
            <span aria-hidden="true">₹</span>
            <input
              id="expense-amount"
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={values.amount}
              onChange={updateField}
              required
            />
          </div>
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="expense-date">Date</label>
          <input
            id="expense-date"
            name="date"
            type="date"
            value={values.date}
            onChange={updateField}
            required
          />
        </div>
      </div>

      <label className="field-label" htmlFor="expense-category">Category</label>
      <select
        id="expense-category"
        name="category"
        value={values.category}
        onChange={updateField}
        required
      >
        <option value="" disabled>Select a category</option>
        {expenseCategories.map((category) => (
          <option key={category} value={category}>{category}</option>
        ))}
      </select>

      <label className="field-label" htmlFor="expense-notes">Notes <span>Optional</span></label>
      <textarea
        id="expense-notes"
        name="notes"
        rows="2"
        maxLength="500"
        placeholder="Add a detail to remember"
        value={values.notes}
        onChange={updateField}
      />

      {(validationError || error) && (
        <p className="form-error" role="alert">{validationError || error}</p>
      )}

      <div className="form-actions">
        {editingExpense && (
          <button className="button button-secondary" type="button" onClick={onCancel} disabled={isSaving}>
            Cancel
          </button>
        )}
        <button className="button button-primary" type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : editingExpense ? 'Save changes' : 'Add expense'}
        </button>
      </div>
    </form>
  )
}

export default ExpenseForm
