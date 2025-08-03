// const express = require('express');
// const { exec } = require('child_process');
// const path = require('path');
// const fs = require('fs');
// const TestSession = require('../models/TestSession');
// const User = require('../models/User');
// const authMiddleware = require('../middleware/authMiddleware');

// const router = express.Router();

// // @route   POST /api/start-test
// // @desc    Start a new test session based on user skills
// // @access  Private
// router.post('/start-test', authMiddleware, async (req, res) => {
//   try {
//     const user = await User.findById(req.user.id);
//     const skills = user.skills || [];

//     if (skills.length === 0) {
//       return res.status(400).json({ message: 'No skills found in profile.' });
//     }

//     const pythonScriptPath = path.join(__dirname, '../temp.py');
//     const inputJSON = {
//       extracted_skills: skills
//     };

//     // Write temp input file
//     const inputPath = path.join(__dirname, '../temp_input.json');
//     fs.writeFileSync(inputPath, JSON.stringify(inputJSON));

//     // Run the script
//     const command = `python "${pythonScriptPath}"`;

//     exec(command, async (error, stdout, stderr) => {
//       if (error) {
//         console.error('Python error:', stderr || error.message);
//         return res.status(500).json({ message: 'Test generation failed.' });
//       }

//       const outputPath = path.join(__dirname, '../quiz_bank2.json');
//       if (!fs.existsSync(outputPath)) {
//         return res.status(500).json({ message: 'Quiz output not found.' });
//       }

//       const quizData = JSON.parse(fs.readFileSync(outputPath, 'utf-8'));

//       // Save to DB (with answers)
//       const testSession = new TestSession({
//         user: req.user.id,
//         questions: quizData.questions
//       });

//       await testSession.save();

//       // Return test (without correct answers)
//       const questionsForUser = quizData.questions.map(({ answer, ...q }) => q);

//       res.json({
//         message: 'Test generated.',
//         testId: testSession._id,
//         questions: questionsForUser
//       });
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: 'Server error.' });
//   }
// });

// module.exports = router;
