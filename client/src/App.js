// App.js
import React, { useState, useEffect } from 'react';
import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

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
  const [showLogin, setShowLogin] = useState(true);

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
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route
            path="/"
            element={
              !user ? (
                <>
                  {showLogin ? <Login onLogin={handleLogin} /> : <Register />}
                  <p style={{ marginTop: 20 }}>
                    {showLogin
                      ? "Don't have an account?"
                      : 'Already have an account?'}
                    <button
                      style={{ marginLeft: 10 }}
                      onClick={() => setShowLogin(!showLogin)}
                    >
                      {showLogin ? 'Register' : 'Login'}
                    </button>
                  </p>
                </>
              ) : user.role === 'provider' ? (
                <div>
                  <h2>Welcome, {user.name} 👋</h2>
                  <p>Role: {user.role}</p>
                  <button onClick={handleLogout}>Logout</button>
                  <ProviderDashboard />
                </div>
              ) : (
                <div>
                  <h2>Welcome, {user.name} 👋</h2>
                  <p>Role: {user.role}</p>
                  <button onClick={handleLogout}>Logout</button>
                  <Profile />
                  {user.role === 'seeker' && (
                    <>
                      <ResumeUpload />
                      <TakeTest user={user} />
                    </>
                  )}
                </div>
              )
            }
          />

          <Route path="/quiz/:quizId" element={<QuizPage />} />

          <Route
            path="/courses"
            element={
              user ? (
                <CourseRecommendations skills={user.skills || []} />
              ) : (
                <p>Please log in to see course recommendations.</p>
              )
            }
          />

          <Route
            path="/jobs"
            element={
              user ? (
                <JobsPage />
              ) : (
                <p>Please log in to see job listings.</p>
              )
            }
          />

          {/* ✅ New ATS Results Route */}
          <Route
            path="/ats-results"
            element={
              user ? <AtsResults /> : <p>Please log in to see ATS results.</p>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
