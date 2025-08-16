// routes/jobs.js
const express = require('express');
const router = express.Router();
const Job = require('../models/Job'); // we will create this model

// POST a new job
router.post('/post', async (req, res) => {
  try {
    const { title, company, location, description, postedBy } = req.body;

    if (!title || !company || !location || !description || !postedBy) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const newJob = new Job({ title, company, location, description, postedBy });
    await newJob.save();

    res.status(201).json({ message: 'Job posted successfully!', job: newJob });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while posting job.' });
  }
});

// GET all jobs
router.get('/', async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching jobs.' });
  }
});

module.exports = router;
