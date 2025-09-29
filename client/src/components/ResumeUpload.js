import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [message, setMessage] = useState('');
  const [showATSModal, setShowATSModal] = useState(false);
  const [jobDescription, setJobDescription] = useState('');
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setSkills([]);
    setMessage('');
  };

  const handleUpload = async () => {
    if (!file) {
      return alert('Please select a resume file (PDF or DOCX).');
    }

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const token = localStorage.getItem('token');

      const res = await fetch('http://localhost:5000/api/upload-resume', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();

      if (res.ok) {
        setSkills(data.skills);
        setMessage('✅ Skills extracted and saved!');

        // ✅ Update user in localStorage with new skills
        const user = JSON.parse(localStorage.getItem('user'));
        const updatedUser = { ...user, skills: data.skills };
        localStorage.setItem('user', JSON.stringify(updatedUser));

        // ✅ Show ATS modal
        setShowATSModal(true);

      } else {
        setMessage(`❌ ${data.message || 'Upload failed.'}`);
      }
    } catch (err) {
      console.error(err);
      setMessage('❌ Server error.');
    }
  };

  const handleATSCheck = () => {
    if (!jobDescription.trim()) {
      return alert("Please enter a Job Description for ATS check.");
    }

    // ✅ Navigate to ATS results page with resume + JD
    navigate('/ats-results', {
      state: { file, jobDescription }
    });
  };

  return (
    <div className="upload-section">
      <h3 className="card-title">📄 Resume Upload</h3>
      
      <div className="upload-area" onClick={() => document.getElementById('file-input').click()}>
        <div className="upload-icon">📁</div>
        <div className="upload-text">
          {file ? `Selected: ${file.name}` : 'Click to select resume file'}
        </div>
        <div className="upload-hint">Supports PDF and DOCX files</div>
        <input
          id="file-input"
          type="file"
          accept=".pdf,.docx"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>

      <div className="card-actions">
        <button onClick={handleUpload} className="btn btn-primary">
          Upload Resume
        </button>
      </div>

      {message && (
        <div className={`status-message ${message.includes('✅') ? 'status-success' : 'status-error'}`}>
          {message}
        </div>
      )}

      {skills.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">🧠 Extracted Skills</h4>
            <span className="card-subtitle">{skills.length} skills found</span>
          </div>
          <div className="skills-grid">
            {skills.map((skill, i) => (
              <div key={i} className="skill-tag">
                {skill}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ATS Confirmation Modal */}
      {showATSModal && (
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">⚡ ATS Compatibility Check</h4>
            <span className="card-subtitle">Optimize your resume</span>
          </div>
          <div className="card-content">
            <p>Check how well your resume matches with specific job descriptions using our ATS analysis tool.</p>
            <div className="form-group">
              <label className="form-label">Job Description</label>
              <textarea
                className="form-textarea"
                placeholder="Paste the job description here to analyze compatibility..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>
          </div>
          <div className="card-actions">
            <button onClick={handleATSCheck} className="btn btn-primary">
              Analyze ATS Compatibility
            </button>
            <button onClick={() => setShowATSModal(false)} className="btn btn-outline">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResumeUpload;
