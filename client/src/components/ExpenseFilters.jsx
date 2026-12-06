import { expenseCategories } from '../constants/expenses.js'

function ExpenseFilters({ filters, onChange, onClear, hasFilters }) {
  function updateField(event) {
    const { name, value } = event.target
    onChange((current) => ({ ...current, [name]: value }))
  }

  return (
    <div className="filter-bar" aria-label="Filter expenses">
      <label className="filter-control search-filter">
        <span>Search</span>
        <input
          type="search"
          name="search"
          value={filters.search}
          onChange={updateField}
          placeholder="Description or note"
        />
      </label>
      <label className="filter-control category-filter">
        <span>Category</span>
        <select name="category" value={filters.category} onChange={updateField}>
          <option value="">All categories</option>
          {expenseCategories.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </label>
      <label className="filter-control date-filter">
        <span>From</span>
        <input type="date" name="startDate" value={filters.startDate} onChange={updateField} />
      </label>
      <label className="filter-control date-filter">
        <span>To</span>
        <input type="date" name="endDate" value={filters.endDate} onChange={updateField} />
      </label>
      {hasFilters && (
        <button className="clear-filters" type="button" onClick={onClear}>Clear</button>
      )}
    </div>
  )
}

export default ExpenseFilters
