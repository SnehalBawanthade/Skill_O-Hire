const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const { GoogleGenerativeAI } = require("@google/generative-ai");

require("dotenv").config();

const router = express.Router();

// 🔹 File upload setup
const upload = multer({ storage: multer.memoryStorage() });

// 🔹 Gemini AI setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// 🔹 ATS Check Route
router.post("/check", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Resume file is required" });
    }

    const jobDescription = req.body.jobDescription || "";
    const pdfBuffer = req.file.buffer;

    // Extract text from PDF
    const resumeData = await pdfParse(pdfBuffer);
    const resumeText = resumeData.text;

    // Prepare prompt for Gemini
    const prompt = `
Analyze this resume against the job description and return JSON with these keys:
- ats_score (percentage match)
- missing_keywords (list)
- resume_evaluation (dict with 16 criteria)
- keyword_comparison (dict with job_desc_keywords, resume_keywords, missing_keywords)

Resume:
${resumeText}

Job Description:
${jobDescription}
    `;

    // Call Gemini
    const result = await model.generateContent(prompt);
    const responseText = await result.response.text();

    // ✅ Parse the JSON string before sending
    let atsData;
    try {
      // Clean Gemini response from ```json ``` formatting
      const cleanedResponse = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
      atsData = JSON.parse(cleanedResponse);
    } catch (err) {
      console.error("Failed to parse Gemini response:", err);
      return res.status(500).json({ 
        error: "Failed to parse Gemini response", 
        rawResponse: responseText 
      });
    }

    res.json({ success: true, data: atsData });
  } catch (error) {
    console.error("ATS Checker Error:", error);
    res.status(500).json({ error: "Something went wrong", details: error.message });
  }
});

module.exports = router;
