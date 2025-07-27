// server/routes/upload.js
const express = require('express');
const multer = require('multer');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Storage config
const uploadFolder = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadFolder),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const upload = multer({ storage });

// @route   POST /api/upload-resume
// @desc    Upload resume and extract skills
// @access  Private
router.post('/upload-resume', authMiddleware, upload.single('resume'), async (req, res) => {
  try {
    const filePath = req.file.path;
    const pythonScriptPath = path.join(__dirname, '../skills_extracted.py');

    exec(`python ${pythonScriptPath} "${filePath}"`, async (error, stdout, stderr) => {
      if (error) {
        console.error('Python error:', stderr || error.message);
        return res.status(500).json({ message: 'Skill extraction failed.' });
      }

      let skillsJSON;
      try {
        skillsJSON = JSON.parse(stdout);
      } catch (err) {
        console.error('JSON parse error:', stdout);
        return res.status(500).json({ message: 'Invalid response from Python script.' });
      }

      // Handle error from python script
      if (typeof skillsJSON === 'object' && !Array.isArray(skillsJSON) && skillsJSON.error) {
        return res.status(500).json({ message: skillsJSON.error });
      }

      // Expect skillsJSON to be an array of skills
      if (!Array.isArray(skillsJSON)) {
        return res.status(500).json({ message: 'Unexpected output format from Python script.' });
      }

      const extractedSkills = skillsJSON;

      // Update MongoDB user with extracted skills
      await User.findByIdAndUpdate(req.user.id, {
        $set: { skills: extractedSkills }
      });

      res.json({ message: 'Resume uploaded and skills extracted.', skills: extractedSkills });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
