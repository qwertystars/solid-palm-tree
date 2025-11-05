const nodemailer = require('nodemailer');
const Candidate = require('../models/Candidate');
const Job = require('../models/Job');
const Company = require('../models/Company');

// Create email transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

exports.sendShortlistEmails = async (req, res) => {
  try {
    const { candidateIds, jobId } = req.body;

    if (!candidateIds || candidateIds.length === 0) {
      return res.status(400).json({ error: 'Please provide candidate IDs' });
    }

    const job = Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (job.companyId !== req.companyId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const company = Company.findById(req.companyId);
    const transporter = createTransporter();

    const emailsSent = [];
    const errors = [];

    for (const candidateId of candidateIds) {
      const candidate = Candidate.findById(candidateId);

      if (!candidate || !candidate.email) {
        errors.push({ candidateId, error: 'Candidate not found or no email' });
        continue;
      }

      const emailContent = `
Dear ${candidate.name},

Congratulations! We are pleased to inform you that you have been shortlisted for the position of ${job.role} at ${company.companyName}.

Based on our initial screening, your profile matches our requirements and we would like to proceed with the next steps of our hiring process.

We will be in touch soon with details about the interview schedule.

Best regards,
${company.companyName}
Hiring Team
      `.trim();

      try {
        // Check if email is configured
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
          console.log(`[MOCK EMAIL] To: ${candidate.email}`);
          console.log(`Subject: Congratulations! You've been shortlisted for ${job.role}`);
          console.log(`Body: ${emailContent}`);

          emailsSent.push({
            candidateId: candidate.id,
            email: candidate.email,
            status: 'mock_sent',
            note: 'Email configuration not set - this is a simulation'
          });
        } else {
          await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: candidate.email,
            subject: `Congratulations! You've been shortlisted for ${job.role}`,
            text: emailContent
          });

          emailsSent.push({
            candidateId: candidate.id,
            email: candidate.email,
            status: 'sent'
          });
        }
      } catch (emailError) {
        console.error('Email error:', emailError);
        errors.push({
          candidateId: candidate.id,
          error: emailError.message
        });
      }
    }

    res.json({
      message: `Emails sent to ${emailsSent.length} candidates`,
      emailsSent,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Server error while sending emails' });
  }
};

exports.sendCustomEmail = async (req, res) => {
  try {
    const { candidateId, subject, message } = req.body;

    if (!candidateId || !subject || !message) {
      return res.status(400).json({ error: 'Please provide candidateId, subject, and message' });
    }

    const candidate = Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    const job = Job.findById(candidate.jobId);
    if (job.companyId !== req.companyId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const company = Company.findById(req.companyId);
    const transporter = createTransporter();

    const emailContent = `
Dear ${candidate.name},

${message}

Best regards,
${company.companyName}
Hiring Team
    `.trim();

    try {
      if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.log(`[MOCK EMAIL] To: ${candidate.email}`);
        console.log(`Subject: ${subject}`);
        console.log(`Body: ${emailContent}`);

        res.json({
          message: 'Email simulated (no email configuration)',
          status: 'mock_sent',
          recipient: candidate.email
        });
      } else {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: candidate.email,
          subject: subject,
          text: emailContent
        });

        res.json({
          message: 'Email sent successfully',
          status: 'sent',
          recipient: candidate.email
        });
      }
    } catch (emailError) {
      console.error('Email error:', emailError);
      res.status(500).json({ error: 'Failed to send email: ' + emailError.message });
    }
  } catch (error) {
    res.status(500).json({ error: 'Server error while sending email' });
  }
};
