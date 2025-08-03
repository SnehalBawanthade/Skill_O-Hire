// App.js
import React, { useState, useEffect } from 'react';
import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Register from './components/Register';
import Login from './components/Login';
import Profile from './components/Profile';
import ResumeUpload from './components/ResumeUpload';
import TakeTest from './components/TakeTest';
import QuizPage from './components/QuizPage'; // create this in next step

function App() {
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(true);

  // Load user from localStorage on first render
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser({ ...parsedUser, _id: parsedUser._id || parsedUser.id });
    }
  }, []);

  const handleLogin = userData => {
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
                    {showLogin ? "Don't have an account?" : "Already have an account?"}
                    <button
                      style={{ marginLeft: 10 }}
                      onClick={() => setShowLogin(!showLogin)}
                    >
                      {showLogin ? 'Register' : 'Login'}
                    </button>
                  </p>
                </>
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

          {/* Future route for actual quiz UI */}
          <Route path="/quiz/:quizId" element={<QuizPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
