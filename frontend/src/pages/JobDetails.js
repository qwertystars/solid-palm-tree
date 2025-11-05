import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getJobById, getCandidatesByJob } from '../services/api';
import '../styles/JobDetails.css';

function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      const [jobResponse, candidatesResponse] = await Promise.all([
        getJobById(id),
        getCandidatesByJob(id),
      ]);
      setJob(jobResponse.data.job);
      setCandidates(candidatesResponse.data.candidates);
    } catch (err) {
      setError('Failed to load job details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="job-details-container">
      <div className="job-header">
        <button onClick={() => navigate('/dashboard')} className="btn btn-back">
          ← Back to Dashboard
        </button>
        <h1>{job.role}</h1>
        <span className={`status-badge ${job.status}`}>{job.status}</span>
      </div>

      <div className="job-content">
        <div className="job-section">
          <h2>Job Requirements</h2>
          <div className="job-requirements">
            <div className="requirement-item">
              <strong>Mandatory Skills:</strong>
              <div className="skills-tags">
                {job.mandatorySkills.map((skill, index) => (
                  <span key={index} className="skill-tag">{skill}</span>
                ))}
              </div>
            </div>
            <div className="requirement-item">
              <strong>Years of Experience:</strong> {job.yearsOfExperience} years
            </div>
            {job.cgpaImportant && (
              <div className="requirement-item">
                <strong>Minimum CGPA:</strong> {job.minCgpa}
              </div>
            )}
          </div>
        </div>

        <div className="job-section">
          <h2>Ideal Employee Description</h2>
          <p className="description">{job.idealEmployeeDescription}</p>
        </div>

        <div className="job-section">
          <div className="section-header">
            <h2>Candidates ({candidates.length})</h2>
            <Link to={`/job/${id}/upload`} className="btn btn-primary">
              Upload Resumes
            </Link>
          </div>

          {candidates.length === 0 ? (
            <div className="empty-state">
              <p>No candidates uploaded yet. Upload resumes to get started!</p>
            </div>
          ) : (
            <div className="candidates-summary">
              <div className="summary-stat">
                <span className="stat-value">{candidates.filter(c => c.status === 'analyzed').length}</span>
                <span className="stat-label">Analyzed</span>
              </div>
              <div className="summary-stat">
                <span className="stat-value">{candidates.filter(c => c.status === 'shortlisted').length}</span>
                <span className="stat-label">Shortlisted</span>
              </div>
              <div className="summary-stat">
                <span className="stat-value">{candidates.filter(c => c.status === 'pending').length}</span>
                <span className="stat-label">Pending</span>
              </div>
            </div>
          )}

          {job.status === 'analyzed' && candidates.length > 0 && (
            <div className="action-buttons">
              <Link to={`/job/${id}/leaderboard`} className="btn btn-success">
                View Leaderboard
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default JobDetails;
