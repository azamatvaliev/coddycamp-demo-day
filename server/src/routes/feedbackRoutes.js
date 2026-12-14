const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const ctrl = require('../controllers/feedbackController');
const { translate, langOf } = require('../utils/i18n');

// Spamdan himoya: soatiga 10 ta savol
const limiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json({ success: false, message: translate("Juda ko'p urinish. 15 daqiqadan so'ng qayta urinib ko'ring", langOf(req)) }),
});

const rules = [
  body('name').isString().trim().isLength({ min: 2, max: 50 }).withMessage('Ism 2–50 belgidan iborat bo\'lishi kerak'),
  body('email').trim().isEmail().withMessage('Email noto\'g\'ri').normalizeEmail({ gmail_remove_dots: false }),
  body('topic').optional().isIn(['general', 'account', 'projects', 'bug', 'other']).withMessage('Mavzu noto\'g\'ri'),
  body('message').isString().trim().isLength({ min: 10, max: 2000 }).withMessage('Savol 10–2000 belgidan iborat bo\'lishi kerak'),
];

router.post('/', limiter, rules, validate, ctrl.create);
router.get('/mine', auth, ctrl.mine);

module.exports = router;
