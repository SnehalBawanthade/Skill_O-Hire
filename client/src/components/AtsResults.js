import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function AtsResults() {
  const location = useLocation();
  const navigate = useNavigate();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { file, jobDescription } = location.state || {};

  useEffect(() => {
    if (!file || !jobDescription) {
      setError('Resume or Job Description missing. Please upload again.');
      setLoading(false);
      return;
    }

    const fetchATSResults = async () => {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('jobDescription', jobDescription);

      try {
        const token = localStorage.getItem('token');

        const res = await fetch('http://localhost:5000/api/ats/check', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData
        });

        const data = await res.json();
        if (res.ok) {
          setResults(data.data); // your backend returns { success: true, data: {...} }
        } else {
          setError(data.error || 'Failed to fetch ATS results.');
        }
      } catch (err) {
        console.error(err);
        setError('Server error.');
      } finally {
        setLoading(false);
      }
    };

    fetchATSResults();
  }, [file, jobDescription]);

  if (loading) return (
    <div className="loading">
      <div className="spinner"></div>
      <span>⏳ Analyzing your resume...</span>
    </div>
  );
  
  if (error) return (
    <div className="welcome-section">
      <div className="status-message status-error">❌ {error}</div>
    </div>
  );

  return (
    <div className="container">
      <div className="welcome-section">
        <h2 className="welcome-title">📊 ATS Resume Analysis</h2>
        <p className="welcome-subtitle">
          See how well your resume matches with the job description
        </p>
      </div>

      <div className="dashboard-grid">
        {/* ATS Score Card */}
        <div className="dashboard-card">
          <h3 className="card-title">ATS Compatibility Score</h3>
          <div className="card-content">
            <div className="progress-container" style={{ height: '20px' }}>
              <div 
                className="progress-bar" 
                style={{ width: `${results.ats_score}%` }}
              ></div>
            </div>
            <p className="text-center" style={{ fontSize: 'var(--font-size-xl)', fontWeight: '600', marginTop: '10px' }}>
              {results.ats_score}%
            </p>
          </div>
        </div>

        {/* Missing Keywords Card */}
        <div className="dashboard-card">
          <h3 className="card-title">⚠️ Missing Keywords</h3>
          <div className="card-content">
            {results.missing_keywords.length > 0 ? (
              <div className="skills-grid">
                {results.missing_keywords.map((kw, i) => (
                  <div key={i} className="skill-tag" style={{ background: 'var(--error-color)', color: 'white' }}>
                    {kw}
                  </div>
                ))}
              </div>
            ) : (
              <div className="status-message status-success">
                🎉 All job keywords matched!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Resume Evaluation */}
      <div className="dashboard-card">
        <h3 className="card-title">📝 Resume Evaluation</h3>
        <div className="card-content">
          <div className="dashboard-grid">
            {Object.entries(results.resume_evaluation).map(([key, value], i) => (
              <div key={i} className="card">
                <div className="card-header">
                  <h4 className="card-title">
                    {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </h4>
                  <span className="card-subtitle">
                    {typeof value === 'boolean' ? (value ? '✅ Pass' : '❌ Fail') : value}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Keyword Comparison */}
      <div className="dashboard-card">
        <h3 className="card-title">🔍 Keyword Analysis</h3>
        <div className="card-content">
          <div className="dashboard-grid">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Job Description Keywords</h4>
                <span className="card-subtitle">{results.keyword_comparison.job_desc_keywords.length} found</span>
              </div>
              <div className="skills-grid">
                {results.keyword_comparison.job_desc_keywords.map((kw, i) => (
                  <div key={i} className="skill-tag">
                    {kw}
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Resume Keywords</h4>
                <span className="card-subtitle">{results.keyword_comparison.resume_keywords.length} found</span>
              </div>
              <div className="skills-grid">
                {results.keyword_comparison.resume_keywords.map((kw, i) => (
                  <div key={i} className="skill-tag">
                    {kw}
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Missing Keywords</h4>
                <span className="card-subtitle">{results.keyword_comparison.missing_keywords.length} missing</span>
              </div>
              <div className="skills-grid">
                {results.keyword_comparison.missing_keywords.map((kw, i) => (
                  <div key={i} className="skill-tag" style={{ background: 'var(--error-color)', color: 'white' }}>
                    {kw}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card-actions" style={{ justifyContent: 'center', marginTop: '30px' }}>
        <button onClick={() => navigate('/')} className="btn btn-outline btn-lg">
          🔙 Back to Profile
        </button>
      </div>
    </div>
  );
}

export default AtsResults;
