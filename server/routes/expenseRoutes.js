const express = require('express')
const mongoose = require('mongoose')
const Expense = require('../models/Expense')

const router = express.Router()
const editableFields = ['description', 'amount', 'category', 'date', 'notes']

function pickExpenseFields(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {}
  }

  return Object.fromEntries(
    editableFields
      .filter((field) => Object.prototype.hasOwnProperty.call(body, field))
      .map((field) => [field, body[field]]),
  )
}

router.use((_req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: 'MongoDB is unavailable. Check MONGODB_URI and make sure MongoDB is running.',
    })
  }

  next()
})

router.param('id', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ message: 'Expense ID must be a valid MongoDB ID.' })
  }

  next()
})

router.get('/', async (req, res) => {
  const expenses = await Expense.find({ userId: req.user._id }).sort({ date: -1, createdAt: -1 })
  res.json(expenses)
})

router.get('/:id', async (req, res) => {
  const expense = await Expense.findOne({ _id: req.params.id, userId: req.user._id })

  if (!expense) {
    return res.status(404).json({ message: 'Expense not found.' })
  }

  res.json(expense)
})

router.post('/', async (req, res) => {
  const expense = await Expense.create({
    ...pickExpenseFields(req.body),
    userId: req.user._id,
  })
  res.status(201).json(expense)
})

router.put('/:id', async (req, res) => {
  const updates = pickExpenseFields(req.body)

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'Provide at least one expense field to update.' })
  }

  const expense = await Expense.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    updates,
    {
      returnDocument: 'after',
      runValidators: true,
    },
  )

  if (!expense) {
    return res.status(404).json({ message: 'Expense not found.' })
  }

  res.json(expense)
})

router.delete('/:id', async (req, res) => {
  const expense = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user._id })

  if (!expense) {
    return res.status(404).json({ message: 'Expense not found.' })
  }

  res.json({ message: 'Expense deleted successfully.' })
})

module.exports = router
