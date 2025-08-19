import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

export default function ProviderDashboard() {
  const user = JSON.parse(localStorage.getItem('user'));
  const tokenFromStorage = localStorage.getItem('token');
  const token = tokenFromStorage || user?.token || null;

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    location: '',
    description: ''
  });
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState({}); // { jobId: [applications] }

  // ✅ Create axios instance once
  const api = axios.create({
    baseURL: 'http://localhost:5000',
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });

  const fetchJobs = useCallback(async () => {
    try {
      const res = await api.get('/api/jobs');
      setJobs(res.data);

      // Fetch applicants for provider's jobs
      const providerJobs = res.data.filter(job => job.postedBy === user._id);
      const apps = {};
      for (let job of providerJobs) {
        const appRes = await api.get(`/api/applications/job/${job._id}/applicants`);
        apps[job._id] = appRes.data; // array of applicants
      }
      setApplicants(apps);
    } catch (err) {
      console.error(err);
    }
  }, [user._id, api]); // api is stable here, no warning

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/jobs/post', { ...formData, postedBy: user._id });
      alert('Job posted!');
      setFormData({ title: '', company: '', location: '', description: '' });
      setShowForm(false);
      fetchJobs();
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || 'Error posting job');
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
            <input type="text" name="title" placeholder="Job Title" value={formData.title} onChange={handleChange} required /><br />
            <input type="text" name="company" placeholder="Company" value={formData.company} onChange={handleChange} required /><br />
            <input type="text" name="location" placeholder="Location" value={formData.location} onChange={handleChange} required /><br />
            <textarea name="description" placeholder="Job Description" value={formData.description} onChange={handleChange} required /><br />
            <button type="submit">Submit Job</button>
          </form>
        )}

        <div style={{ marginTop: '30px' }}>
          <h3>Your Posted Jobs</h3>
          {jobs.filter(job => job.postedBy === user._id).length > 0 ? (
            jobs.filter(job => job.postedBy === user._id).map(job => (
              <div key={job._id} style={{ border: '1px solid #ccc', padding: '10px', margin: '10px 0' }}>
                <h4>{job.title}</h4>
                <p>{job.company} — {job.location}</p>
                <p>{job.description}</p>

                <h5>Applicants:</h5>
                {applicants[job._id]?.length > 0 ? (
                  <ul>
                    {applicants[job._id].map(app => (
                      <li key={app._id}>
                        <strong>{app.applicant?.name}</strong> — {app.coverLetter || '(No cover letter)'}
                        {app.resumeUrl && (
                          <div>
                            <a href={app.resumeUrl} target="_blank" rel="noreferrer">
                              Download Resume
                            </a>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ fontStyle: 'italic' }}>(No applicants yet)</p>
                )}
              </div>
            ))
          ) : (
            <p style={{ marginTop: '10px', fontStyle: 'italic' }}>(Your posted jobs will appear here.)</p>
          )}
        </div>
      </div>
    </div>
  );
}
