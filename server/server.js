require('dotenv').config()

const path = require('node:path')
const express = require('express')
const mongoose = require('mongoose')
const connectDatabase = require('./config/database')
const authRoutes = require('./routes/authRoutes')
const { requireSession } = require('./auth/session')
const expenseRoutes = require('./routes/expenseRoutes')

function createApp() {
  const app = express()
  if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1)

  app.use(express.json())

  app.get('/api/health', (_req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1

    res.status(databaseConnected ? 200 : 503).json({
      status: databaseConnected ? 'ok' : 'database unavailable',
      database: databaseConnected ? 'connected' : 'disconnected',
    })
  })

  app.use('/api/auth', authRoutes)
  app.use('/api/expenses', requireSession, expenseRoutes)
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
        message: 'Request data is invalid.',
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
