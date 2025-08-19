import React, { useEffect, useState } from 'react';
import axios from 'axios';

function JobsPage() {
  const [internalJobs, setInternalJobs] = useState([]);
  const [externalJobs, setExternalJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('');

  useEffect(() => {
    const fetchJobs = async () => {
      const token = localStorage.getItem('token');
      try {
        const internalRes = await axios.get('http://localhost:5000/api/jobs', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        setInternalJobs(Array.isArray(internalRes.data) ? internalRes.data : []);

        const externalRes = await axios.get('http://localhost:5000/api/jobs/external', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setExternalJobs(Array.isArray(externalRes.data?.jobs) ? externalRes.data.jobs : []);
      } catch (err) {
        console.error(err);
        const msg = err?.response?.data?.message || err?.message || 'Failed to fetch jobs.';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const handleApply = async () => {
    if (!resumeFile || !selectedJobId) {
      alert('Please select a job and attach your resume.');
      return;
    }

    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('jobId', selectedJobId);
    formData.append('coverLetter', coverLetter);
    formData.append('resume', resumeFile);

    try {
      await axios.post('http://localhost:5000/api/applications/apply', formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
      });
      alert('Application submitted!');
      setResumeFile(null);
      setCoverLetter('');
      setSelectedJobId('');
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || 'Error submitting application');
    }
  };

  if (loading) return <p>Loading jobs...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  const allJobs = [...internalJobs, ...externalJobs];

  return (
    <div style={{ marginTop: 30 }}>
      <h2>💼 Jobs for You</h2>
      {allJobs.length === 0 ? (
        <p>No jobs found.</p>
      ) : (
        <ul>
          {allJobs.map((job, idx) => (
            <li key={idx} style={{ marginBottom: '1rem' }}>
              <strong>{job.title}</strong>
              {job.company ? <> at {job.company}</> : null}
              {job.location ? <> ({job.location})</> : null}
              <br />
              {job.applyLink ? (
                <a href={job.applyLink} target="_blank" rel="noreferrer">
                  Apply Here
                </a>
              ) : (
                <em>No external apply link (posted on portal)</em>
              )}
              {job.source ? (
                <>
                  <br />
                  <em>Source: {job.source}</em>
                </>
              ) : null}
              {/* Internal Apply Section */}
              {!job.applyLink && (
                <div style={{ marginTop: '10px' }}>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setResumeFile(e.target.files[0])}
                  />
                  <br />
                  <textarea
                    placeholder="Cover Letter (optional)"
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    style={{ marginTop: '5px', width: '100%' }}
                  />
                  <br />
                  <button
                    onClick={() => {
                      setSelectedJobId(job._id);
                      handleApply();
                    }}
                    style={{ marginTop: '5px' }}
                  >
                    Apply to this Job
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default JobsPage;
