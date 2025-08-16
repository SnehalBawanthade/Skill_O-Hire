import React, { useEffect, useState } from 'react';
import axios from 'axios';

function JobsPage() {
  const [internalJobs, setInternalJobs] = useState([]);
  const [externalJobs, setExternalJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchJobs = async () => {
      const token = localStorage.getItem('token');
      try {
        // 1) Internal jobs (MongoDB) — endpoint returns an ARRAY
        const internalRes = await axios.get('http://localhost:5000/api/jobs', {
          // auth not required for this route, but harmless if present
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        setInternalJobs(Array.isArray(internalRes.data) ? internalRes.data : []);

        // 2) External jobs (SerpApi) — correct path is /api/jobs/external
        const externalRes = await axios.get('http://localhost:5000/api/jobs/external', {
          headers: { Authorization: `Bearer ${token}` }, // required
        });
        setExternalJobs(Array.isArray(externalRes.data?.jobs) ? externalRes.data.jobs : []);
      } catch (err) {
        console.error(err);
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          'Failed to fetch jobs.';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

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
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default JobsPage;
