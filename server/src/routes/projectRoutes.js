const router = require('express').Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const v = require('../middleware/validators');
const ctrl = require('../controllers/projectController');

router.use(auth); // barcha marshrutlar himoyalangan

router.route('/')
  .get(ctrl.getProjects)
  .post(v.createProject, validate, ctrl.createProject);

router.route('/:id')
  .get(v.idParam, validate, ctrl.getProject)
  .put(v.idParam, v.updateProject, validate, ctrl.updateProject)
  .delete(v.idParam, validate, ctrl.deleteProject);

router.post('/:id/members', v.idParam, v.addMember, validate, ctrl.addMember);
router.delete('/:id/members/:userId', v.idParam, validate, ctrl.removeMember);

module.exports = router;
