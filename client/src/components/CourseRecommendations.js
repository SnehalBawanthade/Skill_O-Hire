import React, { useEffect, useState } from 'react';
import axios from 'axios';

const CourseRecommendations = ({ skills }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState(skills[0]);

  useEffect(() => {
    if (!selectedSkill) return;
    
    setLoading(true);
    axios
      .get(`http://localhost:5000/api/courses/recommendations?skill=${selectedSkill}`)
      .then((res) => {
        setCourses(res.data.courses);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching courses:", err);
        setLoading(false);
      });
  }, [selectedSkill]);

  if (skills.length === 0) {
    return (
      <div className="welcome-section">
        <h2 className="welcome-title">No Skills Available</h2>
        <p className="welcome-subtitle">
          Take a skills assessment or upload your resume to get personalized course recommendations.
        </p>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="welcome-section">
        <h2 className="welcome-title">Course Recommendations</h2>
        <p className="welcome-subtitle">
          Personalized learning paths based on your skills assessment
        </p>
        
        {skills.length > 1 && (
          <div className="form-group" style={{ maxWidth: '300px', margin: '0 auto' }}>
            <label className="form-label">Select Skill to Explore</label>
            <select
              className="form-select"
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
            >
              {skills.map((skill, index) => (
                <option key={index} value={skill}>
                  {skill}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
          <span>Finding courses for "{selectedSkill}"...</span>
        </div>
      ) : courses.length === 0 ? (
        <div className="welcome-section">
          <h2 className="welcome-title">No Courses Found</h2>
          <p className="welcome-subtitle">
            We couldn't find courses for "{selectedSkill}". Try another skill or check back later.
          </p>
        </div>
      ) : (
        <div className="dashboard-grid">
          {courses.map((course, i) => (
            <div key={i} className="course-card">
              <h3 className="course-title">{course.title}</h3>
              {course.provider && <p className="course-provider">by {course.provider}</p>}
              
              {course.description && (
                <div className="course-description">
                  {course.description.length > 120 
                    ? `${course.description.substring(0, 120)}...` 
                    : course.description
                  }
                </div>
              )}
              
              <div className="course-meta">
                {course.duration && <span>⏱️ {course.duration}</span>}
                {course.level && <span>📊 {course.level}</span>}
              </div>
              
              <div className="card-actions">
                <a 
                  href={course.link} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="btn btn-primary"
                >
                  View Course
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CourseRecommendations;

