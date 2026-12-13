export const expenseCategories = [
  'Milk',
  'Paneer',
  'Bisleri',
  'Rickshaw',
  'Groceries',
  'Stationery',
  'Medical',
  'Cosmetics',
  'Monthly',
  'Eatout',
  'Others',
]

export function getExpenseCategoryLabel(category) {
  return expenseCategories.includes(category) ? category : 'Others'
}
