const multer = require('multer');
const path = require('path');
const Candidate = require('../models/Candidate');
const Job = require('../models/Job');
const { parseResume } = require('../utils/resumeParser');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF and Word documents are allowed'));
    }
  }
}).array('resumes', 50); // Allow up to 50 resumes at once

exports.uploadResumes = (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    try {
      const jobId = req.body.jobId;

      if (!jobId) {
        return res.status(400).json({ error: 'Job ID is required' });
      }

      const job = Job.findById(jobId);
      if (!job) {
        return res.status(404).json({ error: 'Job not found' });
      }

      if (job.companyId !== req.companyId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const candidates = [];

      for (const file of req.files) {
        try {
          const parsedData = await parseResume(file.path);

          const candidate = new Candidate({
            jobId,
            name: parsedData.name || 'Unknown',
            email: parsedData.email || '',
            phone: parsedData.phone || '',
            resumePath: file.path,
            skills: parsedData.skills || [],
            experience: parsedData.experience || 0,
            cgpa: parsedData.cgpa || 0,
            education: parsedData.education || [],
            githubUsername: parsedData.github || '',
            linkedinUrl: parsedData.linkedin || ''
          });

          candidate.save();
          candidates.push(candidate);
        } catch (parseError) {
          console.error('Error parsing resume:', parseError);
        }
      }

      res.status(201).json({
        message: `Successfully uploaded ${candidates.length} resumes`,
        candidates: candidates.map(c => ({
          id: c.id,
          name: c.name,
          email: c.email,
          skills: c.skills
        }))
      });
    } catch (error) {
      res.status(500).json({ error: 'Server error while processing resumes' });
    }
  });
};

exports.getCandidates = (req, res) => {
  try {
    const jobId = req.params.jobId;
    const job = Job.findById(jobId);

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (job.companyId !== req.companyId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const candidates = Candidate.findByJobId(jobId);
    res.json({ candidates });
  } catch (error) {
    res.status(500).json({ error: 'Server error while fetching candidates' });
  }
};

exports.getCandidateById = (req, res) => {
  try {
    const candidate = Candidate.findById(req.params.id);

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    const job = Job.findById(candidate.jobId);
    if (job.companyId !== req.companyId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ candidate });
  } catch (error) {
    res.status(500).json({ error: 'Server error while fetching candidate' });
  }
};

exports.updateCandidate = (req, res) => {
  try {
    const candidate = Candidate.findById(req.params.id);

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    const job = Job.findById(candidate.jobId);
    if (job.companyId !== req.companyId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        candidate[key] = req.body[key];
      }
    });

    const updatedCandidate = new Candidate(candidate);
    updatedCandidate.save();

    res.json({
      message: 'Candidate updated successfully',
      candidate: updatedCandidate
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error while updating candidate' });
  }
};

exports.shortlistCandidates = (req, res) => {
  try {
    const { candidateIds } = req.body;

    if (!candidateIds || candidateIds.length === 0) {
      return res.status(400).json({ error: 'Please provide candidate IDs' });
    }

    const shortlisted = [];

    candidateIds.forEach(id => {
      const candidate = Candidate.findById(id);
      if (candidate) {
        const job = Job.findById(candidate.jobId);
        if (job.companyId === req.companyId) {
          candidate.status = 'shortlisted';
          const updated = new Candidate(candidate);
          updated.save();
          shortlisted.push(updated);
        }
      }
    });

    res.json({
      message: `${shortlisted.length} candidates shortlisted successfully`,
      candidates: shortlisted
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error while shortlisting candidates' });
  }
};
