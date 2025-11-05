const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const candidateController = require('../controllers/candidateController');

// All routes require authentication
router.use(authMiddleware);

router.post('/upload', candidateController.uploadResumes);
router.get('/job/:jobId', candidateController.getCandidates);
router.get('/:id', candidateController.getCandidateById);
router.put('/:id', candidateController.updateCandidate);
router.post('/shortlist', candidateController.shortlistCandidates);

module.exports = router;
