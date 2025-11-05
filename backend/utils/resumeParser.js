const fs = require('fs');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const path = require('path');

// Extract email from text
const extractEmail = (text) => {
  const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi;
  const match = text.match(emailRegex);
  return match ? match[0] : '';
};

// Extract phone number from text
const extractPhone = (text) => {
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  const match = text.match(phoneRegex);
  return match ? match[0] : '';
};

// Extract name (simple heuristic - first line that looks like a name)
const extractName = (text) => {
  const lines = text.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length > 0 && trimmed.length < 50 && /^[A-Z][a-zA-Z\s]+$/.test(trimmed)) {
      return trimmed;
    }
  }
  return '';
};

// Extract skills
const extractSkills = (text) => {
  const commonSkills = [
    'javascript', 'python', 'java', 'c\\+\\+', 'c#', 'ruby', 'php', 'swift', 'kotlin', 'go', 'rust',
    'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask', 'spring', 'laravel',
    'html', 'css', 'sass', 'less', 'bootstrap', 'tailwind',
    'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch',
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'git', 'github', 'gitlab',
    'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'scikit-learn',
    'rest api', 'graphql', 'microservices', 'agile', 'scrum', 'devops'
  ];

  const foundSkills = [];
  const lowerText = text.toLowerCase();

  for (const skill of commonSkills) {
    const regex = new RegExp('\\b' + skill + '\\b', 'i');
    if (regex.test(lowerText)) {
      foundSkills.push(skill.replace('\\+\\+', '++').replace('\\b', ''));
    }
  }

  return [...new Set(foundSkills)]; // Remove duplicates
};

// Extract years of experience
const extractExperience = (text) => {
  const expRegex = /(\d+)\+?\s*(years?|yrs?)(\s*of)?\s*experience/gi;
  const match = text.match(expRegex);
  if (match) {
    const yearMatch = match[0].match(/\d+/);
    return yearMatch ? parseInt(yearMatch[0]) : 0;
  }
  return 0;
};

// Extract CGPA/GPA
const extractCGPA = (text) => {
  const cgpaRegex = /(cgpa|gpa)[\s:]*(\d+\.?\d*)/gi;
  const match = text.match(cgpaRegex);
  if (match) {
    const numberMatch = match[0].match(/\d+\.?\d*/);
    return numberMatch ? parseFloat(numberMatch[0]) : 0;
  }
  return 0;
};

// Extract GitHub username
const extractGithub = (text) => {
  const githubRegex = /github\.com\/([a-zA-Z0-9_-]+)/gi;
  const match = text.match(githubRegex);
  if (match) {
    const username = match[0].split('/').pop();
    return username;
  }
  return '';
};

// Extract LinkedIn URL
const extractLinkedIn = (text) => {
  const linkedinRegex = /(https?:\/\/)?(www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/gi;
  const match = text.match(linkedinRegex);
  return match ? match[0] : '';
};

// Extract education
const extractEducation = (text) => {
  const degrees = ['B.Tech', 'B.E.', 'M.Tech', 'M.E.', 'MBA', 'BCA', 'MCA', 'BSc', 'MSc', 'PhD', 'Bachelor', 'Master'];
  const education = [];
  const lowerText = text.toLowerCase();

  for (const degree of degrees) {
    if (lowerText.includes(degree.toLowerCase())) {
      education.push(degree);
    }
  }

  return [...new Set(education)];
};

// Parse PDF resume
const parsePDF = async (filePath) => {
  const dataBuffer = fs.readFileSync(filePath);
  const data = await pdfParse(dataBuffer);
  return data.text;
};

// Parse Word document
const parseWord = async (filePath) => {
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value;
};

// Main resume parser
exports.parseResume = async (filePath) => {
  try {
    let text = '';
    const ext = path.extname(filePath).toLowerCase();

    if (ext === '.pdf') {
      text = await parsePDF(filePath);
    } else if (ext === '.doc' || ext === '.docx') {
      text = await parseWord(filePath);
    } else {
      throw new Error('Unsupported file format');
    }

    return {
      name: extractName(text),
      email: extractEmail(text),
      phone: extractPhone(text),
      skills: extractSkills(text),
      experience: extractExperience(text),
      cgpa: extractCGPA(text),
      github: extractGithub(text),
      linkedin: extractLinkedIn(text),
      education: extractEducation(text),
      rawText: text
    };
  } catch (error) {
    console.error('Error parsing resume:', error);
    return {
      name: '',
      email: '',
      phone: '',
      skills: [],
      experience: 0,
      cgpa: 0,
      github: '',
      linkedin: '',
      education: []
    };
  }
};
