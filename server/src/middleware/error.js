const ApiError = require('../utils/ApiError');
const { translate, langOf } = require('../utils/i18n');

exports.notFound = (req, res, next) => next(ApiError.notFound(`Marshrut topilmadi: ${req.method} ${req.originalUrl}`));

// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Server xatosi';
  let details = err.details;

  if (err.name === 'ValidationError') {
    status = 400;
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    message = details[0]?.message || 'Validatsiya xatosi';
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Noto'g'ri ID: ${err.value}`;
  } else if (err.code === 11000) {
    status = 409;
    message = 'Bu email bilan foydalanuvchi allaqachon mavjud';
  } else if (err.name === 'MulterError') {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Fayl hajmi 1 MB dan oshmasligi kerak' : err.message;
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'JSON formati noto\'g\'ri';
  }

  if (status >= 500) console.error(err);
  const lang = langOf(req);
  if (status >= 500 && process.env.NODE_ENV === 'production') message = 'Server xatosi';
  message = translate(message, lang);
  if (details) details = details.map((d) => ({ ...d, message: translate(d.message, lang) }));
  res.status(status).json({
    success: false,
    message,
    ...(err.extra || {}),
    ...(details && { errors: details }),
  });
};
