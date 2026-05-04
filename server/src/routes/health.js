const router = require('express').Router();

router.get('/', (req, res) => {
  res.status(200).json({ success: true, message: 'EduConnect API is running' });
});

module.exports = router;
