import React, { useState, useEffect } from 'react';
import './App.css';
import Register from './components/Register';
import Login from './components/Login';
import Profile from './components/Profile';
import ResumeUpload from './components/ResumeUpload';

function App() {
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(true);

  // Load user from localStorage on first render (in case of refresh)
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = userData => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <div className="App">
      {!user ? (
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
          {user.role === 'seeker' && <ResumeUpload />}
        </div>
      )}
    </div>
  );
}

export default App;
