import { useState } from 'react'
import ExpenseForm from './components/ExpenseForm.jsx'
import ExpenseList from './components/ExpenseList.jsx'
import SummaryCards from './components/SummaryCards.jsx'
import './App.css'

function App() {
  const [expenses, setExpenses] = useState([])
  const [editingExpense, setEditingExpense] = useState(null)

  function saveExpense(values) {
    if (editingExpense) {
      setExpenses((current) =>
        current.map((expense) =>
          expense._id === editingExpense._id ? { ...expense, ...values } : expense,
        ),
      )
      setEditingExpense(null)
      return
    }

    setExpenses((current) => [
      { ...values, _id: `${Date.now()}-${Math.random().toString(36).slice(2)}` },
      ...current,
    ])
  }

  function deleteExpense(expenseId) {
    setExpenses((current) => current.filter((expense) => expense._id !== expenseId))
    if (editingExpense?._id === expenseId) setEditingExpense(null)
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
          <section className="panel expense-panel" aria-labelledby="expenses-heading">
            <div className="panel-heading">
              <div>
                <p className="section-kicker">YOUR ACTIVITY</p>
                <h2 id="expenses-heading">Recent expenses</h2>
              </div>
              <span className="count-pill">{expenses.length} {expenses.length === 1 ? 'entry' : 'entries'}</span>
            </div>
            <ExpenseList
              expenses={expenses}
              onEdit={setEditingExpense}
              onDelete={deleteExpense}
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
              onCancel={() => setEditingExpense(null)}
            />
          </aside>
        </div>
      </main>

      <footer className="page-footer">
        <span>SpendWise</span>
        <span>Spend thoughtfully. Live freely.</span>
      </footer>
    </div>
  )
}

export default App
