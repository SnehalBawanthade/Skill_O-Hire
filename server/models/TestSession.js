const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: String,
  options: [String],
  answer: String, // correct answer (server only)
  topic: String,
  difficulty: String,
  time_limit: Number
});

const submittedAnswerSchema = new mongoose.Schema({
  questionIndex: Number,
  selected: String
});

const testSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  questions: [questionSchema],
  answers: [submittedAnswerSchema],
  score: Number,
  startedAt: { type: Date, default: Date.now },
  completedAt: Date,
  status: { type: String, enum: ['in-progress', 'completed'], default: 'in-progress' }
});

module.exports = mongoose.model('TestSession', testSessionSchema);
