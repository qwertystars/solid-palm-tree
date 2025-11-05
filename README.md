# Hiring Process Flow

A comprehensive hiring process automation system that streamlines recruitment by analyzing resumes, mining GitHub profiles, generating interview questions, and managing candidate communication.

## Features

### Company Portal
- **Company Registration & Login**: Secure authentication for companies
- **Company Profile Management**: Describe what your company does

### Job Management
- **Create Job Postings**: Define roles and requirements
- **Specify Mandatory Skills**: List required technical skills
- **Set Experience Requirements**: Define years of experience needed
- **CGPA Filtering**: Optional CGPA/GPA requirements
- **Detailed Job Descriptions**: Describe the ideal employee

### Resume Processing
- **Bulk Upload**: Upload multiple resumes (PDF, DOC, DOCX)
- **Automatic Parsing**: Extract candidate information including:
  - Name, email, phone
  - Skills and technologies
  - Years of experience
  - Education and CGPA
  - GitHub and LinkedIn profiles

### Candidate Analysis
- **GitHub Profile Mining**: Analyze GitHub activity and generate scores based on:
  - Public repositories
  - Stars and forks
  - Programming languages
  - Recent commits
  - Follower count
- **Match Score Calculation**: Smart algorithm that evaluates:
  - Skills alignment with job requirements
  - Experience level matching
  - CGPA requirements (if applicable)
  - GitHub contributions
- **Interview Question Generation**: Automatically generate relevant interview questions based on:
  - Required technical skills
  - Candidate experience level
  - Role requirements
  - GitHub projects

### Leaderboard & Selection
- **Candidate Ranking**: View all candidates sorted by match score
- **Visual Scoreboard**: See match scores and GitHub scores at a glance
- **Quick Selection Tools**: Select top N candidates easily
- **Background Check**: Fetch and verify GitHub and LinkedIn information

### Communication
- **Email Notifications**: Send shortlist emails to selected candidates
- **Custom Messaging**: Send personalized emails to candidates
- **Batch Operations**: Notify multiple candidates at once

## Technology Stack

### Backend
- **Node.js** with **Express**: REST API server
- **JWT**: Secure authentication
- **Multer**: File upload handling
- **Axios**: External API integration
- **Nodemailer**: Email notifications
- **pdf-parse & mammoth**: Resume parsing (PDF & Word)

### Frontend
- **React 18**: Modern UI framework
- **React Router**: Client-side routing
- **Axios**: API communication
- **CSS3**: Responsive styling

### Data Storage
- JSON-based file storage (easily replaceable with MongoDB/PostgreSQL)

### External APIs
- **GitHub API**: Profile and repository analysis
- **LinkedIn API**: Profile verification (manual verification available)

## Project Structure

```
solid-palm-tree/
├── backend/
│   ├── controllers/           # Request handlers
│   │   ├── authController.js
│   │   ├── jobController.js
│   │   ├── candidateController.js
│   │   ├── analysisController.js
│   │   └── emailController.js
│   ├── models/               # Data models
│   │   ├── Company.js
│   │   ├── Job.js
│   │   └── Candidate.js
│   ├── routes/               # API routes
│   │   ├── auth.js
│   │   ├── company.js
│   │   ├── job.js
│   │   ├── candidate.js
│   │   ├── analysis.js
│   │   └── email.js
│   ├── middleware/           # Custom middleware
│   │   └── auth.js
│   ├── utils/                # Utility functions
│   │   ├── resumeParser.js
│   │   ├── githubAnalyzer.js
│   │   ├── matchingAlgorithm.js
│   │   └── questionGenerator.js
│   ├── uploads/              # Uploaded resumes
│   ├── data/                 # JSON data storage
│   ├── .env.example          # Environment variables template
│   ├── package.json
│   └── server.js             # Main server file
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/       # React components
│   │   │   └── Navbar.js
│   │   ├── pages/            # Page components
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   ├── CreateJob.js
│   │   │   ├── JobDetails.js
│   │   │   ├── UploadResumes.js
│   │   │   └── Leaderboard.js
│   │   ├── services/         # API services
│   │   │   └── api.js
│   │   ├── styles/           # CSS styles
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- GitHub Personal Access Token (optional, for higher API rate limits)
- Gmail account (for email notifications)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file from the example:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```
PORT=5000
JWT_SECRET=your-secret-key-change-this-to-something-secure
GITHUB_TOKEN=your-github-personal-access-token
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password
FRONTEND_URL=http://localhost:3000
```

5. Start the backend server:
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

The backend API will be available at `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Create a `.env` file if you need to customize the API URL:
```
REACT_APP_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm start
```

The frontend will be available at `http://localhost:3000`

### GitHub Token Setup

1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Generate a new token with `public_repo` and `read:user` permissions
3. Add the token to your backend `.env` file

### Email Setup (Gmail)

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account → Security → 2-Step Verification → App passwords
   - Select "Mail" and "Other" (name it "Hiring Process")
   - Copy the generated password
