import { useEffect, useState } from 'react'
import { createExpense, deleteExpense as removeExpense, getExpenses, updateExpense } from './api/expenses.js'
import ExpenseForm from './components/ExpenseForm.jsx'
import ExpenseList from './components/ExpenseList.jsx'
import SummaryCards from './components/SummaryCards.jsx'
import './App.css'

function App() {
  const [expenses, setExpenses] = useState([])
  const [editingExpense, setEditingExpense] = useState(null)
  const [loadStatus, setLoadStatus] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const [formError, setFormError] = useState('')
  const [actionError, setActionError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoadStatus('loading')
    setLoadError('')

    getExpenses(controller.signal)
      .then((data) => {
        setExpenses(data)
        setLoadStatus('ready')
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        setLoadError(error.message)
        setLoadStatus('error')
      })

    return () => controller.abort()
  }, [reloadToken])

  async function saveExpense(values) {
    setFormError('')
    setActionError('')
    setIsSaving(true)

    try {
      if (editingExpense) {
        const updatedExpense = await updateExpense(editingExpense._id, values)
        setExpenses((current) => current.map((expense) =>
          expense._id === updatedExpense._id ? updatedExpense : expense,
        ))
        setEditingExpense(null)
      } else {
        const createdExpense = await createExpense(values)
        setExpenses((current) => [createdExpense, ...current])
      }
    } catch (error) {
      setFormError(error.message)
      throw error
    } finally {
      setIsSaving(false)
    }
  }

  async function deleteExpense(expenseId) {
    setActionError('')
    setDeletingId(expenseId)

    try {
      await removeExpense(expenseId)
      setExpenses((current) => current.filter((expense) => expense._id !== expenseId))
      if (editingExpense?._id === expenseId) setEditingExpense(null)
    } catch (error) {
      setActionError(error.message)
    } finally {
      setDeletingId('')
    }
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="SpendWise home">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>spendwise</span>
        </a>
        <span className="topbar-note"><span className="status-dot" /> Your money, in focus</span>
      </header>

      <main className="dashboard">
        <section className="page-heading">
          <div>
            <p className="eyebrow">PERSONAL FINANCE</p>
            <h1>{greeting}, let’s take a look.</h1>
            <p className="page-subtitle">A little clarity goes a long way. Here’s your spending at a glance.</p>
          </div>
          <div className="date-chip">
            <span className="calendar-icon" aria-hidden="true">▦</span>
            {new Intl.DateTimeFormat('en-IN', { dateStyle: 'long' }).format(new Date())}
          </div>
        </section>

        <SummaryCards expenses={expenses} />

        <div className="dashboard-grid">
          <section className="panel expense-panel" aria-labelledby="expenses-heading" aria-busy={loadStatus === 'loading'}>
            <div className="panel-heading">
              <div>
                <p className="section-kicker">YOUR ACTIVITY</p>
                <h2 id="expenses-heading">Recent expenses</h2>
              </div>
              <span className="count-pill">{expenses.length} {expenses.length === 1 ? 'entry' : 'entries'}</span>
            </div>
            <ExpenseList
              expenses={expenses}
              status={loadStatus}
              error={loadError}
              onRetry={() => setReloadToken((current) => current + 1)}
              onEdit={(expense) => {
                setFormError('')
                setEditingExpense(expense)
              }}
              onDelete={deleteExpense}
              deletingId={deletingId}
            />
          </section>

          <aside className="panel form-panel" aria-labelledby="form-heading">
            <div className="panel-heading form-panel-heading">
              <div>
                <p className="section-kicker">QUICK ENTRY</p>
                <h2 id="form-heading">{editingExpense ? 'Edit expense' : 'Add an expense'}</h2>
              </div>
              <span className="form-mark" aria-hidden="true">＋</span>
            </div>
            <ExpenseForm
              editingExpense={editingExpense}
              onSave={saveExpense}
              onCancel={() => {
                setFormError('')
                setEditingExpense(null)
              }}
              isSaving={isSaving}
              error={formError}
            />
          </aside>
        </div>
        {actionError && <p className="action-error" role="alert">{actionError}</p>}
      </main>

      <footer className="page-footer">
        <span>SpendWise</span>
        <span>Spend thoughtfully. Live freely.</span>
      </footer>
    </div>
  )
}

export default App
