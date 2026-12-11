const expensesPath = '/api/expenses'
import { request } from './request.js'

export function getExpenses(signal) {
  return request(expensesPath, { signal })
}

export function createExpense(values) {
  return request(expensesPath, {
    method: 'POST',
    body: JSON.stringify(values),
  })
}

export function updateExpense(expenseId, values) {
  return request(`${expensesPath}/${encodeURIComponent(expenseId)}`, {
    method: 'PUT',
    body: JSON.stringify(values),
  })
}

export function deleteExpense(expenseId) {
  return request(`${expensesPath}/${encodeURIComponent(expenseId)}`, {
    method: 'DELETE',
  })
}
