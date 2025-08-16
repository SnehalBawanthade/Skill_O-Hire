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
    <div style={{ marginTop: '2rem' }}>
      <h3>📄 Upload Resume</h3>
      <input type="file" accept=".pdf,.docx" onChange={handleFileChange} />
      <button onClick={handleUpload} style={{ marginLeft: '10px' }}>Upload</button>
      {message && <p>{message}</p>}

      {skills.length > 0 && (
        <>
          <h4>🧠 Extracted Skills:</h4>
          <ul>
            {skills.map((skill, i) => (
              <li key={i}>{skill}</li>
            ))}
          </ul>
        </>
      )}

      {/* 🔹 ATS Confirmation Modal */}
      {showATSModal && (
        <div style={{
          marginTop: "20px",
          padding: "15px",
          border: "1px solid gray",
          borderRadius: "8px",
          background: "#f9f9f9"
        }}>
          <h4>⚡ Do you want to check your resume with ATS?</h4>
          <textarea
            placeholder="Paste the job description here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            style={{ width: "100%", height: "80px", marginBottom: "10px" }}
          />
          <div>
            <button onClick={handleATSCheck} style={{ marginRight: "10px" }}>Yes, Check ATS</button>
            <button onClick={() => setShowATSModal(false)}>No, Thanks</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResumeUpload;
