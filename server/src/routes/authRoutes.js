const router = require('express').Router();
const multer = require('multer');
const { rateLimit } = require('express-rate-limit');
const { body, param } = require('express-validator');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const v = require('../middleware/validators');
const ctrl = require('../controllers/authController');
const ApiError = require('../utils/ApiError');
const { translate, langOf } = require('../utils/i18n');

const limiter = (limit, minutes = 15) => rateLimit({
  windowMs: minutes * 60 * 1000,
  limit,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json({ success: false, code: 'RATE_LIMIT', message: translate("Juda ko'p urinish. 15 daqiqadan so'ng qayta urinib ko'ring", langOf(req)) }),
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/^image\/(png|jpe?g|webp|gif)$/.test(file.mimetype)) cb(null, true);
    else cb(ApiError.badRequest('Faqat rasm fayllari (png, jpg, webp, gif)'));
  },
});

const email = body('email').trim().isEmail().withMessage('Email noto\'g\'ri').normalizeEmail({ gmail_remove_dots: false });
const newPassword = (f) => body(f).isLength({ min: 6, max: 100 }).withMessage('Parol kamida 6 belgidan iborat bo\'lishi kerak')
  .matches(/\d/).withMessage('Parolda kamida bitta raqam bo\'lishi kerak');

router.get('/config', ctrl.config);
router.post('/register', limiter(20), v.register, validate, ctrl.register);
router.post('/login', limiter(30), v.login, validate, ctrl.login);
router.post('/google', limiter(30), body('credential').isString().isLength({ min: 20 }).withMessage('Google tokeni yaroqsiz'),
  body('role').optional().isIn(['shipper', 'carrier', 'forwarder', 'manager']), validate, ctrl.google);
router.post('/forgot', limiter(5), email, validate, ctrl.forgot);
router.post('/reset', limiter(15), email,
  body('code').trim().matches(/^\d{6}$/).withMessage('Kod 6 ta raqamdan iborat bo\'lishi kerak'), newPassword('password'), validate, ctrl.reset);

router.get('/me', auth, ctrl.me);
router.put('/me', auth, v.updateMe, validate, ctrl.updateMe);
router.post('/logout', auth, ctrl.logout);
router.get('/sessions', auth, ctrl.sessions);
router.delete('/sessions', auth, ctrl.revokeOthers);
router.delete('/sessions/:id', auth, param('id').isMongoId().withMessage('ID noto\'g\'ri'), validate, ctrl.revokeSession);
router.post('/me/avatar', auth, upload.single('avatar'), ctrl.uploadAvatar);
router.delete('/me/avatar', auth, ctrl.removeAvatar);

module.exports = router;
