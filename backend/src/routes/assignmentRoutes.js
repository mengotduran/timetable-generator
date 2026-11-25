const { Router } = require('express');
const assignmentController = require('../controllers/assignmentController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const router = Router();
const admin = authorize('ADMIN');

router.use(auth);

router.route('/')
  .get(assignmentController.list)
  .post(admin, assignmentController.create);

router.route('/:id')
  .get(assignmentController.show)
  .put(admin, assignmentController.update)
  .delete(admin, assignmentController.remove);

module.exports = router;
