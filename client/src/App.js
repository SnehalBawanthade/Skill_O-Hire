// App.js
import React, { useState, useEffect } from 'react';
import './App.css';
import './components.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Navigation from './components/Navigation';
import LandingPage from './components/LandingPage';
import UserDashboard from './components/UserDashboard';
import Register from './components/Register';
import Login from './components/Login';
import Profile from './components/Profile';
import ResumeUpload from './components/ResumeUpload';
import TakeTest from './components/TakeTest';
import QuizPage from './components/QuizPage';
import CourseRecommendations from './components/CourseRecommendations';
import ProviderDashboard from './components/ProviderDashboard';
import JobsPage from './components/JobsPage';
import AtsResults from './components/AtsResults';

function App() {
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser({ ...parsedUser, _id: parsedUser._id || parsedUser.id });
    }
  }, []);

  const handleLogin = (userData) => {
    const updatedUser = { ...userData, _id: userData._id || userData.id };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
    setShowLogin(false);
    setShowRegister(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const handleShowLogin = () => {
    setShowLogin(true);
    setShowRegister(false);
  };

  const handleShowRegister = () => {
    setShowRegister(true);
    setShowLogin(false);
  };

  const handleCloseAuth = () => {
    setShowLogin(false);
    setShowRegister(false);
  };

  return (
    <Router>
      <div className="App">
        {/* Navigation */}
        {user && <Navigation user={user} onLogout={handleLogout} />}

        <main className="main-content">
          <Routes>
            {/* Landing Page Route */}
            <Route
              path="/"
              element={
                !user ? (
                  <LandingPage 
                    onShowLogin={handleShowLogin}
                    onShowRegister={handleShowRegister}
                  />
                ) : user.role === 'provider' ? (
                  <ProviderDashboard />
                ) : (
                  <UserDashboard user={user} />
                )
              }
            />

            {/* Auth Routes */}
            <Route
              path="/login"
              element={
                !user ? (
                  <div className="auth-container">
                    <Login onLogin={handleLogin} />
                    <div className="auth-switch">
                      <p>
                        Don't have an account?{' '}
                        <button onClick={handleShowRegister} className="switch-btn">
                          Register
                        </button>
                      </p>
                    </div>
                  </div>
                ) : (
                  <UserDashboard user={user} />
                )
              }
            />

            <Route
              path="/register"
              element={
                !user ? (
                  <div className="auth-container">
                    <Register onRegister={handleLogin} />
                    <div className="auth-switch">
                      <p>
                        Already have an account?{' '}
                        <button onClick={handleShowLogin} className="switch-btn">
                          Login
                        </button>
                      </p>
                    </div>
                  </div>
                ) : (
                  <UserDashboard user={user} />
                )
              }
            />

            {/* Protected Routes */}
            <Route
              path="/profile"
              element={
                user ? (
                  <div className="page-container">
                    <div className="page-header">
                      <h1 className="page-title">Profile Settings</h1>
                      <p className="page-subtitle">Manage your account and preferences</p>
                    </div>
                    <Profile />
                  </div>
                ) : (
                  <LandingPage 
                    onShowLogin={handleShowLogin}
                    onShowRegister={handleShowRegister}
                  />
                )
              }
            />

            <Route
              path="/resume"
              element={
                user ? (
                  <div className="page-container">
                    <div className="page-header">
                      <h1 className="page-title">Resume Management</h1>
                      <p className="page-subtitle">Upload and optimize your resume for ATS systems</p>
                    </div>
                    <ResumeUpload />
                  </div>
                ) : (
                  <LandingPage 
                    onShowLogin={handleShowLogin}
                    onShowRegister={handleShowRegister}
                  />
                )
              }
            />

            <Route
              path="/assessment"
              element={
                user ? (
                  <div className="page-container">
                    <div className="page-header">
                      <h1 className="page-title">Skills Assessment</h1>
                      <p className="page-subtitle">Evaluate your skills and get personalized recommendations</p>
                    </div>
                    <TakeTest user={user} />
                  </div>
                ) : (
                  <LandingPage 
                    onShowLogin={handleShowLogin}
                    onShowRegister={handleShowRegister}
                  />
                )
              }
            />

            <Route path="/quiz/:quizId" element={<QuizPage />} />

            <Route
              path="/courses"
              element={
                user ? (
                  <div className="page-container">
                    <div className="page-header">
                      <h1 className="page-title">Course Recommendations</h1>
                      <p className="page-subtitle">Personalized learning paths based on your skills assessment</p>
                    </div>
                    <CourseRecommendations skills={user.skills || []} />
                  </div>
                ) : (
                  <LandingPage 
                    onShowLogin={handleShowLogin}
                    onShowRegister={handleShowRegister}
                  />
                )
              }
            />

            <Route
              path="/jobs"
              element={
                user ? (
                  <div className="page-container">
                    <div className="page-header">
                      <h1 className="page-title">Job Opportunities</h1>
                      <p className="page-subtitle">Discover positions that match your skills and experience</p>
                    </div>
                    <JobsPage />
                  </div>
                ) : (
                  <LandingPage 
                    onShowLogin={handleShowLogin}
                    onShowRegister={handleShowRegister}
                  />
                )
              }
            />

            <Route
              path="/ats-results"
              element={
                user ? (
                  <div className="page-container">
                    <div className="page-header">
                      <h1 className="page-title">ATS Analysis Results</h1>
                      <p className="page-subtitle">See how your resume performs with Applicant Tracking Systems</p>
                    </div>
                    <AtsResults />
                  </div>
                ) : (
                  <LandingPage 
                    onShowLogin={handleShowLogin}
                    onShowRegister={handleShowRegister}
                  />
                )
              }
            />
          </Routes>
        </main>

        {/* Auth Modals */}
        {showLogin && (
          <div className="auth-modal-overlay" onClick={handleCloseAuth}>
            <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
              <button className="close-btn" onClick={handleCloseAuth}>×</button>
              <Login onLogin={handleLogin} />
            </div>
          </div>
        )}

        {showRegister && (
          <div className="auth-modal-overlay" onClick={handleCloseAuth}>
            <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
              <button className="close-btn" onClick={handleCloseAuth}>×</button>
              <Register onRegister={handleLogin} />
            </div>
          </div>
        )}
      </div>
    </Router>
  );
}

export default App;
