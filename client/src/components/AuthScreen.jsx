import { useState } from 'react'

function AuthScreen({ onSubmit, initialError = '' }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(initialError)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isRegistering = mode === 'register'

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      await onSubmit(mode, { email, password })
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode)
    setError('')
    setPassword('')
  }

  return (
    <main className="auth-page">
      <a className="brand auth-brand" href="/" aria-label="SpendWise home">
        <span className="brand-mark" aria-hidden="true">S</span>
        <span>spendwise</span>
      </a>
      <section className="auth-card" aria-labelledby="auth-heading">
        <p className="eyebrow">YOUR PERSONAL FINANCE SPACE</p>
        <h1 id="auth-heading">{isRegistering ? 'Create your account' : 'Welcome back'}</h1>
        <p className="auth-subtitle">
          {isRegistering
            ? 'Your spending stays private to your account.'
            : 'Sign in to see and manage your expenses.'}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="auth-email">Email address</label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <label className="field-label" htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            autoComplete={isRegistering ? 'new-password' : 'current-password'}
            minLength={10}
            maxLength={128}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {isRegistering && <p className="auth-hint">Use at least 10 characters.</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Please wait…' : isRegistering ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="auth-switch">
          {isRegistering ? 'Already have an account?' : 'New to SpendWise?'}{' '}
          <button type="button" onClick={() => changeMode(isRegistering ? 'login' : 'register')}>
            {isRegistering ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </section>
      <p className="auth-security-note">Signed in sessions are private to this browser.</p>
    </main>
  )
}

export default AuthScreen
