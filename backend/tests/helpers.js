const mongoose = require('mongoose');
const request = require('supertest');
const connectDB = require('../config/db');

const PASSWORD = 'Str0ngPassw0rd!';

async function connect() {
  const uri = process.env.MONGO_URI_TEST;
  if (!uri) throw new Error('Set MONGO_URI_TEST to a dedicated test database before running tests.');
  const dbName = new URL(uri).pathname.replace('/', '');
  if (!/test/i.test(dbName)) throw new Error(`Refusing to run: database "${dbName}" does not look like a test database.`);
  await connectDB(uri);
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
}

async function clear() {
  await Promise.all(Object.values(mongoose.models).map((m) => m.deleteMany({})));
}

async function disconnect() {
  await mongoose.connection.close();
}

async function createAdmin(overrides = {}) {
  const Admin = require('../models/Admin');
  return Admin.create({ name: 'Test Admin', email: 'admin@example.com', password: PASSWORD, ...overrides });
}

/** Logs in and returns a supertest agent holding the session cookie plus the CSRF token. */
async function loginAgent(app, email = 'admin@example.com', password = PASSWORD) {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/login').send({ email, password });
  return { agent, csrf: res.body.data && res.body.data.csrfToken, res };
}

const validEnquiry = (o = {}) => ({
  name: 'Ravi Sharma',
  business: 'Sharma Textiles',
  priority: 'Prepare for growth',
  challenge: 'We need clearer roles.',
  ...o,
});

module.exports = { connect, clear, disconnect, createAdmin, loginAgent, validEnquiry, PASSWORD };
