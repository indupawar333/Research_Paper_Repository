const router = require('express').Router();
const c = require('../controllers/bookmarkController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', c.list);
router.post('/:paperId', c.add);
router.delete('/:paperId', c.remove);

module.exports = router;
