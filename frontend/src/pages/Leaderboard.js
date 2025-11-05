import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getLeaderboard, getJobById, shortlistCandidates, sendShortlistEmails } from '../services/api';
import '../styles/Leaderboard.css';

function Leaderboard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [selectedCandidates, setSelectedCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [jobResponse, leaderboardResponse] = await Promise.all([
        getJobById(id),
        getLeaderboard(id),
      ]);
      setJob(jobResponse.data.job);
      setLeaderboard(leaderboardResponse.data.leaderboard);
    } catch (err) {
      setError('Failed to load leaderboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCandidate = (candidateId) => {
    setSelectedCandidates((prev) => {
      if (prev.includes(candidateId)) {
        return prev.filter((id) => id !== candidateId);
      } else {
        return [...prev, candidateId];
      }
    });
  };

  const handleSelectTop = (count) => {
    const topCandidates = leaderboard.slice(0, count).map((c) => c.id);
    setSelectedCandidates(topCandidates);
  };

  const handleShortlist = async () => {
    if (selectedCandidates.length === 0) {
      setError('Please select at least one candidate');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      await shortlistCandidates(selectedCandidates);
      setSuccess(`${selectedCandidates.length} candidates shortlisted successfully!`);
      fetchData(); // Refresh data
    } catch (err) {
      setError('Failed to shortlist candidates');
    } finally {
      setProcessing(false);
    }
  };

  const handleSendEmails = async () => {
    if (selectedCandidates.length === 0) {
      setError('Please select candidates to send emails to');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      const response = await sendShortlistEmails(selectedCandidates, id);
      setSuccess(response.data.message);
    } catch (err) {
      setError('Failed to send emails');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="leaderboard-container">
      <div className="leaderboard-header">
        <button onClick={() => navigate(`/job/${id}`)} className="btn btn-back">
          ← Back to Job Details
        </button>
        <h1>Candidate Leaderboard</h1>
        <h2>{job?.role}</h2>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="leaderboard-controls">
        <div className="quick-select">
          <span>Quick Select:</span>
          <button onClick={() => handleSelectTop(5)} className="btn btn-outline btn-sm">
            Top 5
          </button>
          <button onClick={() => handleSelectTop(10)} className="btn btn-outline btn-sm">
            Top 10
          </button>
          <button onClick={() => handleSelectTop(20)} className="btn btn-outline btn-sm">
            Top 20
          </button>
        </div>
        <div className="selection-info">
          {selectedCandidates.length} candidate(s) selected
        </div>
      </div>

      <div className="action-bar">
        <button
          onClick={handleShortlist}
          className="btn btn-primary"
          disabled={processing || selectedCandidates.length === 0}
        >
          {processing ? 'Processing...' : 'Shortlist Selected'}
        </button>
        <button
          onClick={handleSendEmails}
          className="btn btn-success"
          disabled={processing || selectedCandidates.length === 0}
        >
          {processing ? 'Sending...' : 'Send Shortlist Emails'}
        </button>
      </div>

      {leaderboard.length === 0 ? (
        <div className="empty-state">
          <p>No candidates analyzed yet.</p>
        </div>
      ) : (
        <div className="leaderboard-table-container">
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>Select</th>
                <th>Rank</th>
                <th>Name</th>
                <th>Email</th>
                <th>Match Score</th>
                <th>GitHub Score</th>
                <th>Skills</th>
                <th>Experience</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((candidate) => (
                <tr
                  key={candidate.id}
                  className={selectedCandidates.includes(candidate.id) ? 'selected' : ''}
                >
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedCandidates.includes(candidate.id)}
                      onChange={() => handleSelectCandidate(candidate.id)}
                    />
                  </td>
                  <td className="rank">#{candidate.rank}</td>
                  <td className="name">{candidate.name}</td>
                  <td>{candidate.email}</td>
                  <td>
                    <div className="score-bar">
                      <div
                        className="score-fill match"
                        style={{ width: `${candidate.matchScore}%` }}
                      ></div>
                      <span className="score-text">{candidate.matchScore}</span>
                    </div>
                  </td>
                  <td>
                    <div className="score-bar">
                      <div
                        className="score-fill github"
                        style={{ width: `${candidate.githubScore}%` }}
                      ></div>
                      <span className="score-text">{candidate.githubScore}</span>
                    </div>
                  </td>
                  <td>
                    <div className="skills-cell">
                      {candidate.skills.slice(0, 3).map((skill, idx) => (
                        <span key={idx} className="skill-tag-small">{skill}</span>
                      ))}
                      {candidate.skills.length > 3 && (
                        <span className="skill-more">+{candidate.skills.length - 3}</span>
                      )}
                    </div>
                  </td>
                  <td>{candidate.experience} yrs</td>
                  <td>
                    <span className={`status-badge ${candidate.status}`}>
                      {candidate.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Leaderboard;
