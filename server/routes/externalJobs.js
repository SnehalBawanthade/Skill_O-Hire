// server/routes/externalJobs.js
const express = require('express');
const router = express.Router();
const axios = require('axios');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const SERPAPI_KEY = process.env.SERPAPI_KEY; // put this in your .env

// Normalize a SerpApi job item into a consistent shape
function normalizeJob(job, matchedSkill) {
  const applyLink =
    (Array.isArray(job.apply_options) && job.apply_options[0]?.link) ||
    job.link ||
    null;

  return {
    title: job.title || '',
    company: job.company_name || '',
    location: job.location || '',
    applyLink,
    source: 'Google Jobs via SerpApi',
    matchedSkill,
  };
}

router.get('/external', authMiddleware, async (req, res) => {
  try {
    if (!SERPAPI_KEY) {
      return res.status(500).json({ message: 'Missing SERPAPI_KEY in environment.' });
    }

    const userId = req.user.id;
    const user = await User.findById(userId);

    // Allow override via query for testing: ?skills=React,Node&location=India
    const location = (req.query.location || 'India').trim();
    let skills = [];

    if (req.query.skills) {
      skills = req.query.skills.split(',').map(s => s.trim()).filter(Boolean);
    } else if (user?.skills?.length) {
      skills = user.skills;
    }

    if (!skills.length) {
      return res.status(404).json({ message: 'No skills found for this user.' });
    }

    // To avoid hitting rate limits, cap to first 3–5 skills
    const skillsUsed = skills.slice(0, 3);

    // Fetch in parallel
    const results = await Promise.all(
      skillsUsed.map(async (skill) => {
        const q = `${skill} jobs in ${location}`;
        const { data } = await axios.get('https://serpapi.com/search.json', {
          params: {
            engine: 'google_jobs',
            q,
            hl: 'en',
            api_key: SERPAPI_KEY,
          },
        });

        const jobs = Array.isArray(data?.jobs_results) ? data.jobs_results : [];
        return jobs.map(j => normalizeJob(j, skill));
      })
    );

    // Flatten and dedupe by (title + company), case-insensitive
    const flat = results.flat();
    const seen = new Map();
    for (const job of flat) {
      const key = `${job.title.toLowerCase()}|${job.company.toLowerCase()}`;
      if (!seen.has(key)) seen.set(key, job);
    }
    const deduped = Array.from(seen.values()).slice(0, 30);

    return res.json({
      location,
      skillsUsed,
      count: deduped.length,
      jobs: deduped,
    });
  } catch (err) {
    console.error('External jobs error:', err?.response?.data || err.message);
    return res.status(500).json({ message: 'Failed to fetch jobs' });
  }
});

module.exports = router;
