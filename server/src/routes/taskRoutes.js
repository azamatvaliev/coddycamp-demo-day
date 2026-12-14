const router = require('express').Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const v = require('../middleware/validators');
const ctrl = require('../controllers/taskController');

router.use(auth);

router.route('/')
  .get(v.taskQuery, validate, ctrl.getTasks)
  .post(v.createTask, validate, ctrl.createTask);

router.route('/:id')
  .get(v.idParam, validate, ctrl.getTask)
  .put(v.idParam, v.updateTask, validate, ctrl.updateTask)
  .delete(v.idParam, validate, ctrl.deleteTask);

router.patch('/:id/status', v.idParam, v.updateStatus, validate, ctrl.updateStatus);

module.exports = router;
