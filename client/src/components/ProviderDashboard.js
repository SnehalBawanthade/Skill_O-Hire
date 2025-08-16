import React, { useState, useEffect } from 'react';

export default function ProviderDashboard() {
  const user = JSON.parse(localStorage.getItem('user'));
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    location: '',
    description: ''
  });
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    const res = await fetch('http://localhost:5000/api/jobs');
    const data = await res.json();
    setJobs(data);
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const res = await fetch('http://localhost:5000/api/jobs/post', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formData, postedBy: user._id })
    });

    const data = await res.json();
    if (res.ok) {
      alert('Job posted!');
      setFormData({ title: '', company: '', location: '', description: '' });
      setShowForm(false);
      fetchJobs();
    } else {
      alert(data.message || 'Error posting job');
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>📢 Job Provider Dashboard</h2>
      <p>Welcome, <strong>{user?.name}</strong>!</p>
      <p>You are logged in as a <strong>{user?.role}</strong>.</p>

      <div style={{ marginTop: '20px' }}>
        <button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Post a New Job'}
        </button>

        {showForm && (
          <form onSubmit={handleSubmit} style={{ marginTop: '15px' }}>
            <input
              type="text"
              name="title"
              placeholder="Job Title"
              value={formData.title}
              onChange={handleChange}
              required
            />
            <br />
            <input
              type="text"
              name="company"
              placeholder="Company"
              value={formData.company}
              onChange={handleChange}
              required
            />
            <br />
            <input
              type="text"
              name="location"
              placeholder="Location"
              value={formData.location}
              onChange={handleChange}
              required
            />
            <br />
            <textarea
              name="description"
              placeholder="Job Description"
              value={formData.description}
              onChange={handleChange}
              required
            />
            <br />
            <button type="submit">Submit Job</button>
          </form>
        )}

        <div style={{ marginTop: '30px' }}>
          <h3>Your Posted Jobs</h3>
          {jobs.filter(job => job.postedBy === user._id).length > 0 ? (
            jobs
              .filter(job => job.postedBy === user._id)
              .map(job => (
                <div key={job._id} style={{ border: '1px solid #ccc', padding: '10px', margin: '10px 0' }}>
                  <h4>{job.title}</h4>
                  <p>{job.company} — {job.location}</p>
                  <p>{job.description}</p>
                </div>
              ))
          ) : (
            <p style={{ marginTop: '10px', fontStyle: 'italic' }}>
              (Your posted jobs will appear here.)
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
