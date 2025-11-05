import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getJobs, getCompanyProfile } from '../services/api';
import '../styles/Dashboard.css';

function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [jobsResponse, companyResponse] = await Promise.all([
        getJobs(),
        getCompanyProfile(),
      ]);
      setJobs(jobsResponse.data.jobs);
      setCompany(companyResponse.data);
    } catch (err) {
      setError('Failed to load data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {company?.companyName}!</h1>
        <p>{company?.companyDescription}</p>
      </div>

      <div className="dashboard-content">
        <div className="section-header">
          <h2>Your Job Postings</h2>
          <Link to="/job/create" className="btn btn-primary">
            Create New Job
          </Link>
        </div>

        {error && <div className="error-message">{error}</div>}

        {jobs.length === 0 ? (
          <div className="empty-state">
            <p>No jobs posted yet. Create your first job posting!</p>
          </div>
        ) : (
          <div className="jobs-grid">
            {jobs.map((job) => (
              <div key={job.id} className="job-card">
                <h3>{job.role}</h3>
                <div className="job-info">
                  <p><strong>Skills:</strong> {job.mandatorySkills.join(', ')}</p>
                  <p><strong>Experience:</strong> {job.yearsOfExperience} years</p>
                  {job.cgpaImportant && (
                    <p><strong>Min CGPA:</strong> {job.minCgpa}</p>
                  )}
                  <p><strong>Status:</strong> <span className={`status ${job.status}`}>{job.status}</span></p>
                </div>
                <div className="job-actions">
                  <Link to={`/job/${job.id}`} className="btn btn-secondary">
                    View Details
                  </Link>
                  <Link to={`/job/${job.id}/upload`} className="btn btn-outline">
                    Upload Resumes
                  </Link>
                  {job.status === 'analyzed' && (
                    <Link to={`/job/${job.id}/leaderboard`} className="btn btn-success">
                      View Leaderboard
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
