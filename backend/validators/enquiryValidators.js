const { body, query } = require('express-validator');
const { PRIORITIES, STATUSES } = require('../utils/constants');

exports.createEnquiryRules = [
  body('name').isString().withMessage('Please enter your name').bail().trim().notEmpty().withMessage('Please enter your name').isLength({ max: 100 }).withMessage('Name must be 100 characters or fewer'),
  body('business').isString().withMessage('Please enter your business name').bail().trim().notEmpty().withMessage('Please enter your business name').isLength({ max: 150 }).withMessage('Business name must be 150 characters or fewer'),
  body('priority').isString().withMessage('Please choose what you would like to work on').bail().trim().isIn(PRIORITIES).withMessage('Please choose a valid option'),
  body('challenge').optional({ nullable: true }).isString().withMessage('Challenge must be text').bail().trim().isLength({ max: 2000 }).withMessage('Challenge must be 2000 characters or fewer'),
];

exports.updateEnquiryRules = [
  body('status').optional().isString().bail().trim().isIn(STATUSES).withMessage('Invalid status'),
  body('adminNotes').optional().isString().withMessage('Notes must be text').bail().trim().isLength({ max: 5000 }).withMessage('Notes must be 5000 characters or fewer'),
];

const dateRule = (f) => query(f).optional({ values: 'falsy' }).isString().bail().matches(/^\d{4}-\d{2}-\d{2}$/).withMessage(`${f} must be a YYYY-MM-DD date`);

exports.listEnquiryRules = [
  query('page').optional({ values: 'falsy' }).isInt({ min: 1, max: 100000 }).withMessage('Invalid page'),
  query('limit').optional({ values: 'falsy' }).isIn(['10', '25', '50']).withMessage('limit must be 10, 25 or 50'),
  query('status').optional({ values: 'falsy' }).isString().bail().isIn(STATUSES).withMessage('Invalid status filter'),
  query('priority').optional({ values: 'falsy' }).isString().bail().isIn(PRIORITIES).withMessage('Invalid priority filter'),
  query('search').optional({ values: 'falsy' }).isString().bail().isLength({ max: 100 }).withMessage('Search is too long'),
  query('sort').optional({ values: 'falsy' }).isIn(['newest', 'oldest', 'name', 'business']).withMessage('Invalid sort'),
  dateRule('from'),
  dateRule('to'),
];

exports.listLoginRules = [
  query('page').optional({ values: 'falsy' }).isInt({ min: 1, max: 100000 }).withMessage('Invalid page'),
  query('limit').optional({ values: 'falsy' }).isIn(['10', '25', '50']).withMessage('limit must be 10, 25 or 50'),
  query('status').optional({ values: 'falsy' }).isIn(['Success', 'Failed']).withMessage('Invalid status filter'),
];
