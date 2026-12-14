const router = require('express').Router();
const { body, query, param } = require('express-validator');
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const validate = require('../middleware/validate');
const ctrl = require('../controllers/listingController');
const { CITY_IDS, REGIONS, BODY_TYPES, PAYMENTS, CURRENCIES } = require('../data/geo');

const date = (f, opt) => (opt ? body(f).optional({ values: 'falsy' }) : body(f))
  .custom((v) => !Number.isNaN(Date.parse(v))).withMessage('Sana noto\'g\'ri');

const fields = (create) => {
  const o = (f) => (create ? body(f) : body(f).optional());
  return [
    ...(create ? [body('type').isIn(['cargo', 'transport']).withMessage('E\'lon turi noto\'g\'ri')] : []),
    o('from.city').isIn(CITY_IDS).withMessage('Jo\'nash shahrini tanlang'),
    o('to.city').isIn(CITY_IDS).withMessage('Borish shahrini tanlang'),
    create ? date('dateFrom') : date('dateFrom', true),
    date('dateTo', true),
    body('cargoName').optional().isString().trim().isLength({ max: 100 }).withMessage('Yuk nomi 100 belgidan oshmasin'),
    o('bodyType').isIn(BODY_TYPES).withMessage('Kuzov turini tanlang'),
    o('weight').isFloat({ min: 0.1, max: 100 }).withMessage('Og\'irlik 0.1–100 tonna bo\'lishi kerak').toFloat(),
    body('volume').optional({ values: 'null' }).isFloat({ min: 0, max: 200 }).withMessage('Hajm 0–200 m³ bo\'lishi kerak').toFloat(),
    body('price').optional({ values: 'null' }).isFloat({ min: 0, max: 1e12 }).withMessage('Narx noto\'g\'ri').toFloat(),
    body('currency').optional().isIn(CURRENCIES).withMessage('Valyuta noto\'g\'ri'),
    body('payment').optional().isIn(PAYMENTS).withMessage('To\'lov turi noto\'g\'ri'),
    body('contactName').optional().isString().trim().isLength({ max: 50 }),
    o('contactPhone').trim().matches(/^\+?[\d\s()-]{7,20}$/).withMessage('Telefon raqami noto\'g\'ri'),
    body('note').optional().isString().trim().isLength({ max: 500 }).withMessage('Izoh 500 belgidan oshmasin'),
    body('status').optional().isIn(['active', 'closed']).withMessage('Status noto\'g\'ri'),
  ];
};

// Yuk e'lonida yuk nomi majburiy
const cargoName = body('cargoName').if(body('type').equals('cargo'))
  .trim().isLength({ min: 2, max: 100 }).withMessage('Yuk nomini kiriting');

const listQuery = [
  query('type').optional().isIn(['cargo', 'transport']),
  query(['fromRegion', 'toRegion']).optional({ values: 'falsy' }).isIn(REGIONS).withMessage('Mintaqa noto\'g\'ri'),
  query(['fromCity', 'toCity']).optional({ values: 'falsy' }).isIn(CITY_IDS).withMessage('Shahar noto\'g\'ri'),
  query('bodyType').optional({ values: 'falsy' }).isIn(BODY_TYPES).withMessage('Kuzov turi noto\'g\'ri'),
  query('date').optional({ values: 'falsy' }).custom((v) => !Number.isNaN(Date.parse(v))).withMessage('Sana noto\'g\'ri'),
  query(['minWeight', 'maxWeight']).optional({ values: 'falsy' }).isFloat({ min: 0, max: 100 }),
];
const idParam = [param('id').isMongoId().withMessage('ID noto\'g\'ri')];

router.get('/', optionalAuth, listQuery, validate, ctrl.list);
router.get('/counts', ctrl.counts);
router.get('/:id', optionalAuth, idParam, validate, ctrl.get);
router.post('/', auth, fields(true), cargoName, validate, ctrl.create);
router.put('/:id', auth, idParam, fields(false), validate, ctrl.update);
router.delete('/:id', auth, idParam, validate, ctrl.remove);

module.exports = router;
