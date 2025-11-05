const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/jobs.json');

const ensureDataDirectory = () => {
  const dataDir = path.join(__dirname, '../data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
  }
};

class Job {
  constructor(data) {
    this.id = data.id || Date.now().toString();
    this.companyId = data.companyId;
    this.role = data.role;
    this.mandatorySkills = data.mandatorySkills || [];
    this.cgpaImportant = data.cgpaImportant || false;
    this.minCgpa = data.minCgpa || 0;
    this.yearsOfExperience = data.yearsOfExperience || 0;
    this.idealEmployeeDescription = data.idealEmployeeDescription || '';
    this.status = data.status || 'draft'; // draft, analyzing, completed
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  static getAll() {
    ensureDataDirectory();
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  }

  static findById(id) {
    const jobs = this.getAll();
    return jobs.find(j => j.id === id);
  }

  static findByCompanyId(companyId) {
    const jobs = this.getAll();
    return jobs.filter(j => j.companyId === companyId);
  }

  save() {
    ensureDataDirectory();
    this.updatedAt = new Date().toISOString();
    const jobs = Job.getAll();
    const index = jobs.findIndex(j => j.id === this.id);

    if (index !== -1) {
      jobs[index] = this;
    } else {
      jobs.push(this);
    }

    fs.writeFileSync(DATA_FILE, JSON.stringify(jobs, null, 2));
    return this;
  }

  static delete(id) {
    const jobs = this.getAll();
    const filtered = jobs.filter(j => j.id !== id);
    fs.writeFileSync(DATA_FILE, JSON.stringify(filtered, null, 2));
  }
}

module.exports = Job;
