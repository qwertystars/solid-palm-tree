const Job = require('../models/Job');

exports.createJob = (req, res) => {
  try {
    const {
      role,
      mandatorySkills,
      cgpaImportant,
      minCgpa,
      yearsOfExperience,
      idealEmployeeDescription
    } = req.body;

    if (!role || !mandatorySkills || mandatorySkills.length === 0) {
      return res.status(400).json({ error: 'Please provide role and mandatory skills' });
    }

    const job = new Job({
      companyId: req.companyId,
      role,
      mandatorySkills,
      cgpaImportant: cgpaImportant || false,
      minCgpa: cgpaImportant ? minCgpa : 0,
      yearsOfExperience: yearsOfExperience || 0,
      idealEmployeeDescription: idealEmployeeDescription || ''
    });

    job.save();

    res.status(201).json({
      message: 'Job created successfully',
      job
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error while creating job' });
  }
};

exports.getJobs = (req, res) => {
  try {
    const jobs = Job.findByCompanyId(req.companyId);
    res.json({ jobs });
  } catch (error) {
    res.status(500).json({ error: 'Server error while fetching jobs' });
  }
};

exports.getJobById = (req, res) => {
  try {
    const job = Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (job.companyId !== req.companyId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ job });
  } catch (error) {
    res.status(500).json({ error: 'Server error while fetching job' });
  }
};

exports.updateJob = (req, res) => {
  try {
    const job = Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (job.companyId !== req.companyId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const {
      role,
      mandatorySkills,
      cgpaImportant,
      minCgpa,
      yearsOfExperience,
      idealEmployeeDescription,
      status
    } = req.body;

    if (role) job.role = role;
    if (mandatorySkills) job.mandatorySkills = mandatorySkills;
    if (cgpaImportant !== undefined) job.cgpaImportant = cgpaImportant;
    if (minCgpa !== undefined) job.minCgpa = minCgpa;
    if (yearsOfExperience !== undefined) job.yearsOfExperience = yearsOfExperience;
    if (idealEmployeeDescription) job.idealEmployeeDescription = idealEmployeeDescription;
    if (status) job.status = status;

    const updatedJob = new Job(job);
    updatedJob.save();

    res.json({
      message: 'Job updated successfully',
      job: updatedJob
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error while updating job' });
  }
};

exports.deleteJob = (req, res) => {
  try {
    const job = Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (job.companyId !== req.companyId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    Job.delete(req.params.id);
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error while deleting job' });
  }
};
