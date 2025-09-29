import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function UserDashboard({ user }) {
  const [stats, setStats] = useState({
    skillsCount: user.skills?.length || 0,
    quizScore: null,
    resumeUploaded: false
  });

  useEffect(() => {
    // Fetch user stats
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        if (user?._id) {
          const scoreRes = await fetch(
            `http://localhost:5000/api/quiz/latest-score/${user._id}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const scoreData = await scoreRes.json();
          if (scoreRes.ok && scoreData.score != null) {
            setStats(prev => ({ ...prev, quizScore: scoreData }));
          }
        }
      } catch (err) {
        console.error('Error fetching stats:', err);
      }
    };

    fetchStats();
  }, [user._id]);

  const quickActions = [
    {
      icon: '📝',
      title: 'Take Skills Assessment',
      description: 'Evaluate your current skills and get personalized recommendations',
      action: 'Start Assessment',
      link: '/assessment',
      color: 'primary'
    },
    {
      icon: '📄',
      title: 'Upload Resume',
      description: 'Get your resume analyzed and optimized for ATS systems',
      action: 'Upload Now',
      link: '/resume',
      color: 'success'
    },
    {
      icon: '💼',
      title: 'Browse Jobs',
      description: 'Discover opportunities that match your skills and experience',
      action: 'Find Jobs',
      link: '/jobs',
      color: 'info'
    },
    {
      icon: '🎓',
      title: 'View Courses',
      description: 'Access personalized learning paths to enhance your skills',
      action: 'Explore Courses',
      link: '/courses',
      color: 'warning'
    }
  ];

  const recentActivities = [
    { type: 'assessment', text: 'Completed Skills Assessment', time: '2 hours ago', icon: '✅' },
    { type: 'resume', text: 'Resume uploaded and analyzed', time: '1 day ago', icon: '📄' },
    { type: 'course', text: 'Started React.js course', time: '3 days ago', icon: '🎓' }
  ];

  return (
    <div className="user-dashboard">
      {/* Welcome Header */}
      <div className="dashboard-header">
        <div className="welcome-content">
          <div className="welcome-text">
            <h1 className="welcome-title">
              Welcome back, <span className="user-name">{user.name}</span>! 👋
            </h1>
            <p className="welcome-subtitle">
              Ready to take your career to the next level? Here's what's happening with your profile.
            </p>
          </div>
          <div className="welcome-avatar">
            <div className="avatar-circle">
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-content">
            <div className="stat-number">{stats.skillsCount}</div>
            <div className="stat-label">Skills Identified</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <div className="stat-number">
              {stats.quizScore ? `${stats.quizScore.score}/${stats.quizScore.totalQuestions}` : 'N/A'}
            </div>
            <div className="stat-label">Latest Quiz Score</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <div className="stat-number">{stats.resumeUploaded ? '100%' : '0%'}</div>
            <div className="stat-label">Profile Complete</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions-section">
        <h2 className="section-title">Quick Actions</h2>
        <div className="quick-actions-grid">
          {quickActions.map((action, index) => (
            <div key={index} className="action-card">
              <div className="action-icon">{action.icon}</div>
              <div className="action-content">
                <h3 className="action-title">{action.title}</h3>
                <p className="action-description">{action.description}</p>
                <Link to={action.link} className={`btn btn-${action.color}`}>
                  {action.action}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Skills Overview */}
      {user.skills && user.skills.length > 0 && (
        <div className="skills-overview-section">
          <h2 className="section-title">Your Skills</h2>
          <div className="skills-container">
            <div className="skills-grid">
              {user.skills.map((skill, index) => (
                <div key={index} className="skill-badge">
                  {skill}
                </div>
              ))}
            </div>
            <div className="skills-actions">
              <Link to="/assessment" className="btn btn-outline">
                Take Assessment
              </Link>
              <Link to="/courses" className="btn btn-primary">
                View Courses
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Recent Activities */}
      <div className="recent-activities-section">
        <h2 className="section-title">Recent Activities</h2>
        <div className="activities-list">
          {recentActivities.map((activity, index) => (
            <div key={index} className="activity-item">
              <div className="activity-icon">{activity.icon}</div>
              <div className="activity-content">
                <div className="activity-text">{activity.text}</div>
                <div className="activity-time">{activity.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Profile Completion */}
      <div className="profile-completion-section">
        <h2 className="section-title">Complete Your Profile</h2>
        <div className="completion-progress">
          <div className="progress-bar-container">
            <div className="progress-bar" style={{ width: '75%' }}></div>
          </div>
          <div className="completion-text">75% Complete</div>
        </div>
        <div className="completion-steps">
          <div className="completion-step completed">
            <div className="step-icon">✅</div>
            <div className="step-text">Account Created</div>
          </div>
          <div className="completion-step completed">
            <div className="step-icon">✅</div>
            <div className="step-text">Skills Assessment</div>
          </div>
          <div className="completion-step">
            <div className="step-icon">📄</div>
            <div className="step-text">Resume Upload</div>
          </div>
          <div className="completion-step">
            <div className="step-icon">🎯</div>
            <div className="step-text">ATS Optimization</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;


