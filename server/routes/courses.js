const express = require("express");
const router = express.Router();
const fetchCourses = require("../utils/fetchCourses"); // adjust path if still in routes/

router.get("/recommendations", async (req, res) => {
  const skill = req.query.skill;

  if (!skill) {
    return res.status(400).json({ error: "Skill query parameter is required" });
  }

  try {
    const courses = await fetchCourses(skill);
    res.status(200).json({ skill, courses });
  } catch (err) {
    console.error("Error fetching courses:", err.message);
    res.status(500).json({ error: "Failed to fetch courses" });
  }
});

module.exports = router;
