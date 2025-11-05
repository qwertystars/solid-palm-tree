const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Company = require('../models/Company');

exports.register = async (req, res) => {
  try {
    const { email, password, companyName, companyDescription } = req.body;

    // Validate input
    if (!email || !password || !companyName) {
      return res.status(400).json({ error: 'Please provide all required fields' });
    }

    // Check if company already exists
    const existingCompany = Company.findByEmail(email);
    if (existingCompany) {
      return res.status(400).json({ error: 'Company already registered with this email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new company
    const company = new Company({
      email,
      password: hashedPassword,
      companyName,
      companyDescription
    });

    company.save();

    // Generate token
    const token = jwt.sign(
      { companyId: company.id, email: company.email },
      process.env.JWT_SECRET || 'fallback-secret-key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Company registered successfully',
      token,
      company: {
        id: company.id,
        email: company.email,
        companyName: company.companyName,
        companyDescription: company.companyDescription
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error during registration' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide email and password' });
    }

    // Find company
    const company = Company.findByEmail(email);
    if (!company) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, company.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { companyId: company.id, email: company.email },
      process.env.JWT_SECRET || 'fallback-secret-key',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      company: {
        id: company.id,
        email: company.email,
        companyName: company.companyName,
        companyDescription: company.companyDescription
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error during login' });
  }
};

exports.getProfile = (req, res) => {
  try {
    const company = Company.findById(req.companyId);
    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.json({
      id: company.id,
      email: company.email,
      companyName: company.companyName,
      companyDescription: company.companyDescription
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
