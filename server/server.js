require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')
const connectDatabase = require('./config/database')
const expenseRoutes = require('./routes/expenseRoutes')

const app = express()
const port = Number(process.env.PORT) || 5000

app.use(express.json())

app.get('/api/health', (_req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1

  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? 'ok' : 'database unavailable',
    database: databaseConnected ? 'connected' : 'disconnected',
  })
})

app.use('/api/expenses', expenseRoutes)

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

app.listen(port, () => {
  console.log(`SpendWise API listening on http://localhost:${port}`)
})

connectDatabase().catch((error) => {
  console.error(`MongoDB connection failed: ${error.message}`)
  console.error('Check server/.env and make sure the MongoDB server is running.')
})
