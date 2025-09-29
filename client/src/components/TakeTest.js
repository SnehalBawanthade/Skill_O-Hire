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
    <div className="quiz-container">
      <h3 className="card-title">📝 Skills Assessment</h3>
      <div className="card-content">
        <p>Test your knowledge and skills to get personalized course recommendations and job matches.</p>
        
        <div className="card-actions">
          <button 
            onClick={handleStartTest} 
            disabled={loading}
            className="btn btn-primary btn-lg"
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Generating Quiz...
              </>
            ) : (
              'Start Assessment'
            )}
          </button>
        </div>
        
        {error && <div className="status-message status-error">{error}</div>}
      </div>
    </div>
  );
}

export default TakeTest;
