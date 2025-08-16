import React, { useState } from 'react';

function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [message, setMessage] = useState('');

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

      } else {
        setMessage(`❌ ${data.message || 'Upload failed.'}`);
      }
    } catch (err) {
      console.error(err);
      setMessage('❌ Server error.');
    }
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
    </div>
  );
}

export default ResumeUpload;
