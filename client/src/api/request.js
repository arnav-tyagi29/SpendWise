export async function request(path, options = {}) {
  let response

  try {
    response = await fetch(path, {
      ...options,
      credentials: 'same-origin',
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
    const error = new Error(result?.message || `Request failed with status ${response.status}.`)
    error.status = response.status
    throw error
  }

  return result
}
