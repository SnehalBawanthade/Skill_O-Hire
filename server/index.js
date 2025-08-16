const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// 🔹 Import your auth routes
const authRoutes = require('./routes/authRoutes');
const authMiddleware = require('./middleware/authMiddleware');
const uploadRoute = require('./routes/upload');
const quizRoutes = require('./routes/quiz');
const courseRoutes = require("./routes/courses");
const jobRoutes = require('./routes/jobs');
const externalJobsRoutes = require('./routes/externalJobs');
const atsRoutes = require('./routes/atsRoutes');


// 🔹 Use the route
app.use('/api', authRoutes);
app.use('/api', uploadRoute);
app.use('/api/quiz', quizRoutes);
app.use("/api/courses", courseRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/jobs', externalJobsRoutes);
app.use('/api/ats', atsRoutes);



// ✅ MongoDB connection
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => console.error(err));

// 🔹 Optional test route
app.get('/api/test', (req, res) => {
  res.json({ message: "Backend is working!" });
});
app.get('/api/protected', authMiddleware, (req, res) => {
  res.json({ message: `Welcome ${req.user.id}, you have role ${req.user.role}` });
});
