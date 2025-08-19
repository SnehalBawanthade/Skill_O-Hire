// routes/application.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const Application = require('../models/Application');
const Job = require('../models/Job');
const authMiddleware = require('../middleware/authMiddleware');

// Ensure upload directory exists
const resumesDir = path.join(__dirname, '..', 'uploads', 'resumes');
fs.mkdirSync(resumesDir, { recursive: true });

// Multer storage → save resumes to disk
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, resumesDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.pdf';
    const base = path.basename(file.originalname, ext).replace(/[^\w\-]+/g, '_');
    const uid = req.user?.id || 'anon';
    cb(null, `${Date.now()}_${uid}_${base}${ext}`);
  },
});

// Accept only PDF/DOC/DOCX
const fileFilter = (req, file, cb) => {
  const allowed = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  if (allowed.includes(file.mimetype)) return cb(null, true);
  cb(new Error('Only PDF or DOC/DOCX files are allowed'));
};

// Multer setup
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

/**
 * POST /api/applications/apply
 */
router.post('/apply', authMiddleware, upload.single('resume'), async (req, res) => {
  try {
    if (req.user.role !== 'seeker') {
      return res.status(403).json({ message: 'Only seekers can apply to jobs.' });
    }

    const { jobId, coverLetter } = req.body;
    if (!jobId) return res.status(400).json({ message: 'jobId is required.' });

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found.' });

    if (!req.file) return res.status(400).json({ message: 'Resume file is required.' });

    // Build public URL with server full address
    const serverUrl = `${req.protocol}://${req.get('host')}`;
    const publicUrl = `${serverUrl}/uploads/resumes/${path.basename(req.file.path)}`;

    const application = await Application.create({
      applicant: req.user.id,
      job: jobId,
      resumeUrl: publicUrl, // full URL
      originalName: req.file.originalname,
      contentType: req.file.mimetype,
      size: req.file.size,
      coverLetter: coverLetter || '',
    });

    res.status(201).json({ message: 'Application submitted', application });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'You already applied to this job.' });
    }
    console.error('Apply error:', err);
    res.status(500).json({ message: 'Server error submitting application.' });
  }
});

/**
 * GET /api/applications/my
 */
router.get('/my', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'seeker') {
      return res.status(403).json({ message: 'Only seekers can view their applications.' });
    }

    const apps = await Application.find({ applicant: req.user.id })
      .populate('job')
      .sort({ createdAt: -1 });

    res.json(apps); // URLs are already full URLs
  } catch (err) {
    console.error('My apps error:', err);
    res.status(500).json({ message: 'Server error fetching applications.' });
  }
});

/**
 * GET /api/applications/job/:jobId/applicants
 */
router.get('/job/:jobId/applicants', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'provider') {
      return res.status(403).json({ message: 'Only providers can view applicants.' });
    }

    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found.' });

    if (job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only view applicants for your own job.' });
    }

    const apps = await Application.find({ job: job._id })
      .populate('applicant', 'name email')
      .sort({ createdAt: -1 });

    res.json(apps); // URLs are already full URLs
  } catch (err) {
    console.error('Applicants error:', err);
    res.status(500).json({ message: 'Server error fetching applicants.' });
  }
});

module.exports = router;
