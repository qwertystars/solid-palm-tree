const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Company = require('../models/Company');

// All routes require authentication
router.use(authMiddleware);

// Get company profile
router.get('/profile', (req, res) => {
  try {
    const company = Company.findById(req.companyId);
    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.json({
      id: company.id,
      email: company.email,
      companyName: company.companyName,
      companyDescription: company.companyDescription,
      createdAt: company.createdAt
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update company profile
router.put('/profile', (req, res) => {
  try {
    const company = Company.findById(req.companyId);
    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    const { companyName, companyDescription } = req.body;

    if (companyName) company.companyName = companyName;
    if (companyDescription) company.companyDescription = companyDescription;

    const updated = new Company(company);
    updated.save();

    res.json({
      message: 'Profile updated successfully',
      company: {
        id: updated.id,
        email: updated.email,
        companyName: updated.companyName,
        companyDescription: updated.companyDescription
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
