const request = require('supertest');
const h = require('./helpers');

let app, Enquiry;
beforeAll(async () => {
  await h.connect();
  app = require('../app');
  Enquiry = require('../models/Enquiry');
});
beforeEach(h.clear);
afterAll(h.disconnect);

describe('public enquiry submission', () => {
  test('saves a valid enquiry and trims input', async () => {
    const res = await request(app).post('/api/enquiries').send(h.validEnquiry({ name: '  Ravi Sharma  ' }));
    expect(res.status).toBe(201);
    const saved = await Enquiry.findById(res.body.data.id);
    expect(saved.name).toBe('Ravi Sharma');
    expect(saved.status).toBe('New');
    expect(saved.source).toBe('Website');
  });

  test.each([
    ['missing name', { name: '' }],
    ['whitespace business', { business: '   ' }],
    ['invalid priority', { priority: 'Something else' }],
    ['name too long', { name: 'a'.repeat(101) }],
    ['business too long', { business: 'a'.repeat(151) }],
    ['challenge too long', { challenge: 'a'.repeat(2001) }],
    ['operator object in name', { name: { $ne: null } }],
  ])('rejects %s', async (_label, patch) => {
    const res = await request(app).post('/api/enquiries').send(h.validEnquiry(patch));
    expect(res.status).toBe(422);
    expect(await Enquiry.countDocuments()).toBe(0);
  });

  test('ignores fields that are not allowed (mass assignment)', async () => {
    const res = await request(app).post('/api/enquiries').send(h.validEnquiry({ status: 'Converted', adminNotes: 'x' }));
    expect(res.status).toBe(201);
    const saved = await Enquiry.findById(res.body.data.id);
    expect(saved.status).toBe('New');
    expect(saved.adminNotes).toBe('');
  });
});

describe('protected enquiry management', () => {
  test('rejects unauthenticated access', async () => {
    const e = await Enquiry.create(h.validEnquiry());
    expect((await request(app).get('/api/enquiries')).status).toBe(401);
    expect((await request(app).get(`/api/enquiries/${e.id}`)).status).toBe(401);
    expect((await request(app).delete(`/api/enquiries/${e.id}`)).status).toBe(401);
    expect((await request(app).get('/api/dashboard/stats')).status).toBe(401);
    expect(await Enquiry.countDocuments()).toBe(1);
  });

  test('lists with search, filters, sorting and pagination', async () => {
    await h.createAdmin();
    await Enquiry.create([
      h.validEnquiry({ name: 'Anita', business: 'Alpha Foods' }),
      h.validEnquiry({ name: 'Bharat', business: 'Beta Steel', status: 'Contacted' }),
      h.validEnquiry({ name: 'Chitra', business: 'Gamma Tech', priority: 'Plan succession or exit' }),
    ]);
    const { agent } = await h.loginAgent(app);

    let res = await agent.get('/api/enquiries?limit=10');
    expect(res.body.data.pagination.total).toBe(3);
    res = await agent.get('/api/enquiries?search=beta');
    expect(res.body.data.items.map((i) => i.name)).toEqual(['Bharat']);
    res = await agent.get('/api/enquiries?status=Contacted');
    expect(res.body.data.pagination.total).toBe(1);
    res = await agent.get('/api/enquiries?priority=' + encodeURIComponent('Plan succession or exit'));
    expect(res.body.data.items[0].name).toBe('Chitra');
    res = await agent.get('/api/enquiries?sort=name&limit=10');
    expect(res.body.data.items.map((i) => i.name)).toEqual(['Anita', 'Bharat', 'Chitra']);
    res = await agent.get('/api/enquiries?search=.*'); // regex characters are escaped, not executed
    expect(res.body.data.pagination.total).toBe(0);
    expect((await agent.get('/api/enquiries?status[$ne]=New')).status).toBe(422);
    expect((await agent.get('/api/enquiries?limit=7')).status).toBe(422);

    await Promise.all(Array.from({ length: 12 }, (_, i) => Enquiry.create(h.validEnquiry({ name: `Bulk ${i}` }))));
    res = await agent.get('/api/enquiries?limit=10&page=2');
    expect(res.body.data.items).toHaveLength(5);
    expect(res.body.data.pagination.totalPages).toBe(2);
  });

  test('updates status and notes, validates input, handles bad ids and deletes', async () => {
    await h.createAdmin();
    const e = await Enquiry.create(h.validEnquiry());
    const { agent, csrf } = await h.loginAgent(app);

    expect((await agent.patch(`/api/enquiries/${e.id}`).send({ status: 'Closed' })).status).toBe(403); // no CSRF
    let res = await agent.patch(`/api/enquiries/${e.id}`).set('X-CSRF-Token', csrf).send({ status: 'In Progress', adminNotes: 'Called client' });
    expect(res.status).toBe(200);
    const saved = await Enquiry.findById(e.id);
    expect(saved.status).toBe('In Progress');
    expect(saved.adminNotes).toBe('Called client');

    expect((await agent.patch(`/api/enquiries/${e.id}`).set('X-CSRF-Token', csrf).send({ status: 'Bogus' })).status).toBe(422);
    await agent.patch(`/api/enquiries/${e.id}`).set('X-CSRF-Token', csrf).send({ name: 'Hacked' });
    expect((await Enquiry.findById(e.id)).name).toBe('Ravi Sharma');
    expect((await agent.get('/api/enquiries/not-an-id')).status).toBe(400);
    expect((await agent.get('/api/enquiries/507f1f77bcf86cd799439011')).status).toBe(404);

    expect((await agent.delete(`/api/enquiries/${e.id}`).set('X-CSRF-Token', csrf)).status).toBe(200);
    expect(await Enquiry.countDocuments()).toBe(0);
  });

  test('dashboard stats, trends and recent reflect real data', async () => {
    await h.createAdmin();
    await Enquiry.create([h.validEnquiry(), h.validEnquiry({ status: 'Converted' }), h.validEnquiry({ status: 'Closed' })]);
    const { agent } = await h.loginAgent(app);
    const stats = (await agent.get('/api/dashboard/stats')).body.data.stats;
    expect(stats).toMatchObject({ total: 3, new: 1, contacted: 0, inProgress: 0, converted: 1, closed: 1 });
    const trends = (await agent.get('/api/dashboard/trends')).body.data;
    expect(trends.trends).toHaveLength(7);
    expect(trends.total).toBe(3);
    expect((await agent.get('/api/dashboard/recent')).body.data.items).toHaveLength(3);
  });

  test('CSV export is filtered and neutralises spreadsheet formulas', async () => {
    await h.createAdmin();
    await Enquiry.create([
      h.validEnquiry({ name: '=HYPERLINK("http://evil")', business: 'Evil, "Corp"' }),
      h.validEnquiry({ name: 'Other', status: 'Closed' }),
    ]);
    const { agent } = await h.loginAgent(app);
    const res = await agent.get('/api/enquiries/export?status=New');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.text).toContain(`"'=HYPERLINK(""http://evil"")"`);
    expect(res.text).toContain('"Evil, ""Corp"""');
    expect(res.text).not.toContain('Other');
  });
});
