const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/candidates.json');

const ensureDataDirectory = () => {
  const dataDir = path.join(__dirname, '../data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
  }
};

class Candidate {
  constructor(data) {
    this.id = data.id || Date.now().toString() + Math.random().toString(36).substr(2, 9);
    this.jobId = data.jobId;
    this.name = data.name || '';
    this.email = data.email || '';
    this.phone = data.phone || '';
    this.resumePath = data.resumePath || '';
    this.skills = data.skills || [];
    this.experience = data.experience || 0;
    this.cgpa = data.cgpa || 0;
    this.education = data.education || [];
    this.githubUsername = data.githubUsername || '';
    this.linkedinUrl = data.linkedinUrl || '';
    this.githubScore = data.githubScore || 0;
    this.matchScore = data.matchScore || 0;
    this.status = data.status || 'pending'; // pending, analyzing, shortlisted, rejected
    this.interviewQuestions = data.interviewQuestions || [];
    this.backgroundCheck = data.backgroundCheck || {};
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  static getAll() {
    ensureDataDirectory();
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  }

  static findById(id) {
    const candidates = this.getAll();
    return candidates.find(c => c.id === id);
  }

  static findByJobId(jobId) {
    const candidates = this.getAll();
    return candidates.filter(c => c.jobId === jobId);
  }

  save() {
    ensureDataDirectory();
    this.updatedAt = new Date().toISOString();
    const candidates = Candidate.getAll();
    const index = candidates.findIndex(c => c.id === this.id);

    if (index !== -1) {
      candidates[index] = this;
    } else {
      candidates.push(this);
    }

    fs.writeFileSync(DATA_FILE, JSON.stringify(candidates, null, 2));
    return this;
  }

  static delete(id) {
    const candidates = this.getAll();
    const filtered = candidates.filter(c => c.id !== id);
    fs.writeFileSync(DATA_FILE, JSON.stringify(filtered, null, 2));
  }
}

module.exports = Candidate;
