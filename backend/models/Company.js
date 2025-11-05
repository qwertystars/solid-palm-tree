const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/companies.json');

// Ensure data directory exists
const ensureDataDirectory = () => {
  const dataDir = path.join(__dirname, '../data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
  }
};

class Company {
  constructor(data) {
    this.id = data.id || Date.now().toString();
    this.email = data.email;
    this.password = data.password;
    this.companyName = data.companyName;
    this.companyDescription = data.companyDescription;
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  static getAll() {
    ensureDataDirectory();
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  }

  static findById(id) {
    const companies = this.getAll();
    return companies.find(c => c.id === id);
  }

  static findByEmail(email) {
    const companies = this.getAll();
    return companies.find(c => c.email === email);
  }

  save() {
    ensureDataDirectory();
    const companies = Company.getAll();
    const index = companies.findIndex(c => c.id === this.id);

    if (index !== -1) {
      companies[index] = this;
    } else {
      companies.push(this);
    }

    fs.writeFileSync(DATA_FILE, JSON.stringify(companies, null, 2));
    return this;
  }

  static delete(id) {
    const companies = this.getAll();
    const filtered = companies.filter(c => c.id !== id);
    fs.writeFileSync(DATA_FILE, JSON.stringify(filtered, null, 2));
  }
}

module.exports = Company;
