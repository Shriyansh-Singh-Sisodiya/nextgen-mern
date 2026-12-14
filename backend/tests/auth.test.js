const request = require('supertest');
const h = require('./helpers');

let app, LoginLog, Admin;
beforeAll(async () => {
  await h.connect();
  app = require('../app');
  LoginLog = require('../models/LoginLog');
  Admin = require('../models/Admin');
});
beforeEach(h.clear);
afterAll(h.disconnect);

describe('auth', () => {
  test('health endpoint works', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('login succeeds, sets httpOnly cookie, hides password and logs success', async () => {
    await h.createAdmin();
    const res = await request(app).post('/api/auth/login').send({ email: 'ADMIN@example.com', password: h.PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.data.admin.password).toBeUndefined();
    expect(res.body.data.csrfToken).toBeTruthy();
    const cookie = res.headers['set-cookie'].join(';');
    expect(cookie).toMatch(/nextgen_token=/);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(await LoginLog.countDocuments({ loginStatus: 'Success' })).toBe(1);
    expect((await Admin.findOne({ email: 'admin@example.com' })).lastLogin).toBeTruthy();
  });

  test('password is stored as a bcrypt hash', async () => {
    await h.createAdmin();
    const a = await Admin.findOne({ email: 'admin@example.com' }).select('+password');
    expect(a.password).not.toBe(h.PASSWORD);
    expect(a.password).toMatch(/^\$2[aby]\$/);
  });

  test('wrong password and unknown e-mail give the same generic error and a Failed log', async () => {
    await h.createAdmin();
    const bad = await request(app).post('/api/auth/login').send({ email: 'admin@example.com', password: 'WrongPassw0rd' });
    const unknown = await request(app).post('/api/auth/login').send({ email: 'nobody@example.com', password: 'WrongPassw0rd' });
    expect(bad.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(bad.body.message).toBe(unknown.body.message);
    expect(await LoginLog.countDocuments({ loginStatus: 'Failed' })).toBe(2);
    const logs = await LoginLog.find().lean();
    expect(JSON.stringify(logs)).not.toMatch(/WrongPassw0rd/);
  });

  test('inactive admins cannot log in', async () => {
    await h.createAdmin({ isActive: false });
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@example.com', password: h.PASSWORD });
    expect(res.status).toBe(401);
  });

  test('rejects non-string credentials (NoSQL injection attempt)', async () => {
    await h.createAdmin();
    const res = await request(app).post('/api/auth/login').send({ email: { $gt: '' }, password: { $gt: '' } });
    expect(res.status).toBe(422);
  });

  test('/me requires a session and works with one', async () => {
    await h.createAdmin();
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    const { agent } = await h.loginAgent(app);
    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.data.admin.email).toBe('admin@example.com');
  });

  test('state-changing requests need the CSRF token', async () => {
    await h.createAdmin();
    const { agent, csrf } = await h.loginAgent(app);
    expect((await agent.patch('/api/auth/profile').send({ name: 'New Name' })).status).toBe(403);
    const ok = await agent.patch('/api/auth/profile').set('X-CSRF-Token', csrf).send({ name: 'New Name' });
    expect(ok.status).toBe(200);
    expect(ok.body.data.admin.name).toBe('New Name');
  });

  test('logout invalidates the session server-side', async () => {
    await h.createAdmin();
    const { agent, csrf, res } = await h.loginAgent(app);
    const stolen = res.headers['set-cookie'][0].split(';')[0];
    expect((await agent.post('/api/auth/logout').set('X-CSRF-Token', csrf)).status).toBe(200);
    const replay = await request(app).get('/api/auth/me').set('Cookie', stolen);
    expect(replay.status).toBe(401);
  });

  test('change password validates, rotates sessions and applies new password', async () => {
    await h.createAdmin();
    const { agent, csrf, res } = await h.loginAgent(app);
    const oldCookie = res.headers['set-cookie'][0].split(';')[0];
    const body = { currentPassword: h.PASSWORD, newPassword: 'N3wStrongPassw0rd', confirmPassword: 'N3wStrongPassw0rd' };

    expect((await agent.patch('/api/auth/change-password').set('X-CSRF-Token', csrf).send({ ...body, currentPassword: 'Wrong12345678' })).status).toBe(400);
    expect((await agent.patch('/api/auth/change-password').set('X-CSRF-Token', csrf).send({ ...body, newPassword: 'weak', confirmPassword: 'weak' })).status).toBe(422);
    expect((await agent.patch('/api/auth/change-password').set('X-CSRF-Token', csrf).send({ ...body, confirmPassword: 'Different12345' })).status).toBe(422);

    const done = await agent.patch('/api/auth/change-password').set('X-CSRF-Token', csrf).send(body);
    expect(done.status).toBe(200);
    expect((await agent.get('/api/auth/me')).status).toBe(200); // current browser stays signed in
    expect((await request(app).get('/api/auth/me').set('Cookie', oldCookie)).status).toBe(401); // old sessions die
    expect((await request(app).post('/api/auth/login').send({ email: 'admin@example.com', password: h.PASSWORD })).status).toBe(401);
    expect((await request(app).post('/api/auth/login').send({ email: 'admin@example.com', password: body.newPassword })).status).toBe(200);
  });

  test('login activity is admin-only and lists attempts', async () => {
    await h.createAdmin();
    expect((await request(app).get('/api/admin/login-activity')).status).toBe(401);
    const { agent } = await h.loginAgent(app);
    const res = await agent.get('/api/admin/login-activity?status=Success');
    expect(res.status).toBe(200);
    expect(res.body.data.items).toHaveLength(1);
    expect(res.body.data.items[0].loginStatus).toBe('Success');
  });
});
