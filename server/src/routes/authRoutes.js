const router = require('express').Router();
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const v = require('../middleware/validators');
const ctrl = require('../controllers/authController');
const ApiError = require('../utils/ApiError');
const { translate, langOf } = require('../utils/i18n');

// Brute-force himoyasi: 15 daqiqada 20 ta urinish
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json({ success: false, message: translate("Juda ko'p urinish. 15 daqiqadan so'ng qayta urinib ko'ring", langOf(req)) }),
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/^image\/(png|jpe?g|webp|gif)$/.test(file.mimetype)) cb(null, true);
    else cb(ApiError.badRequest('Faqat rasm fayllari (png, jpg, webp, gif)'));
  },
});

router.post('/register', authLimiter, v.register, validate, ctrl.register);
router.post('/login', authLimiter, v.login, validate, ctrl.login);
router.get('/me', auth, ctrl.me);
router.put('/me', auth, v.updateMe, validate, ctrl.updateMe);
router.post('/me/avatar', auth, upload.single('avatar'), ctrl.uploadAvatar);
router.delete('/me/avatar', auth, ctrl.removeAvatar);

module.exports = router;
