import { useCallback, useEffect, useMemo, useState } from 'react'
import { getCurrentUser, loginUser, logoutUser, registerUser } from './api/auth.js'
import { createExpense, deleteExpense as removeExpense, getExpenses, updateExpense } from './api/expenses.js'
import AuthScreen from './components/AuthScreen.jsx'
import ExpenseFilters from './components/ExpenseFilters.jsx'
import ExpenseForm from './components/ExpenseForm.jsx'
import MonthlyExpenseTable from './components/MonthlyExpenseTable.jsx'
import SummaryCards from './components/SummaryCards.jsx'
import CategoryBreakdown from './components/CategoryBreakdown.jsx'
import { formatCurrency } from './utils/formatters.js'
import './App.css'

function getCurrentMonth() {
  const today = new Date()
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
}

function App() {
  const [user, setUser] = useState(null)
  const [authStatus, setAuthStatus] = useState('checking')
  const [authError, setAuthError] = useState('')
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [expenses, setExpenses] = useState([])
  const [editingExpense, setEditingExpense] = useState(null)
  const [loadStatus, setLoadStatus] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const [formError, setFormError] = useState('')
  const [actionError, setActionError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const [filters, setFilters] = useState({ search: '', category: '', startDate: '', endDate: '' })
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth)

  const handleExpiredSession = useCallback((error) => {
    if (error.status !== 401) return

    setUser(null)
    setExpenses([])
    setEditingExpense(null)
    setAuthError(error.message)
    setAuthStatus('guest')
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    getCurrentUser(controller.signal)
      .then(({ user: currentUser }) => {
        setUser(currentUser)
        setAuthStatus('authenticated')
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        setUser(null)
        setAuthError(error.status === 401 ? '' : error.message)
        setAuthStatus('guest')
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!user) return undefined

    const controller = new AbortController()

    getExpenses(controller.signal)
      .then((data) => {
        setExpenses(data)
        setLoadStatus('ready')
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        handleExpiredSession(error)
        setLoadError(error.message)
        setLoadStatus('error')
      })

    return () => controller.abort()
  }, [handleExpiredSession, reloadToken, user?.id])

  async function handleAuth(mode, credentials) {
    setAuthError('')
    const result = mode === 'register'
      ? await registerUser(credentials)
      : await loginUser(credentials)
    setUser(result.user)
    setAuthStatus('authenticated')
    setLoadStatus('loading')
    setLoadError('')
    setExpenses([])
  }

  async function handleLogout() {
    setActionError('')
    setIsSigningOut(true)
    try {
      await logoutUser()
      setUser(null)
      setAuthStatus('guest')
      setExpenses([])
      setEditingExpense(null)
    } catch (error) {
      setActionError(error.message)
    } finally {
      setIsSigningOut(false)
    }
  }

  function reloadExpenses() {
    setLoadError('')
    setLoadStatus('loading')
    setReloadToken((current) => current + 1)
  }

  const filteredExpenses = useMemo(() => {
    const searchTerm = filters.search.trim().toLocaleLowerCase()
    return expenses.filter((expense) => {
      const expenseDate = String(expense.date).slice(0, 10)
      const matchesSearch = !searchTerm
        || `${expense.description} ${expense.notes || ''}`.toLocaleLowerCase().includes(searchTerm)
      const matchesCategory = !filters.category || expense.category === filters.category
      const matchesStart = !filters.startDate || expenseDate >= filters.startDate
      const matchesEnd = !filters.endDate || expenseDate <= filters.endDate
      return matchesSearch && matchesCategory && matchesStart && matchesEnd
    })
  }, [expenses, filters])

  const hasFilters = Object.values(filters).some(Boolean)
  const invalidDateRange = filters.startDate && filters.endDate && filters.startDate > filters.endDate
  const monthlyExpenses = useMemo(
    () => filteredExpenses.filter((expense) => String(expense.date).slice(0, 7) === selectedMonth),
    [filteredExpenses, selectedMonth],
  )
  const selectedMonthExpenses = useMemo(
    () => expenses.filter((expense) => String(expense.date).slice(0, 7) === selectedMonth),
    [expenses, selectedMonth],
  )
  const selectedMonthLabel = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(Number)
    return new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' })
      .format(new Date(year, month - 1, 1))
  }, [selectedMonth])
  const monthlyTotal = monthlyExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0)

  async function saveExpense(values) {
    setFormError('')
    setActionError('')
    setIsSaving(true)

    try {
      if (editingExpense) {
        const updatedExpense = await updateExpense(editingExpense._id, values)
        setSelectedMonth(String(updatedExpense.date).slice(0, 7))
        setExpenses((current) => current.map((expense) =>
          expense._id === updatedExpense._id ? updatedExpense : expense,
        ))
        setEditingExpense(null)
      } else {
        const createdExpense = await createExpense(values)
        setSelectedMonth(String(createdExpense.date).slice(0, 7))
        setExpenses((current) => [createdExpense, ...current])
      }
    } catch (error) {
      handleExpiredSession(error)
      setFormError(error.message)
      throw error
    } finally {
      setIsSaving(false)
    }
  }

  async function deleteExpense(expenseId) {
    const expense = expenses.find((item) => item._id === expenseId)
    if (expense && !window.confirm(`Delete “${expense.description}”? This cannot be undone.`)) return

    setActionError('')
    setDeletingId(expenseId)

    try {
      await removeExpense(expenseId)
      setExpenses((current) => current.filter((expense) => expense._id !== expenseId))
      if (editingExpense?._id === expenseId) setEditingExpense(null)
    } catch (error) {
      handleExpiredSession(error)
      setActionError(error.message)
    } finally {
      setDeletingId('')
    }
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  if (authStatus === 'checking') {
    return (
      <main className="auth-page">
        <span className="brand auth-brand">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>spendwise</span>
        </span>
        <div className="auth-loading" role="status">Checking your secure session…</div>
      </main>
    )
  }

  if (!user) {
    return <AuthScreen onSubmit={handleAuth} initialError={authError} />
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="SpendWise home">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>spendwise</span>
        </a>
        <span className="topbar-note"><span className="status-dot" /> Your money, in focus</span>
        <div className="account-actions">
          <span className="account-email">{user.email}</span>
          <button className="button button-secondary sign-out-button" type="button" onClick={handleLogout} disabled={isSigningOut}>
            {isSigningOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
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

        <SummaryCards expenses={expenses} selectedMonth={selectedMonth} />
        <CategoryBreakdown expenses={selectedMonthExpenses} />

        <div className="dashboard-grid">
          <section className="panel expense-panel" aria-labelledby="expenses-heading" aria-busy={loadStatus === 'loading'}>
            <div className="panel-heading expense-panel-heading">
              <div>
                <p className="section-kicker">MONTH AT A GLANCE</p>
                <h2 id="expenses-heading">Expenses by day</h2>
              </div>
              <div className="expense-month-tools">
                <label className="month-picker" htmlFor="expense-month">
                  <span>Month</span>
                  <input
                    id="expense-month"
                    type="month"
                    value={selectedMonth}
                    onChange={(event) => {
                      if (event.target.value) setSelectedMonth(event.target.value)
                    }}
                  />
                </label>
                <div className="month-total" aria-live="polite">
                  <span>{hasFilters ? 'Visible total' : 'Month total'}</span>
                  <strong>{formatCurrency(monthlyTotal)}</strong>
                  <small>{monthlyExpenses.length} {monthlyExpenses.length === 1 ? 'expense' : 'expenses'}</small>
                </div>
              </div>
            </div>
            <ExpenseFilters
              filters={filters}
              onChange={setFilters}
              onClear={() => setFilters({ search: '', category: '', startDate: '', endDate: '' })}
              hasFilters={hasFilters}
            />
            {invalidDateRange && <p className="filter-error" role="alert">The start date must be before the end date.</p>}
            <MonthlyExpenseTable
              expenses={monthlyExpenses}
              monthLabel={selectedMonthLabel}
              status={loadStatus}
              error={loadError}
              onRetry={reloadExpenses}
              onEdit={(expense) => {
                setFormError('')
                setEditingExpense(expense)
              }}
              onDelete={deleteExpense}
              deletingId={deletingId}
              hasFilters={hasFilters}
              onClearFilters={() => setFilters({ search: '', category: '', startDate: '', endDate: '' })}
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
              key={editingExpense?._id ?? 'new-expense'}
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
