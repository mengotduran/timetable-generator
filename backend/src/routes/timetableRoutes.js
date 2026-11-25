const { Router } = require('express');
const timetableController = require('../controllers/timetableController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const router = Router();

router.use(auth);

router.get('/', timetableController.all);
router.get('/teachers/:teacherId', timetableController.forTeacher);
router.post('/regenerate', authorize('ADMIN'), timetableController.regenerate);

module.exports = router;
