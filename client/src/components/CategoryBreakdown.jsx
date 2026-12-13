import { formatCurrency } from '../utils/formatters.js'
import { getExpenseCategoryLabel } from '../constants/expenses.js'

function CategoryBreakdown({ expenses }) {
  const totals = expenses.reduce((result, expense) => {
    const category = getExpenseCategoryLabel(expense.category)
    result[category] = (result[category] || 0) + Number(expense.amount)
    return result
  }, {})
  const categories = Object.entries(totals)
    .sort((first, second) => second[1] - first[1])
    .slice(0, 4)
  const highestAmount = categories[0]?.[1] || 1

  return (
    <section className="category-breakdown" aria-labelledby="category-breakdown-heading">
      <div className="breakdown-heading">
        <div>
          <p className="section-kicker">SPENDING PATTERNS</p>
          <h2 id="category-breakdown-heading">By category</h2>
        </div>
        <span className="breakdown-note">Top categories</span>
      </div>
      {categories.length === 0 ? (
        <p className="breakdown-empty">Your category totals will appear here as you add expenses.</p>
      ) : (
        <div className="breakdown-grid">
          {categories.map(([category, amount]) => (
            <div className="breakdown-item" key={category}>
              <div className="breakdown-item-heading">
                <span>{category}</span>
                <strong>{formatCurrency(amount)}</strong>
              </div>
              <div className="breakdown-track" aria-label={`${category}: ${Math.round((amount / highestAmount) * 100)} percent of top category`}>
                <span style={{ width: `${Math.max(5, (amount / highestAmount) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default CategoryBreakdown
