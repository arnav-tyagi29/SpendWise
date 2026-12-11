const express = require('express')
const mongoose = require('mongoose')
const {
  clearSessionCookie,
  createSession,
  emailIsValid,
  getCookie,
  hashPassword,
  hashSessionToken,
  normalizeEmail,
  requireSession,
  serializeUser,
  Session,
  User,
  verifyPassword,
} = require('../auth/session')

const router = express.Router()
const attemptsByIp = new Map()
const attemptWindowMs = 15 * 60 * 1000
const maxAuthAttempts = 12

function limitAuthAttempts(req, res, next) {
  const now = Date.now()
  const ip = req.ip || req.socket.remoteAddress || 'unknown'
  const current = attemptsByIp.get(ip)
  const attempts = current && current.resetAt > now
    ? current
    : { count: 0, resetAt: now + attemptWindowMs }

  if (attempts.count >= maxAuthAttempts) {
    res.set('Retry-After', String(Math.ceil((attempts.resetAt - now) / 1000)))
    return res.status(429).json({ message: 'Too many sign-in attempts. Try again in a few minutes.' })
  }

  attempts.count += 1
  attemptsByIp.set(ip, attempts)
  if (attemptsByIp.size > 5000) {
    for (const [key, value] of attemptsByIp) {
      if (value.resetAt <= now) attemptsByIp.delete(key)
    }
  }
  next()
}

function validateCredentials(req, res) {
  const email = normalizeEmail(req.body?.email)
  const password = typeof req.body?.password === 'string' ? req.body.password : ''

  if (!emailIsValid(email)) {
    res.status(400).json({ message: 'Enter a valid email address.' })
    return null
  }
  if (password.length < 10 || password.length > 128) {
    res.status(400).json({ message: 'Password must be between 10 and 128 characters.' })
    return null
  }

  return { email, password }
}

router.get('/me', requireSession, (req, res) => {
  res.json({ user: serializeUser(req.user) })
})

router.post('/register', limitAuthAttempts, async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'MongoDB is unavailable. Try again after it connects.' })
  }

  const credentials = validateCredentials(req, res)
  if (!credentials) return

  try {
    const user = await User.create({
      email: credentials.email,
      passwordHash: await hashPassword(credentials.password),
    })
    await createSession(user, res)
    return res.status(201).json({ user: serializeUser(user) })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists. Sign in instead.' })
    }
    return next(error)
  }
})

router.post('/login', limitAuthAttempts, async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'MongoDB is unavailable. Try again after it connects.' })
  }

  const credentials = validateCredentials(req, res)
  if (!credentials) return

  try {
    const user = await User.findOne({ email: credentials.email }).select('+passwordHash')
    const valid = user && await verifyPassword(credentials.password, user.passwordHash)
    if (!valid) return res.status(401).json({ message: 'Email or password is incorrect.' })

    await createSession(user, res)
    return res.json({ user: serializeUser(user) })
  } catch (error) {
    return next(error)
  }
})

router.post('/logout', async (req, res, next) => {
  const token = getCookie(req, 'spendwise_session')
  clearSessionCookie(res)
  if (!token || mongoose.connection.readyState !== 1) return res.json({ message: 'Signed out.' })

  try {
    await Session.deleteOne({ tokenHash: hashSessionToken(token) })
    return res.json({ message: 'Signed out.' })
  } catch (error) {
    return next(error)
  }
})

module.exports = router
