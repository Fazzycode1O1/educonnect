const router = require('express').Router();
const {
  uploadResource, getResources, getResourceById, downloadResource, rateResource,
} = require('../controllers/resourceController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/', protect, upload.single('file'), uploadResource);
router.get('/', protect, getResources);
router.get('/:id', protect, getResourceById);
router.post('/:id/download', protect, downloadResource);
router.post('/:id/rate', protect, rateResource);

module.exports = router;
