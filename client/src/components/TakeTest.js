import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function TakeTest({ user }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleStartTest = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('http://localhost:5000/api/quiz/generate-quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: user._id }),
      });

      const data = await res.json();

      if (res.ok && data.quizId) {
        // Redirect to quiz page
        navigate(`/quiz/${data.quizId}`);
      } else {
        setError(data.error || 'Failed to generate quiz.');
      }
    } catch (err) {
      console.error(err);
      setError('Server error while generating quiz.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginTop: '2rem' }}>
      <h3>📝 Take Skill Test</h3>
      <button onClick={handleStartTest} disabled={loading}>
        {loading ? 'Generating Quiz...' : 'Take Test'}
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}

export default TakeTest;
