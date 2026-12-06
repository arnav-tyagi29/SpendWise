const assert = require('node:assert/strict')
const { after, before, test } = require('node:test')
const mongoose = require('mongoose')
const { createApp } = require('../server')

const databaseName = `spendwise_test_${process.pid}_${Date.now()}`
const testDatabaseUrl = new URL(process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017')
testDatabaseUrl.pathname = `/${databaseName}`

let server
let baseUrl

before(async () => {
  await mongoose.connect(testDatabaseUrl.toString(), { serverSelectionTimeoutMS: 5000 })
  server = createApp({ requireAuthentication: false }).listen(0, '127.0.0.1')
  await new Promise((resolve, reject) => {
    server.once('listening', resolve)
    server.once('error', reject)
  })
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve))
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase()
    await mongoose.disconnect()
  }
})

async function sendJson(path, method, body) {
  return fetch(`${baseUrl}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
}

test('expense API supports CRUD, returns validation errors, and rejects invalid IDs', async () => {
  const createResponse = await sendJson('/api/expenses', 'POST', {
    description: 'Lunch',
    amount: 280,
    category: 'Food',
  })
  assert.equal(createResponse.status, 201)
  const created = await createResponse.json()
  assert.equal(created.description, 'Lunch')
  assert.equal(created.amount, 280)

  const listResponse = await fetch(`${baseUrl}/api/expenses`)
  assert.equal(listResponse.status, 200)
  assert.equal((await listResponse.json()).length, 1)

  const readResponse = await fetch(`${baseUrl}/api/expenses/${created._id}`)
  assert.equal(readResponse.status, 200)

  const updateResponse = await sendJson(`/api/expenses/${created._id}`, 'PUT', { amount: 320 })
  assert.equal(updateResponse.status, 200)
  assert.equal((await updateResponse.json()).amount, 320)

  const invalidResponse = await sendJson('/api/expenses', 'POST', {
    description: 'Invalid amount',
    amount: 0,
    category: 'Food',
  })
  assert.equal(invalidResponse.status, 400)
  assert.ok((await invalidResponse.json()).errors.amount)

  const invalidIdResponse = await fetch(`${baseUrl}/api/expenses/not-an-id`)
  assert.equal(invalidIdResponse.status, 400)

  const deleteResponse = await fetch(`${baseUrl}/api/expenses/${created._id}`, { method: 'DELETE' })
  assert.equal(deleteResponse.status, 200)

  const missingResponse = await fetch(`${baseUrl}/api/expenses/${created._id}`)
  assert.equal(missingResponse.status, 404)

  const previousUsername = process.env.APP_USERNAME
  const previousPassword = process.env.APP_PASSWORD
  process.env.APP_USERNAME = 'test-owner'
  process.env.APP_PASSWORD = 'test-password'
  const protectedServer = createApp({ requireAuthentication: true }).listen(0, '127.0.0.1')

  try {
    await new Promise((resolve, reject) => {
      protectedServer.once('listening', resolve)
      protectedServer.once('error', reject)
    })
    const protectedUrl = `http://127.0.0.1:${protectedServer.address().port}`
    const deniedResponse = await fetch(`${protectedUrl}/api/expenses`)
    assert.equal(deniedResponse.status, 401)
    assert.match(deniedResponse.headers.get('www-authenticate'), /^Basic/)

    const healthResponse = await fetch(`${protectedUrl}/api/health`)
    assert.equal(healthResponse.status, 200)

    const authorization = Buffer.from('test-owner:test-password').toString('base64')
    const authorizedResponse = await fetch(`${protectedUrl}/api/expenses`, {
      headers: { Authorization: `Basic ${authorization}` },
    })
    assert.equal(authorizedResponse.status, 200)
  } finally {
    await new Promise((resolve) => protectedServer.close(resolve))
    if (previousUsername === undefined) delete process.env.APP_USERNAME
    else process.env.APP_USERNAME = previousUsername
    if (previousPassword === undefined) delete process.env.APP_PASSWORD
    else process.env.APP_PASSWORD = previousPassword
  }
})
