// QuizPage.js
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function QuizPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quizData, setQuizData] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/quiz/${quizId}`);
        const data = await res.json();

        if (res.ok && Array.isArray(data.questions)) {
          setQuizData(data);
          setSelectedAnswers(new Array(data.questions.length).fill(null));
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

  const handleOptionSelect = (optionIndex) => {
    const updated = [...selectedAnswers];
    updated[currentIndex] = optionIndex;
    setSelectedAnswers(updated);
  };

  const handleNext = () => {
    if (currentIndex < quizData.questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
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

  if (loading) return <p>Loading quiz...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!quizData) return null;

  const currentQuestion = quizData.questions[currentIndex];

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', textAlign: 'left' }}>
      <h2>Quiz: {quizData.metadata?.topics_covered?.join(', ')}</h2>
      <h3>
        Question {currentIndex + 1} of {quizData.questions.length}
      </h3>
      <p>{currentQuestion.question}</p>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {currentQuestion.options.map((opt, i) => (
          <li key={i}>
            <label>
              <input
                type="radio"
                name={`question-${currentIndex}`}
                value={i}
                checked={selectedAnswers[currentIndex] === i}
                onChange={() => handleOptionSelect(i)}
              />
              {opt}
            </label>
          </li>
        ))}
      </ul>
      <div style={{ marginTop: '1rem' }}>
        {currentIndex < quizData.questions.length - 1 ? (
          <button onClick={handleNext} disabled={selectedAnswers[currentIndex] === null}>
            Next
          </button>
        ) : (
          <button onClick={handleSubmit} disabled={selectedAnswers.includes(null)}>
            Submit Quiz
          </button>
        )}
      </div>
    </div>
  );
}

export default QuizPage;
