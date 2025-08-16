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

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Recommended Courses for "{selectedSkill}"</h2>

      {skills.length > 1 && (
        <select
          className="mb-4 border rounded px-2 py-1"
          value={selectedSkill}
          onChange={(e) => setSelectedSkill(e.target.value)}
        >
          {skills.map((skill, index) => (
            <option key={index} value={skill}>
              {skill}
            </option>
          ))}
        </select>
      )}

      {loading ? (
        <p>Loading courses...</p>
      ) : courses.length === 0 ? (
        <p>No courses found.</p>
      ) : (
        <ul className="space-y-2">
          {courses.map((course, i) => (
            <li key={i} className="border p-3 rounded-lg shadow hover:bg-gray-50">
              <a href={course.link} target="_blank" rel="noopener noreferrer" className="text-blue-600 font-medium">
                {course.title}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CourseRecommendations;
