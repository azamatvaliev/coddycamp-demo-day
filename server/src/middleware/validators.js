const { body, param, query } = require('express-validator');
const { STATUSES, PRIORITIES } = require('../models/Task');

const objectId = (field, msg) => body(field).isMongoId().withMessage(msg);

exports.register = [
  body('role').optional().isIn(['shipper', 'carrier', 'forwarder', 'manager']).withMessage('Faoliyat turi noto\'g\'ri'),
  body('company').optional().isString().trim().isLength({ max: 100 }).withMessage('Kompaniya nomi 100 belgidan oshmasin'),
  body('phone').optional({ values: 'falsy' }).trim().matches(/^\+?[\d\s()-]{7,20}$/).withMessage('Telefon raqami noto\'g\'ri'),
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Ism 2–50 belgidan iborat bo\'lishi kerak'),
  body('email').trim().isEmail().withMessage('Email noto\'g\'ri').normalizeEmail({ gmail_remove_dots: false }),
  body('password').isLength({ min: 6, max: 100 }).withMessage('Parol kamida 6 belgidan iborat bo\'lishi kerak')
    .matches(/\d/).withMessage('Parolda kamida bitta raqam bo\'lishi kerak'),
];

exports.login = [
  body('remember').optional().isBoolean(),
  body('email').trim().isEmail().withMessage('Email noto\'g\'ri').normalizeEmail({ gmail_remove_dots: false }),
  body('password').notEmpty().withMessage('Parolni kiriting'),
];

exports.updateMe = [
  body('role').optional().isIn(['shipper', 'carrier', 'forwarder', 'manager']).withMessage('Faoliyat turi noto\'g\'ri'),
  body('company').optional().isString().trim().isLength({ max: 100 }).withMessage('Kompaniya nomi 100 belgidan oshmasin'),
  body('phone').optional({ values: 'falsy' }).trim().matches(/^\+?[\d\s()-]{7,20}$/).withMessage('Telefon raqami noto\'g\'ri'),
  body('name').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Ism 2–50 belgidan iborat bo\'lishi kerak'),
  body('newPassword').optional({ values: 'falsy' }).isLength({ min: 6, max: 100 }).withMessage('Yangi parol kamida 6 belgi')
    .matches(/\d/).withMessage('Parolda kamida bitta raqam bo\'lishi kerak'),
];

const projectFields = (required) => [
  (required ? body('title') : body('title').optional())
    .isString().trim().isLength({ min: 2, max: 100 }).withMessage('Loyiha nomi 2–100 belgi bo\'lishi kerak'),
  body('description').optional().isString().trim().isLength({ max: 1000 }).withMessage('Tavsif 1000 belgidan oshmasin'),
  body('color').optional().matches(/^#[0-9a-fA-F]{6}$/).withMessage('Rang formati noto\'g\'ri (#RRGGBB)'),
];
exports.createProject = projectFields(true);
exports.updateProject = projectFields(false);
exports.addMember = [body('email').trim().isEmail().withMessage('Email noto\'g\'ri').normalizeEmail({ gmail_remove_dots: false })];

const deadline = body('deadline').optional({ values: 'null' })
  .custom((v) => v === '' || !Number.isNaN(Date.parse(v))).withMessage('Dedlayn sanasi noto\'g\'ri');

const taskFields = (required) => [
  (required ? body('title') : body('title').optional())
    .isString().trim().isLength({ min: 2, max: 150 }).withMessage('Vazifa nomi 2–150 belgi bo\'lishi kerak'),
  body('description').optional().isString().trim().isLength({ max: 2000 }).withMessage('Tavsif 2000 belgidan oshmasin'),
  body('status').optional().isIn(STATUSES).withMessage('Status noto\'g\'ri'),
  body('priority').optional().isIn(PRIORITIES).withMessage('Prioritet noto\'g\'ri'),
  deadline,
  body('assignee').optional({ values: 'falsy' }).isMongoId().withMessage('Mas\'ul shaxs ID noto\'g\'ri'),
  required ? objectId('project', 'Loyihani tanlang') : body('project').optional().isMongoId().withMessage('Loyiha ID noto\'g\'ri'),
];
exports.createTask = taskFields(true);
exports.updateTask = taskFields(false);
exports.updateStatus = [body('status').isIn(STATUSES).withMessage('Status noto\'g\'ri')];

exports.idParam = [param('id').isMongoId().withMessage('ID noto\'g\'ri')];
exports.taskQuery = [
  query('project').optional().isMongoId().withMessage('Loyiha ID noto\'g\'ri'),
  query('sort').optional().isIn(['newest', 'oldest', 'deadline', 'priority', 'title']).withMessage('Saralash turi noto\'g\'ri'),
  query('search').optional().isString().isLength({ max: 100 }),
];
