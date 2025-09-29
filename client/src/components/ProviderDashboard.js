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
  }, [user._id, api]);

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
      alert('Job posted successfully!');
      setFormData({ title: '', company: '', location: '', description: '' });
      setShowForm(false);
      fetchJobs();
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || 'Error posting job');
    }
  };

  const providerJobs = jobs.filter(job => job.postedBy === user._id);

  const toAbsoluteUrl = (maybeRelative) => {
    if (!maybeRelative) return '';
    if (/^https?:\/\//i.test(maybeRelative)) return maybeRelative;
    const path = maybeRelative.startsWith('/') ? maybeRelative.slice(1) : maybeRelative;
    return `http://localhost:5000/${path}`;
  };

  return (
    <div className="container">
      <div className="dashboard-grid">
        {/* Job Posting Form */}
        <div className="dashboard-card">
          <h3 className="card-title">📢 Post New Job</h3>
          <div className="card-content">
            <button 
              onClick={() => setShowForm(!showForm)} 
              className="btn btn-primary"
            >
              {showForm ? 'Cancel' : '+ Post a New Job'}
            </button>

            {showForm && (
              <form onSubmit={handleSubmit} className="form-container" style={{ marginTop: '20px', maxWidth: '100%' }}>
                <div className="form-group">
                  <label className="form-label">Job Title</label>
                  <input 
                    type="text" 
                    name="title" 
                    placeholder="e.g., Senior Software Engineer" 
                    value={formData.title} 
                    onChange={handleChange} 
                    className="form-input"
                    required 
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <input 
                    type="text" 
                    name="company" 
                    placeholder="Company name" 
                    value={formData.company} 
                    onChange={handleChange} 
                    className="form-input"
                    required 
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input 
                    type="text" 
                    name="location" 
                    placeholder="City, State or Remote" 
                    value={formData.location} 
                    onChange={handleChange} 
                    className="form-input"
                    required 
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Job Description</label>
                  <textarea 
                    name="description" 
                    placeholder="Describe the role, requirements, and responsibilities..." 
                    value={formData.description} 
                    onChange={handleChange} 
                    className="form-textarea"
                    required 
                  />
                </div>
                
                <button type="submit" className="btn btn-success form-button">
                  Post Job
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Job Statistics */}
        <div className="dashboard-card">
          <h3 className="card-title">📊 Job Statistics</h3>
          <div className="card-content">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Active Jobs</h4>
                <span className="card-subtitle">{providerJobs.length}</span>
              </div>
            </div>
            
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Total Applicants</h4>
                <span className="card-subtitle">
                  {Object.values(applicants).reduce((sum, apps) => sum + apps.length, 0)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Posted Jobs Section */}
      <div className="dashboard-card" style={{ marginTop: '30px' }}>
        <h3 className="card-title">Your Posted Jobs</h3>
        <div className="card-content">
          {providerJobs.length > 0 ? (
            <div className="dashboard-grid">
              {providerJobs.map(job => (
                <div key={job._id} className="job-card">
                  <h4 className="job-title">{job.title}</h4>
                  <p className="job-company">{job.company}</p>
                  <p className="job-location">📍 {job.location}</p>
                  <div className="job-description">
                    {job.description.length > 150 
                      ? `${job.description.substring(0, 150)}...` 
                      : job.description
                    }
                  </div>

                  <div className="card">
                    <div className="card-header">
                      <h5 className="card-title">Applicants ({applicants[job._id]?.length || 0})</h5>
                    </div>
                    <div className="card-content">
                      {applicants[job._id]?.length > 0 ? (
                        <div className="dashboard-grid">
                          {applicants[job._id].map(app => {
                            const resumeHref = toAbsoluteUrl(app.resumeUrl);
                            return (
                              <div key={app._id} className="card">
                                <div className="card-header">
                                  <h6 className="card-title">{app.applicant?.name}</h6>
                                </div>
                                <div className="card-content">
                                  <p>{app.coverLetter || '(No cover letter provided)'}</p>
                                  {resumeHref && (
                                    <div className="card-actions">
                                      <a 
                                        href={resumeHref}
                                        target="_blank"
                                        rel="noreferrer"
                                        download
                                        className="btn btn-outline btn-sm"
                                      >
                                        📄 Download Resume
                                      </a>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>
                          No applicants yet
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="welcome-section">
              <h4 className="welcome-title">No Jobs Posted Yet</h4>
              <p className="welcome-subtitle">
                Start by posting your first job opening to attract talented candidates.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
