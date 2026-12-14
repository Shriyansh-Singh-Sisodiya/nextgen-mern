const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = result.array({ onlyFirstError: true }).map((e) => ({ field: e.path, message: e.msg }));
  return next(new ApiError(422, errors[0].message, errors));
};

const checkObjectId = (req, res, next) =>
  /^[a-f\d]{24}$/i.test(String(req.params.id)) ? next() : next(new ApiError(400, 'Invalid enquiry id'));

module.exports = { validate, checkObjectId };
