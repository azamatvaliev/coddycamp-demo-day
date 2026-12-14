const router = require('express').Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/statsController');

router.get('/stats', auth, ctrl.getStats);
router.get('/notifications', auth, ctrl.getNotifications);

module.exports = router;
