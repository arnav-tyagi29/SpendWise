const mongoose = require('mongoose')

async function connectDatabase() {
  const uri = process.env.MONGODB_URI

  if (!uri) {
    throw new Error('MONGODB_URI is missing. Add it to server/.env.')
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
  console.log(`MongoDB connected to database "${mongoose.connection.name}"`)
}

module.exports = connectDatabase
