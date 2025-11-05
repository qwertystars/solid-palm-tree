const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const emailController = require('../controllers/emailController');

// All routes require authentication
router.use(authMiddleware);

router.post('/shortlist', emailController.sendShortlistEmails);
router.post('/custom', emailController.sendCustomEmail);

module.exports = router;
