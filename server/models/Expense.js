const mongoose = require('mongoose')

const expenseCategories = [
  'Milk',
  'Paneer',
  'Bisleri',
  'Rickshaw',
  'Groceries',
  'Stationery',
  'Medical',
  'Cosmetics',
  'Monthly',
  'Eatout',
  'Others',
]

const expenseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required.'],
      trim: true,
      maxlength: [120, 'Description must be 120 characters or fewer.'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required.'],
      min: [0.01, 'Amount must be greater than zero.'],
      validate: {
        validator: Number.isFinite,
        message: 'Amount must be a finite number.',
      },
    },
    category: {
      type: String,
      required: [true, 'Category is required.'],
      enum: {
        values: expenseCategories,
        message: 'Choose a supported expense category.',
      },
    },
    date: {
      type: Date,
      required: [true, 'Date is required.'],
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes must be 500 characters or fewer.'],
      default: '',
    },
  },
  { timestamps: true },
)

module.exports = mongoose.model('Expense', expenseSchema)
