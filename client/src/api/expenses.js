const expensesPath = '/api/expenses'

async function request(path, options = {}) {
  let response

  try {
    response = await fetch(path, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Could not reach SpendWise. Check that the API server is running.', { cause: error })
  }

  const result = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(result?.message || `Request failed with status ${response.status}.`)
  }

  return result
}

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
