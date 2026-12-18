const router = require('express').Router();
const c = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);
router.get('/users', c.users);
router.get('/papers', c.papers);
router.patch('/papers/:id/status', c.setStatus);
router.get('/stats', c.stats);

module.exports = router;
