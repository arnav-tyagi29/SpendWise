require('dotenv').config()

const path = require('node:path')
const { timingSafeEqual } = require('node:crypto')
const express = require('express')
const mongoose = require('mongoose')
const connectDatabase = require('./config/database')
const expenseRoutes = require('./routes/expenseRoutes')

function credentialsMatch(header, expectedUsername, expectedPassword) {
  const [scheme, token] = String(header || '').split(' ', 2)
  if (scheme?.toLowerCase() !== 'basic' || !token) return false

  const decoded = Buffer.from(token, 'base64').toString('utf8')
  const separator = decoded.indexOf(':')
  if (separator < 0) return false

  const username = decoded.slice(0, separator)
  const password = decoded.slice(separator + 1)
  const usernameBytes = Buffer.from(username)
  const expectedUsernameBytes = Buffer.from(expectedUsername)
  const passwordBytes = Buffer.from(password)
  const expectedPasswordBytes = Buffer.from(expectedPassword)
  const usernameMatches = usernameBytes.length === expectedUsernameBytes.length
    && timingSafeEqual(usernameBytes, expectedUsernameBytes)
  const passwordMatches = passwordBytes.length === expectedPasswordBytes.length
    && timingSafeEqual(passwordBytes, expectedPasswordBytes)

  return usernameMatches && passwordMatches
}

function createApp({ requireAuthentication = process.env.NODE_ENV === 'production' } = {}) {
  const username = process.env.APP_USERNAME
  const password = process.env.APP_PASSWORD

  if (requireAuthentication && (!username || !password)) {
    throw new Error('Production requires APP_USERNAME and APP_PASSWORD to protect expense data.')
  }

  const app = express()

  app.use(express.json())

  app.get('/api/health', (_req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1

    res.status(databaseConnected ? 200 : 503).json({
      status: databaseConnected ? 'ok' : 'database unavailable',
      database: databaseConnected ? 'connected' : 'disconnected',
    })
  })

  if (requireAuthentication) {
    app.use((req, res, next) => {
      if (credentialsMatch(req.get('authorization'), username, password)) return next()

      res.set('WWW-Authenticate', 'Basic realm="SpendWise", charset="UTF-8"')
      res.status(401).type('text/plain').send('Sign in to use SpendWise.')
    })
  }

  app.use('/api/expenses', expenseRoutes)
  app.use('/api', (_req, res) => {
    res.status(404).json({ message: 'API route not found.' })
  })

  if (process.env.NODE_ENV === 'production') {
    const clientBuildPath = path.resolve(__dirname, '../client/dist')
    app.use(express.static(clientBuildPath))
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(clientBuildPath, 'index.html'))
    })
  }

  app.use((_req, res) => {
    res.status(404).json({ message: 'Route not found.' })
  })

  app.use((error, _req, res, _next) => {
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ message: 'Request body must contain valid JSON.' })
    }

    if (error.name === 'ValidationError' || error.name === 'CastError') {
      const details = Object.fromEntries(
        Object.entries(error.errors || {}).map(([field, issue]) => [field, issue.message]),
      )

      return res.status(400).json({
        message: 'Expense data is invalid.',
        errors: details,
      })
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        message: 'MongoDB is unavailable. Check MONGODB_URI and make sure MongoDB is running.',
      })
    }

    console.error('Unexpected API error:', error)
    res.status(500).json({ message: 'An unexpected server error occurred.' })
  })

  return app
}

if (require.main === module) {
  const app = createApp()
  const port = Number(process.env.PORT) || 5000

  app.listen(port, () => {
    console.log(`SpendWise API listening on http://localhost:${port}`)
  })

  connectDatabase().catch((error) => {
    console.error(`MongoDB connection failed: ${error.message}`)
    console.error('Check MONGODB_URI and make sure the MongoDB server is running.')
  })
}

module.exports = { createApp }
