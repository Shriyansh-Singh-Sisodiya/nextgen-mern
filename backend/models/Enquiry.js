const mongoose = require('mongoose');
const { PRIORITIES, STATUSES } = require('../utils/constants');

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    business: { type: String, required: true, trim: true, maxlength: 150 },
    priority: { type: String, required: true, enum: PRIORITIES },
    challenge: { type: String, trim: true, maxlength: 2000, default: '' },
    status: { type: String, enum: STATUSES, default: 'New' },
    adminNotes: { type: String, trim: true, maxlength: 5000, default: '' },
    source: { type: String, trim: true, default: 'Website' },
  },
  { timestamps: true }
);

enquirySchema.index({ status: 1, createdAt: -1 });
enquirySchema.index({ createdAt: -1 });

module.exports = mongoose.model('Enquiry', enquirySchema);
