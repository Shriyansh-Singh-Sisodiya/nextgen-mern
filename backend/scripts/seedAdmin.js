require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');
const { isStrongPassword, PASSWORD_RULE_MESSAGE } = require('../utils/password');

async function main() {
  const name = (process.env.ADMIN_NAME || '').trim();
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';

  const problems = [];
  if (!name) problems.push('ADMIN_NAME is required');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problems.push('ADMIN_EMAIL must be a valid e-mail address');
  if (!isStrongPassword(password)) problems.push('ADMIN_PASSWORD: ' + PASSWORD_RULE_MESSAGE);
  if (problems.length) throw new Error('Invalid admin settings:\n - ' + problems.join('\n - '));

  await connectDB();
  await Admin.init();

  if (await Admin.findOne({ email })) {
    console.log(`An admin with e-mail ${email} already exists. Nothing was changed (passwords are never overwritten).`);
    return;
  }
  await Admin.create({ name, email, password }); // hashed with bcrypt by the model
  console.log(`Admin account created for ${email}. Remove ADMIN_PASSWORD from your .env now and change the password after first login.`);
}

main()
  .catch((err) => { console.error(err.message); process.exitCode = 1; })
  .finally(() => mongoose.connection.close());