3. Add your email and app password to the `.env` file

## Usage Guide

### 1. Company Registration
- Navigate to the registration page
- Enter company name and description
- Provide email and password
- Click "Register"

### 2. Create a Job Posting
- Click "Create New Job" from the dashboard
- Fill in the job details:
  - Role title
  - Mandatory skills (comma-separated)
  - Check if CGPA is important and set minimum if yes
  - Years of experience required
  - Detailed description of ideal employee
- Click "Create Job"

### 3. Upload Resumes
- Go to the job details page
- Click "Upload Resumes"
- Select multiple PDF or Word documents
- Click "Upload Resumes"
- Click "Begin Analyzing Candidates" once uploaded

### 4. View Leaderboard
- The system will analyze all candidates
- GitHub profiles will be mined for activity
- Match scores will be calculated
- Click "View Leaderboard" to see ranked candidates

### 5. Shortlist Candidates
- Use quick select buttons (Top 5, Top 10, Top 20)
- Or manually select candidates by checking boxes
- Click "Shortlist Selected"
- Click "Send Shortlist Emails" to notify candidates

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new company
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get profile (authenticated)

### Company
- `GET /api/company/profile` - Get company profile
- `PUT /api/company/profile` - Update company profile

### Jobs
- `POST /api/job` - Create a new job
- `GET /api/job` - Get all jobs for company
- `GET /api/job/:id` - Get job by ID
- `PUT /api/job/:id` - Update job
- `DELETE /api/job/:id` - Delete job

### Candidates
- `POST /api/candidate/upload` - Upload resumes
- `GET /api/candidate/job/:jobId` - Get candidates for a job
- `GET /api/candidate/:id` - Get candidate by ID
- `PUT /api/candidate/:id` - Update candidate
- `POST /api/candidate/shortlist` - Shortlist candidates

### Analysis
- `POST /api/analysis/candidate/:candidateId` - Analyze single candidate
- `POST /api/analysis/job/:jobId/analyze-all` - Analyze all candidates for a job
- `GET /api/analysis/job/:jobId/leaderboard` - Get candidate leaderboard
- `POST /api/analysis/background-check/:candidateId` - Perform background check

### Email
- `POST /api/email/shortlist` - Send shortlist emails
- `POST /api/email/custom` - Send custom email to candidate

## Scoring Algorithm

### Match Score (0-100)
- **Skills Match (40%)**: Percentage of required skills found in resume
- **Experience Match (25%)**: How well experience matches requirements
- **CGPA Match (15%)**: If CGPA is important, how it compares to minimum
- **GitHub Score (20%)**: Contribution and activity on GitHub

### GitHub Score (0-100)
- **Public Repositories (30%)**: Number of public repos
- **Stars (25%)**: Total stars across all repositories
- **Followers (20%)**: Number of followers
- **Forks (15%)**: Total forks of repositories
- **Language Diversity (10%)**: Number of different languages used

## Features in Detail

### Resume Parser
Extracts the following from PDF and Word documents:
- Contact information (email, phone)
- Skills and technologies
- Years of experience
- Education details and CGPA
- GitHub username from profile URLs
- LinkedIn profile URLs

### Question Generator
Generates role-appropriate interview questions:
- Technical questions based on required skills
- Experience-based behavioral questions
- Questions about GitHub projects
- Role-specific questions (frontend, backend, full-stack, etc.)
- Leadership questions for senior roles

## Security Features
- Password hashing with bcrypt
- JWT-based authentication
- Protected API routes
- File upload validation
- Input sanitization

## Limitations & Notes
- LinkedIn API has strict access requirements; manual verification is used
- Email configuration requires Gmail App Password
- GitHub API rate limits apply (60 requests/hour without token, 5000 with token)
- File storage is JSON-based; consider MongoDB/PostgreSQL for production
- Resume parsing accuracy depends on resume format

## Future Enhancements
- Database integration (MongoDB/PostgreSQL)
- Video interview scheduling
- AI-powered resume screening
- Candidate portal for application tracking
- Advanced analytics and reporting
- Integration with job boards
- Calendar integration
- SMS notifications
- Multi-language support

## Troubleshooting

### Backend won't start
- Check if port 5000 is available
- Verify all dependencies are installed
- Check `.env` file configuration

### Resume upload fails
- Ensure file size is under 5MB
- Check file format (PDF, DOC, DOCX only)
- Verify uploads directory exists and is writable

### GitHub analysis fails
- Check if GitHub token is configured
- Verify token has correct permissions
- Check API rate limits

### Emails not sending
- Verify Gmail App Password is correct
- Check 2FA is enabled on Gmail
- Ensure EMAIL_USER and EMAIL_PASS are set correctly

## Contributing
Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License
MIT License - feel free to use this project for personal or commercial purposes.

## Support
For issues and questions, please open an issue on the GitHub repository.