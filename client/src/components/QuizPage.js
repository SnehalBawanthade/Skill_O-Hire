// QuizPage.js
import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function QuizPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quizData, setQuizData] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [animKey, setAnimKey] = useState(0);

  const user = JSON.parse(localStorage.getItem('user'));

  // 45 seconds per question by default
  const secondsPerQuestion = 45;

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/quiz/${quizId}`);
        const data = await res.json();

        if (res.ok && Array.isArray(data.questions)) {
          setQuizData(data);
          setSelectedAnswers(new Array(data.questions.length).fill(null));
          setSecondsLeft(secondsPerQuestion);
        } else {
          setError(data.error || 'Failed to load quiz.');
        }
      } catch (err) {
        console.error(err);
        setError('Server error while loading quiz.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [quizId]);

  // Timer effect
  useEffect(() => {
    if (!quizData) return;
    if (secondsLeft <= 0) {
      // Auto advance or submit if last
      if (currentIndex < quizData.questions.length - 1) {
        handleNext();
      }
      return;
    }

    const t = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, quizData, currentIndex]);

  const handleOptionSelect = (optionIndex) => {
    const updated = [...selectedAnswers];
    updated[currentIndex] = optionIndex;
    setSelectedAnswers(updated);
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setSecondsLeft(secondsPerQuestion);
      setAnimKey(animKey + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < quizData.questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSecondsLeft(secondsPerQuestion);
      setAnimKey(animKey + 1);
    }
  };

  const handleJumpTo = (index) => {
    setCurrentIndex(index);
    setSecondsLeft(secondsPerQuestion);
    setAnimKey(animKey + 1);
  };

  const handleSubmit = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/quiz/submit-quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user._id,
          testSessionId: quizId,
          answers: selectedAnswers.map((selected, index) => ({
            questionIndex: index,
            selected,
          })),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        alert(`Submitted! Your score: ${data.score}/${data.totalQuestions}`);
        navigate('/');
      } else {
        setError(data.error || 'Failed to submit quiz.');
      }
    } catch (err) {
      console.error(err);
      setError('Server error while submitting quiz.');
    }
  };

  const progress = useMemo(() => {
    if (!quizData) return 0;
    return ((currentIndex + 1) / quizData.questions.length) * 100;
  }, [quizData, currentIndex]);

  if (loading) return (
    <div className="loading">
      <div className="spinner"></div>
      <span>Loading quiz...</span>
    </div>
  );
  
  if (error) return (
    <div className="welcome-section">
      <div className="status-message status-error">{error}</div>
    </div>
  );
  
  if (!quizData) return null;

  const currentQuestion = quizData.questions[currentIndex];

  return (
    <div className="container">
      <div className="welcome-section" style={{ textAlign: 'center' }}>
        <h2 className="welcome-title">Skills Assessment</h2>
        <p className="welcome-subtitle">
          {quizData.metadata?.topics_covered?.join(', ')}
        </p>
        
        <div className="progress-container">
          <div className="progress-bar" style={{ width: `${progress}%` }}></div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p>Question {currentIndex + 1} of {quizData.questions.length}</p>
          <p><strong>Time Left:</strong> {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}</p>
        </div>

        {/* Question Dots */}
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '8px' }}>
          {quizData.questions.map((_, idx) => {
            const isAnswered = selectedAnswers[idx] !== null;
            const isActive = idx === currentIndex;
            return (
              <button
                key={idx}
                onClick={() => handleJumpTo(idx)}
                className="btn btn-outline btn-sm"
                style={{
                  borderColor: isActive ? 'var(--primary-color)' : isAnswered ? 'var(--success-color)' : 'var(--border-color)',
                  color: isActive ? 'var(--primary-color)' : isAnswered ? 'var(--success-color)' : 'var(--text-secondary)'
                }}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div key={animKey} className="quiz-container" style={{ animation: 'slideIn 0.3s ease' }}>
        <div className="question-card">
          <h3 className="question-text">{currentQuestion.question}</h3>
          
          <ul className="options-list">
            {currentQuestion.options.map((opt, i) => (
              <li key={i} className="option-item">
                <button
                  className={`option-button ${selectedAnswers[currentIndex] === i ? 'selected' : ''}`}
                  onClick={() => handleOptionSelect(i)}
                >
                  {opt}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="card-actions" style={{ justifyContent: 'space-between' }}>
          <button 
            onClick={handlePrev} 
            disabled={currentIndex === 0}
            className="btn btn-outline"
          >
            Previous
          </button>

          {currentIndex < quizData.questions.length - 1 ? (
            <button 
              onClick={handleNext} 
              disabled={selectedAnswers[currentIndex] === null}
              className="btn btn-primary"
            >
              Next
            </button>
          ) : (
            <button 
              onClick={handleSubmit} 
              disabled={selectedAnswers.includes(null)}
              className="btn btn-success btn-lg"
            >
              Submit Quiz
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default QuizPage;
