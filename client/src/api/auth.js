import { request } from './request.js'

export function getCurrentUser(signal) {
  return request('/api/auth/me', { signal })
}

export function registerUser(credentials) {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

export function loginUser(credentials) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

export function logoutUser() {
  return request('/api/auth/logout', { method: 'POST' })
}
