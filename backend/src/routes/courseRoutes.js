const { Router } = require('express');
const courseController = require('../controllers/courseController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const router = Router();
const admin = authorize('ADMIN');

router.use(auth);

router.route('/:id')
  .get(courseController.show)
  .put(admin, courseController.update)
  .delete(admin, courseController.remove);

module.exports = router;
