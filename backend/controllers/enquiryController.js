const Enquiry = require('../models/Enquiry');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { ok } = require('../utils/response');
const { escapeRegex, asString } = require('../utils/sanitize');
const { startOfDay, endOfDay } = require('../utils/dates');
const { toCsv } = require('../utils/csv');

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  name: { name: 1, createdAt: -1 },
  business: { business: 1, createdAt: -1 },
};
const COLLATION = { locale: 'en', strength: 2 };
const EXPORT_LIMIT = 10000;

function buildFilter(q) {
  const filter = {};
  const status = asString(q.status);
  const priority = asString(q.priority);
  const search = asString(q.search);
  const from = asString(q.from);
  const to = asString(q.to);
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { business: rx }, { priority: rx }];
  }
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = startOfDay(from);
    if (to) filter.createdAt.$lte = endOfDay(to);
  }
  return filter;
}

function buildQuery(q) {
  const sortKey = SORTS[asString(q.sort)] ? asString(q.sort) : 'newest';
  const find = Enquiry.find(buildFilter(q)).sort(SORTS[sortKey]);
  if (sortKey === 'name' || sortKey === 'business') find.collation(COLLATION);
  return find;
}

exports.createEnquiry = asyncHandler(async (req, res) => {
  const { name, business, priority, challenge } = req.body; // explicit whitelist
  const enquiry = await Enquiry.create({ name, business, priority, challenge: challenge || '', source: 'Website' });
  return ok(res, { id: enquiry.id, createdAt: enquiry.createdAt }, 'Enquiry saved successfully', 201);
});

exports.getEnquiries = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = [10, 25, 50].includes(parseInt(req.query.limit, 10)) ? parseInt(req.query.limit, 10) : 10;
  const [items, total] = await Promise.all([
    buildQuery(req.query).skip((page - 1) * limit).limit(limit).lean(),
    Enquiry.countDocuments(buildFilter(req.query)),
  ]);
  return ok(res, { items, pagination: { page, limit, total, totalPages: Math.max(Math.ceil(total / limit), 1) } });
});

exports.exportEnquiries = asyncHandler(async (req, res) => {
  const rows = await buildQuery(req.query).limit(EXPORT_LIMIT).lean();
  const headers = ['No.', 'Name', 'Business', 'Priority', 'Challenge', 'Status', 'Admin notes', 'Source', 'Submitted', 'Last updated'];
  const csv = toCsv(headers, rows.map((r, i) => [i + 1, r.name, r.business, r.priority, r.challenge, r.status, r.adminNotes, r.source, r.createdAt, r.updatedAt]));
  res.set({
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': `attachment; filename="nextgen-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
    'Cache-Control': 'no-store',
  });
  return res.status(200).send(csv);
});

exports.getEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id).lean();
  if (!enquiry) throw new ApiError(404, 'Enquiry not found');
  return ok(res, { enquiry });
});

exports.updateEnquiry = asyncHandler(async (req, res) => {
  const update = {};
  if (req.body.status !== undefined) update.status = req.body.status;
  if (req.body.adminNotes !== undefined) update.adminNotes = req.body.adminNotes;
  if (!Object.keys(update).length) throw new ApiError(400, 'Provide a status or admin notes to update');
  const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, { $set: update }, { returnDocument: 'after', runValidators: true }).lean();
  if (!enquiry) throw new ApiError(404, 'Enquiry not found');
  return ok(res, { enquiry }, 'Enquiry updated');
});

exports.deleteEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
  if (!enquiry) throw new ApiError(404, 'Enquiry not found');
  return ok(res, null, 'Enquiry deleted');
});
