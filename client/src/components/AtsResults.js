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

  if (loading) return <p>⏳ Fetching ATS results...</p>;
  if (error) return <p style={{ color: 'red' }}>❌ {error}</p>;

  return (
    <div style={{ marginTop: '2rem' }}>
      <h3>📊 ATS Resume Analysis</h3>
      
      <p>
        <strong>ATS Score:</strong> {results.ats_score}%
      </p>

      <h4>⚠️ Missing Keywords:</h4>
      {results.missing_keywords.length > 0 ? (
        <ul>
          {results.missing_keywords.map((kw, i) => (
            <li key={i}>{kw}</li>
          ))}
        </ul>
      ) : (
        <p>All job keywords matched!</p>
      )}

      <h4>📝 Resume Evaluation:</h4>
      <ul>
        {Object.entries(results.resume_evaluation).map(([key, value], i) => (
          <li key={i}>
            {key.replace(/_/g, ' ')}: {typeof value === 'boolean' ? (value ? '✅' : '❌') : value}
          </li>
        ))}
      </ul>

      <h4>🔍 Keyword Comparison:</h4>
      <p>
        <strong>Job Description Keywords:</strong> {results.keyword_comparison.job_desc_keywords.join(', ')}
      </p>
      <p>
        <strong>Resume Keywords:</strong> {results.keyword_comparison.resume_keywords.join(', ')}
      </p>
      <p>
        <strong>Missing Keywords:</strong> {results.keyword_comparison.missing_keywords.join(', ')}
      </p>

      <button onClick={() => navigate('/')} style={{ marginTop: '1rem' }}>
        🔙 Back to Profile
      </button>
    </div>
  );
}

export default AtsResults;
