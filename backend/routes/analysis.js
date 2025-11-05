const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const analysisController = require('../controllers/analysisController');

// All routes require authentication
router.use(authMiddleware);

router.post('/candidate/:candidateId', analysisController.analyzeCandidate);
router.post('/job/:jobId/analyze-all', analysisController.analyzeAllCandidates);
router.get('/job/:jobId/leaderboard', analysisController.getLeaderboard);
router.post('/background-check/:candidateId', analysisController.performBackgroundCheck);

module.exports = router;
