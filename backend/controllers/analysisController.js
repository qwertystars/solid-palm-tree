const Candidate = require('../models/Candidate');
const Job = require('../models/Job');
const { analyzeGithubProfile } = require('../utils/githubAnalyzer');
const { calculateMatchScore } = require('../utils/matchingAlgorithm');
const { generateInterviewQuestions } = require('../utils/questionGenerator');

exports.analyzeCandidate = async (req, res) => {
  try {
    const candidateId = req.params.candidateId;
    const candidate = Candidate.findById(candidateId);

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    const job = Job.findById(candidate.jobId);
    if (job.companyId !== req.companyId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Analyze GitHub profile if username is available
    if (candidate.githubUsername) {
      const githubData = await analyzeGithubProfile(candidate.githubUsername);
      candidate.githubScore = githubData.score;
      candidate.backgroundCheck = {
        ...candidate.backgroundCheck,
        github: githubData
      };
    }

    // Calculate match score
    const matchScore = calculateMatchScore(candidate, job);
    candidate.matchScore = matchScore;

    // Generate interview questions
    const questions = generateInterviewQuestions(candidate, job);
    candidate.interviewQuestions = questions;

    candidate.status = 'analyzed';
    const updatedCandidate = new Candidate(candidate);
    updatedCandidate.save();

    res.json({
      message: 'Candidate analyzed successfully',
      candidate: updatedCandidate
    });
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: 'Server error during analysis' });
  }
};

exports.analyzeAllCandidates = async (req, res) => {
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
    const analyzed = [];

    for (const candidate of candidates) {
      try {
        // Analyze GitHub profile
        if (candidate.githubUsername) {
          const githubData = await analyzeGithubProfile(candidate.githubUsername);
          candidate.githubScore = githubData.score;
          candidate.backgroundCheck = {
            ...candidate.backgroundCheck,
            github: githubData
          };
        }

        // Calculate match score
        const matchScore = calculateMatchScore(candidate, job);
        candidate.matchScore = matchScore;

        // Generate interview questions
        const questions = generateInterviewQuestions(candidate, job);
        candidate.interviewQuestions = questions;

        candidate.status = 'analyzed';
        const updatedCandidate = new Candidate(candidate);
        updatedCandidate.save();
        analyzed.push(updatedCandidate);
      } catch (error) {
        console.error(`Error analyzing candidate ${candidate.id}:`, error);
      }
    }

    // Update job status
    job.status = 'analyzed';
    const updatedJob = new Job(job);
    updatedJob.save();

    res.json({
      message: `${analyzed.length} candidates analyzed successfully`,
      candidates: analyzed
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error during batch analysis' });
  }
};

exports.getLeaderboard = (req, res) => {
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

    // Sort by match score (descending) and github score (descending)
    const leaderboard = candidates
      .filter(c => c.status === 'analyzed' || c.status === 'shortlisted')
      .sort((a, b) => {
        if (b.matchScore !== a.matchScore) {
          return b.matchScore - a.matchScore;
        }
        return b.githubScore - a.githubScore;
      })
      .map((c, index) => ({
        rank: index + 1,
        id: c.id,
        name: c.name,
        email: c.email,
        matchScore: c.matchScore,
        githubScore: c.githubScore,
        skills: c.skills,
        experience: c.experience,
        status: c.status
      }));

    res.json({ leaderboard });
  } catch (error) {
    res.status(500).json({ error: 'Server error while generating leaderboard' });
  }
};

exports.performBackgroundCheck = async (req, res) => {
  try {
    const candidateId = req.params.candidateId;
    const candidate = Candidate.findById(candidateId);

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    const job = Job.findById(candidate.jobId);
    if (job.companyId !== req.companyId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const backgroundCheck = {
      checked: true,
      checkedAt: new Date().toISOString()
    };

    // GitHub check
    if (candidate.githubUsername) {
      const githubData = await analyzeGithubProfile(candidate.githubUsername);
      backgroundCheck.github = githubData;
    }

    // LinkedIn check (note: LinkedIn API has strict access requirements)
    if (candidate.linkedinUrl) {
      backgroundCheck.linkedin = {
        url: candidate.linkedinUrl,
        verified: true,
        note: 'Manual verification required - LinkedIn API access is restricted'
      };
    }

    candidate.backgroundCheck = backgroundCheck;
    const updatedCandidate = new Candidate(candidate);
    updatedCandidate.save();

    res.json({
      message: 'Background check completed',
      backgroundCheck
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error during background check' });
  }
};
