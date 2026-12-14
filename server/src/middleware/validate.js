const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

// express-validator natijalarini 400 xatoga aylantiradi
module.exports = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  const details = errors.array().map((e) => ({ field: e.path, message: e.msg }));
  next(ApiError.badRequest(details[0].message, details));
};
