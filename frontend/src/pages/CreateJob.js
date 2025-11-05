import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createJob } from '../services/api';
import '../styles/Form.css';

function CreateJob() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    role: '',
    mandatorySkills: '',
    cgpaImportant: false,
    minCgpa: '',
    yearsOfExperience: '',
    idealEmployeeDescription: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const jobData = {
        role: formData.role,
        mandatorySkills: formData.mandatorySkills.split(',').map(s => s.trim()),
        cgpaImportant: formData.cgpaImportant,
        minCgpa: formData.cgpaImportant ? parseFloat(formData.minCgpa) : 0,
        yearsOfExperience: parseInt(formData.yearsOfExperience) || 0,
        idealEmployeeDescription: formData.idealEmployeeDescription,
      };

      const response = await createJob(jobData);
      navigate(`/job/${response.data.job.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-card">
        <h1>Create Job Posting</h1>
        <form onSubmit={handleSubmit} className="job-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="role">For which role are you hiring?</label>
            <input
              type="text"
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              placeholder="e.g., Senior Full Stack Developer"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="mandatorySkills">Which skills are mandatory?</label>
            <input
              type="text"
              id="mandatorySkills"
              name="mandatorySkills"
              value={formData.mandatorySkills}
              onChange={handleChange}
              placeholder="e.g., JavaScript, React, Node.js (comma-separated)"
              required
            />
            <small>Enter skills separated by commas</small>
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                name="cgpaImportant"
                checked={formData.cgpaImportant}
                onChange={handleChange}
              />
              Is CGPA important?
            </label>
          </div>

          {formData.cgpaImportant && (
            <div className="form-group">
              <label htmlFor="minCgpa">Minimum CGPA Required</label>
              <input
                type="number"
                id="minCgpa"
                name="minCgpa"
                value={formData.minCgpa}
                onChange={handleChange}
                step="0.1"
                min="0"
                max="10"
                placeholder="e.g., 7.0"
                required={formData.cgpaImportant}
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="yearsOfExperience">How many years of experience?</label>
            <input
              type="number"
              id="yearsOfExperience"
              name="yearsOfExperience"
              value={formData.yearsOfExperience}
              onChange={handleChange}
              min="0"
              placeholder="e.g., 3"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="idealEmployeeDescription">
              Enter a detailed description of the ideal employee
            </label>
            <textarea
              id="idealEmployeeDescription"
              name="idealEmployeeDescription"
              value={formData.idealEmployeeDescription}
              onChange={handleChange}
              rows="6"
              placeholder="Describe the ideal candidate, their qualities, work ethic, etc."
              required
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/dashboard')}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Job'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateJob;
