const { createHash, randomBytes, scrypt, timingSafeEqual } = require('node:crypto')
const { promisify } = require('node:util')
const mongoose = require('mongoose')
const Session = require('../models/Session')
const User = require('../models/User')

const scryptAsync = promisify(scrypt)
const cookieName = 'spendwise_session'
const sessionLifetimeMs = 7 * 24 * 60 * 60 * 1000
const passwordKeyLength = 64

function normalizeEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : ''
}

function emailIsValid(email) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

async function hashPassword(password) {
  const salt = randomBytes(16)
  const derivedKey = await scryptAsync(password, salt, passwordKeyLength, {
    N: 16384,
    r: 8,
    p: 1,
  })

  return `${salt.toString('base64url')}.${derivedKey.toString('base64url')}`
}

async function verifyPassword(password, storedHash) {
  const [saltText, keyText] = String(storedHash || '').split('.')
  if (!saltText || !keyText) return false

  let salt
  let expectedKey
  try {
    salt = Buffer.from(saltText, 'base64url')
    expectedKey = Buffer.from(keyText, 'base64url')
  } catch {
    return false
  }

  if (salt.length !== 16 || expectedKey.length !== passwordKeyLength) return false

  const actualKey = await scryptAsync(password, salt, passwordKeyLength, {
    N: 16384,
    r: 8,
    p: 1,
  })

  return timingSafeEqual(expectedKey, actualKey)
}

function hashSessionToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

function getCookie(req, name) {
  const cookies = String(req.headers.cookie || '').split(';')
  const entry = cookies.find((cookie) => cookie.trim().startsWith(`${name}=`))
  if (!entry) return ''

  try {
    return decodeURIComponent(entry.trim().slice(name.length + 1))
  } catch {
    return ''
  }
}

function setSessionCookie(res, token) {
  const parts = [
    `${cookieName}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.floor(sessionLifetimeMs / 1000)}`,
  ]

  if (process.env.NODE_ENV === 'production') parts.push('Secure')
  res.setHeader('Set-Cookie', parts.join('; '))
}

function clearSessionCookie(res) {
  const parts = [`${cookieName}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0']
  if (process.env.NODE_ENV === 'production') parts.push('Secure')
  res.setHeader('Set-Cookie', parts.join('; '))
}

async function createSession(user, res) {
  const token = randomBytes(32).toString('base64url')
  await Session.create({
    userId: user._id,
    tokenHash: hashSessionToken(token),
    expiresAt: new Date(Date.now() + sessionLifetimeMs),
  })
  setSessionCookie(res, token)
}

function serializeUser(user) {
  return {
    id: String(user._id),
    email: user.email,
    createdAt: user.createdAt,
  }
}

async function requireSession(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: 'MongoDB is unavailable. Check MONGODB_URI and make sure MongoDB is running.',
    })
  }

  const token = getCookie(req, cookieName)
  if (!token) return res.status(401).json({ message: 'Sign in to continue.' })

  try {
    const session = await Session.findOne({
      tokenHash: hashSessionToken(token),
      expiresAt: { $gt: new Date() },
    }).populate('userId')

    if (!session?.userId) {
      clearSessionCookie(res)
      return res.status(401).json({ message: 'Your session has expired. Sign in again.' })
    }

    req.user = session.userId
    req.session = session
    return next()
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  clearSessionCookie,
  createSession,
  emailIsValid,
  getCookie,
  hashPassword,
  hashSessionToken,
  normalizeEmail,
  requireSession,
  serializeUser,
  sessionLifetimeMs,
  verifyPassword,
  Session,
  User,
}
