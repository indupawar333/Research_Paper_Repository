const router = require('express').Router();
const c = require('../controllers/paperController');
const { protect, optional } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.get('/', c.list);
router.get('/mine', protect, c.mine); // must stay above /:id
router.get('/:id', optional, c.getOne);
router.get('/:id/pdf', optional, c.download);
router.post('/', protect, upload.single('pdf'), c.create);
router.put('/:id', protect, upload.single('pdf'), c.update);
router.delete('/:id', protect, c.remove);

module.exports = router;
