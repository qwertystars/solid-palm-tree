import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { uploadResumes, getJobById, analyzeAllCandidates } from '../services/api';
import '../styles/Upload.css';

function UploadResumes() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      const response = await getJobById(id);
      setJob(response.data.job);
    } catch (err) {
      setError('Failed to load job details');
    }
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(selectedFiles);
    setError('');
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (files.length === 0) {
      setError('Please select at least one resume');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const response = await uploadResumes(id, files);
      setUploadResult(response.data);
      setFiles([]);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload resumes');
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setError('');

    try {
      await analyzeAllCandidates(id);
      navigate(`/job/${id}/leaderboard`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze candidates');
    } finally {
      setAnalyzing(false);
    }
  };

  if (!job) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="upload-container">
      <div className="upload-card">
        <button onClick={() => navigate(`/job/${id}`)} className="btn btn-back">
          ← Back to Job Details
        </button>

        <h1>Upload Resumes</h1>
        <h2>{job.role}</h2>

        <form onSubmit={handleUpload} className="upload-form">
          {error && <div className="error-message">{error}</div>}

          <div className="upload-area">
            <label htmlFor="resumes" className="upload-label">
              <div className="upload-icon">📄</div>
              <p>Click to select resume files</p>
              <p className="upload-hint">Supports PDF and Word documents (up to 50 files)</p>
            </label>
            <input
              type="file"
              id="resumes"
              name="resumes"
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx"
              multiple
              className="file-input"
            />
          </div>

          {files.length > 0 && (
            <div className="selected-files">
              <h3>Selected Files ({files.length})</h3>
              <ul>
                {files.map((file, index) => (
                  <li key={index}>
                    {file.name} ({(file.size / 1024).toFixed(2)} KB)
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={uploading || files.length === 0}
          >
            {uploading ? 'Uploading...' : 'Upload Resumes'}
          </button>
        </form>

        {uploadResult && (
          <div className="upload-success">
            <h3>Upload Successful!</h3>
            <p>{uploadResult.message}</p>
            <div className="candidates-list">
              <h4>Uploaded Candidates:</h4>
              <ul>
                {uploadResult.candidates.map((candidate) => (
                  <li key={candidate.id}>
                    {candidate.name} - {candidate.email}
                    <br />
                    <small>Skills: {candidate.skills.join(', ') || 'None detected'}</small>
                  </li>
                ))}
              </ul>
            </div>
            <button
              onClick={handleAnalyze}
              className="btn btn-success"
              disabled={analyzing}
            >
              {analyzing ? 'Analyzing...' : 'Begin Analyzing Candidates'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default UploadResumes;
