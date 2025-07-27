import React, { useEffect, useState } from 'react';

function Profile() {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProtectedData = async () => {
      const token = localStorage.getItem('token');

      try {
        const res = await fetch('http://localhost:5000/api/protected', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        const data = await res.json();

        if (res.ok) {
          setMessage(data.message); // message from protected route
        } else {
          setError(data.message || 'Failed to fetch protected content.');
        }
      } catch (err) {
        setError('Server error.');
      }
    };

    fetchProtectedData();
  }, []);

  return (
    <div style={{ marginTop: 30 }}>
      <h3>🔒 Protected Info</h3>
      {message && <p style={{ color: 'green' }}>{message}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}

export default Profile;
