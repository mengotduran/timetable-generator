const { Router } = require('express');
const teacherController = require('../controllers/teacherController');
const courseController = require('../controllers/courseController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const router = Router();
const admin = authorize('ADMIN');

router.use(auth);

router.route('/')
  .get(teacherController.list)
  .post(admin, teacherController.create);

router.route('/:id')
  .get(teacherController.show)
  .put(admin, teacherController.update)
  .delete(admin, teacherController.remove);

router.route('/:teacherId/courses')
  .get(courseController.listForTeacher)
  .post(admin, courseController.createForTeacher);

module.exports = router;
