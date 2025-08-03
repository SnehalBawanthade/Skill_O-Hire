const express = require("express");
const router = express.Router();
const { spawn } = require("child_process");
const User = require("../models/User");
const TestSession = require("../models/TestSession");


// ✅ GET /api/quiz/:quizId → Fetch quiz details
router.get("/:quizId", async (req, res) => {
  try {
    const { quizId } = req.params;

    const session = await TestSession.findById(quizId);
    if (!session) {
      return res.status(404).json({ error: "Quiz not found" });
    }

    return res.status(200).json({
      questions: session.questions,
      metadata: {
        topics_covered: session.questions.map(q => q.topic).filter((v, i, a) => a.indexOf(v) === i),
        total_questions: session.questions.length
      }
    });
  } catch (err) {
    console.error("Error fetching quiz:", err);
    return res.status(500).json({ error: "Server error while fetching quiz" });
  }
});


// ✅ POST /generate-quiz → Generate quiz from Python
router.post("/generate-quiz", async (req, res) => {
  try {
    const userId = req.body.userId;
    if (!userId) return res.status(400).json({ error: "User ID required" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const skills = user.skills || [];
    if (skills.length === 0)
      return res.status(400).json({ error: "User has no skills to generate quiz" });

    const pythonProcess = spawn("python", ["./temp.py"]);
    let result = "";
    let error = "";

    pythonProcess.stdout.on("data", (data) => {
      result += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
      error += data.toString();
    });

    pythonProcess.on("close", async (code) => {
      if (code !== 0) {
        console.error("Python stdout result:", result);
        console.error("Python script error:", error);
        return res.status(500).json({ error: "Failed to generate quiz" });
      }

      try {
        const quizData = JSON.parse(result);
        if (!Array.isArray(quizData.questions)) {
          return res.status(500).json({ error: "Quiz questions missing or invalid" });
        }

        const quiz = new TestSession({
          user: user._id,
          questions: quizData.questions,
          status: "in-progress",
          startedAt: new Date()
        });

        await quiz.save();

        return res.status(200).json({
          message: "Quiz generated",
          quizId: quiz._id,
          questions: quizData.questions
        });
      } catch (parseError) {
        console.error("JSON parse error:", parseError);
        return res.status(500).json({ error: "Invalid quiz data format" });
      }
    });

    // 🔥 Only include first 3 skills for faster dev testing
    pythonProcess.stdin.write(JSON.stringify({ skills: skills.slice(0, 3) }));
    pythonProcess.stdin.end();

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


// ✅ POST /submit-quiz → Updated answer checking logic
router.post("/submit-quiz", async (req, res) => {
  try {
    const { userId, testSessionId, answers } = req.body;

    if (!userId || !testSessionId || !Array.isArray(answers)) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const session = await TestSession.findById(testSessionId);
    if (!session || session.user.toString() !== userId) {
      return res.status(404).json({ error: "Test session not found or unauthorized" });
    }

    if (session.status === "completed") {
      return res.status(400).json({ error: "Test already completed" });
    }

    // ✅ Evaluate score (convert selected index to letter)
    let correct = 0;
    answers.forEach(({ questionIndex, selected }) => {
      const question = session.questions[questionIndex];
      const selectedLetter = ["A", "B", "C", "D"][parseInt(selected)];

      if (question && selectedLetter === question.answer) {
        correct++;
      }
    });

    const score = correct;

    session.answers = answers;
    session.score = score;
    session.status = "completed";
    session.completedAt = new Date();

    await session.save();

    return res.status(200).json({
      message: "Test submitted successfully",
      score,
      totalQuestions: session.questions.length,
      correctAnswers: correct
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while submitting quiz" });
  }
});

// ✅ GET /api/quiz/latest-score/:userId
router.get("/latest-score/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const latestSession = await TestSession.findOne({
      user: userId,
      status: "completed"
    })
      .sort({ completedAt: -1 });

    if (!latestSession) {
      return res.status(200).json({ score: null, totalQuestions: null });
    }

    return res.status(200).json({
      score: latestSession.score,
      totalQuestions: latestSession.questions.length,
      completedAt: latestSession.completedAt,
    });
  } catch (err) {
    console.error("Error fetching latest score:", err);
    res.status(500).json({ error: "Server error" });
  }
});


module.exports = router;
