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
    <div className="profile-section">
      <div className="profile-header">
        <div className="profile-avatar">
          👤
        </div>
        <div className="profile-info">
          <h3>Profile Information</h3>
          <p>Manage your account and view your progress</p>
        </div>
      </div>

      {message && <div className="status-message status-success">{message}</div>}
      {error && <div className="status-message status-error">{error}</div>}

      {latestScore && (
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">📊 Latest Quiz Score</h4>
            <span className="card-subtitle">
              {new Date(latestScore.completedAt).toLocaleDateString()}
            </span>
          </div>
          <div className="card-content">
            <p>
              You scored <strong>{latestScore.score}</strong> out of{' '}
              <strong>{latestScore.totalQuestions}</strong> questions
            </p>
            <div className="progress-container">
              <div 
                className="progress-bar" 
                style={{ width: `${(latestScore.score / latestScore.totalQuestions) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}

      {!latestScore && (
        <div className="card">
          <div className="card-content">
            <p>No quiz taken yet. Take a skills assessment to get started!</p>
          </div>
        </div>
      )}

      {skills.length > 0 && (
        <div className="skills-section">
          <h4>Your Skills</h4>
          <div className="skills-grid">
            {skills.map((skill, index) => (
              <div key={index} className="skill-tag">
                {skill}
              </div>
            ))}
          </div>
          
          <div className="card-actions">
            <button onClick={handleCourseClick} className="btn btn-primary">
              🎓 View Recommended Courses
            </button>
            <button onClick={handleJobsClick} className="btn btn-secondary">
              💼 View Jobs
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
