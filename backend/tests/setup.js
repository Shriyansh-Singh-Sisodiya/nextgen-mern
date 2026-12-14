process.env.NODE_ENV = 'test';
require('dotenv').config();
process.env.JWT_SECRET = process.env.JWT_SECRET && !process.env.JWT_SECRET.startsWith('replace_with')
  ? process.env.JWT_SECRET
  : 'test-only-secret-that-is-long-enough-1234567890';
process.env.JWT_EXPIRES_IN = '1h';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.MONGO_URI = process.env.MONGO_URI_TEST || '';
