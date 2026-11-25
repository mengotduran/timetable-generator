const { Router } = require('express');
const settingController = require('../controllers/settingController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const router = Router();

router.use(auth);

router.route('/')
  .get(settingController.show)
  .put(authorize('ADMIN'), settingController.update);

module.exports = router;
