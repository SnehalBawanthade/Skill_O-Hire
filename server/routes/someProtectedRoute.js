const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/profile', authMiddleware, async (req, res) => {
  // Now req.user is available with id and role
  res.json({ message: `Hello user ${req.user.id} with role ${req.user.role}` });
});

module.exports = router;
