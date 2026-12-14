class ApiError extends Error {
  // extra — javobga qo'shiladigan qo'shimcha maydonlar (masalan { code, attemptsLeft })
  constructor(statusCode, message, details, extra) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.extra = extra;
  }

  static badRequest(msg, details, extra) { return new ApiError(400, msg, details, extra); }
  static unauthorized(msg = 'Avtorizatsiya talab qilinadi', extra) { return new ApiError(401, msg, undefined, extra); }
  static forbidden(msg = 'Ruxsat yo\'q') { return new ApiError(403, msg); }
  static notFound(msg = 'Topilmadi') { return new ApiError(404, msg); }
  static conflict(msg) { return new ApiError(409, msg); }
  static locked(msg, extra) { return new ApiError(423, msg, undefined, extra); }
}

module.exports = ApiError;
