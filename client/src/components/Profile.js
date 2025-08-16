import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Profile() {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [latestScore, setLatestScore] = useState(null);
  const [skills, setSkills] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProtectedData = async () => {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));

      try {
        // 🔒 Protected route test
        const res = await fetch('http://localhost:5000/api/protected', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        if (res.ok) {
          setMessage(data.message);
        } else {
          setError(data.message || 'Failed to fetch protected content.');
        }

        // ✅ Fetch latest score
        if (user?._id) {
          const scoreRes = await fetch(
            `http://localhost:5000/api/quiz/latest-score/${user._id}`
          );
          const scoreData = await scoreRes.json();
          if (scoreRes.ok && scoreData.score != null) {
            setLatestScore(scoreData);
          }
        }

        // ✅ Set skills from localStorage
        if (user?.skills) {
          setSkills(user.skills);
        }
      } catch (err) {
        setError('Server error.');
      }
    };

    fetchProtectedData();
  }, []);

  const handleCourseClick = () => {
    navigate('/courses');
  };

  const handleJobsClick = () => {
    navigate('/jobs');
  };

  return (
    <div style={{ marginTop: 30 }}>
      <h3>🔒 Protected Info</h3>
      {message && <p style={{ color: 'green' }}>{message}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {latestScore && (
        <div style={{ marginTop: '1rem' }}>
          <h4>📊 Latest Quiz Score</h4>
          <p>
            You scored <strong>{latestScore.score}</strong> out of{' '}
            <strong>{latestScore.totalQuestions}</strong>
            <br />
            on {new Date(latestScore.completedAt).toLocaleString()}
          </p>
        </div>
      )}

      {!latestScore && <p style={{ marginTop: '1rem' }}>No quiz taken yet.</p>}

      {skills.length > 0 && (
        <div style={{ marginTop: '1.5rem' }}>
          <button onClick={handleCourseClick}>🎓 View Recommended Courses</button>
          <button
            onClick={handleJobsClick}
            style={{ marginLeft: '10px' }}
          >
            💼 View Jobs
          </button>
        </div>
      )}
    </div>
  );
}

export default Profile;
