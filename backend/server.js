require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');

function assertEnv() {
  const problems = [];
  if (!process.env.MONGO_URI) problems.push('MONGO_URI is required');
  const secret = process.env.JWT_SECRET || '';
  if (!secret || secret.startsWith('replace_with')) problems.push('JWT_SECRET must be set to a strong random value');
  if (process.env.NODE_ENV === 'production' && secret.length < 32) problems.push('JWT_SECRET must be at least 32 characters in production');
  if (problems.length) {
    console.error('Configuration error:\n - ' + problems.join('\n - '));
    process.exit(1);
  }
}

async function start() {
  assertEnv();
  await connectDB();
  // Models are loaded after dotenv so LOGIN_LOG_RETENTION_DAYS is respected; create indexes now.
  const app = require('./app');
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  const port = process.env.PORT || 5000;
  const server = app.listen(port, () => console.log(`NextGen API listening on port ${port} (${process.env.NODE_ENV || 'development'})`));

  const shutdown = () => server.close(() => mongoose.connection.close(false).then(() => process.exit(0)));
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
