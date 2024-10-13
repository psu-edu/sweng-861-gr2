import React, { useState, useEffect } from 'react';
import { Box, Typography, Card, CardContent, Button, CircularProgress, RadioGroup, FormControlLabel, Radio, FormControl } from '@mui/material';
import SideDrawer from './util/SideDrawer';
import { beginQuiz, getQuestion, answerQuestion } from '../services/proctor';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useLocation, useNavigate } from 'react-router-dom';

function Quiz() {
  const location = useLocation();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [proctor, setProctor] = useState(location.state?.proctor || null);

  useEffect(() => {
    /* if (!proctor) {
      toast.error('Proctor data is missing.');
      navigate('/dashboard');
      return;
    } */

    beginQuiz(
      (data) => {
        setProctor(data.proctor);
        setQuiz(data.quiz);
        if (data.proctor.state === 'In Progress') {
          fetchQuestion();
        } else {
          setLoading(false);
        }
      },
      (error) => {
        console.error('Error fetching today\'s quiz:', error);
        toast.error('Failed to load quiz.');
        setLoading(false);
      }
    );
  }, [navigate]);

  const fetchQuestion = () => {
    getQuestion(
      (data) => {
        setProctor(data.proctor);
        setCurrentQuestion(data.question);
        setLoading(false);
      },
      (error) => {
        if (error.response.data.proctor.state === 'Complete') {
          setProctor(error.response.data.proctor);
        } else {
          console.error('Error fetching question:', error);
          toast.error('Failed to load question.');
          setLoading(false);
        }
        
      }
    );
  };

  const handleAnswerChange = (answer) => {
    setSelectedAnswer(answer);
  };

  const onQuestionSubmit = () => {
    if (!selectedAnswer) {
      toast.error('Please select an answer.');
      return;
    }

    answerQuestion(
      currentQuestion._id,
      selectedAnswer,
      (response) => {
        console.log('Answer submitted:', response);
        setProctor(response.proctor);
        if (response.answer.correct) {
          toast.success('Correct!')
        } else {
          toast.warn('Wrong Answer!')
        }
        if (response.answer.questionsRemaining > 0) {
          setSelectedAnswer('');
          fetchQuestion();
        } else {
          toast.success('Quiz completed!');
        }
      },
      (error) => {
        console.error('Error submitting answer:', error);
        toast.error('Failed to submit answer.');
      }
    );
  };

  const onClickMyLeaderboard = () => {
    navigate('/leaderboard')
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (proctor.state === 'Complete') {
    return (
      <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <SideDrawer />
      <Box sx={{ flexGrow: 1, p: 3, overflowY: 'auto', mt: 8 }}>
        <Card sx={{ mb: 3, boxShadow: 3, borderRadius: 2, background: '#1A0F3B', color: 'white' }}>
          <CardContent>
            <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', color: 'white', mb: 2 }}>
              Today's Trivia Quiz
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              <div>Category: {quiz.category}</div>
              <div>Status: {proctor.state}</div>
              <div>Score: {proctor.currentScore}</div>
            </Typography>
          </CardContent>
        </Card>
        <Card sx={{ mb: 3, boxShadow: 3, borderRadius: 2 }}>
          <CardContent>
            <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', color: '#1A0F3B', mb: 0 }}>
              Quiz Completed! Check your leaderboard for high scores!
            </Typography>
          </CardContent>
        </Card>
        <Button
          size="large"
          onClick={onClickMyLeaderboard}
          variant="contained"
          sx={{
            backgroundColor: '#1A0F3B',
            color: '#FFFFFF',
            '&:hover': {
              backgroundColor: '#0F0A1E',
            },
          }}
        >
          My Leaderboard
        </Button>
      </Box>
      <ToastContainer />
    </Box>
    )
  }

  if (!currentQuestion) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Typography variant="h6" color="error">Failed to load question.</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <SideDrawer />
      <Box sx={{ flexGrow: 1, p: 3, overflowY: 'auto', mt: 8 }}>
        <Card sx={{ mb: 3, boxShadow: 3, borderRadius: 2, background: '#1A0F3B', color: 'white' }}>
          <CardContent>
            <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', color: 'white', mb: 2 }}>
              Today's Trivia Quiz
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              <div>Category: {quiz.category}</div>
              <div>Status: {proctor.state}</div>
              <div>Score: {proctor.currentScore}</div>
            </Typography>
          </CardContent>
        </Card>
        <Card sx={{ mb: 3, boxShadow: 3, borderRadius: 2 }}>
          <CardContent>
            <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', color: '#1A0F3B', mb: 2 }}>
              {`Question ${currentQuestion.questionNum}`}
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              <div style={{fontWeight: 'bold'}}>{`Category: ${currentQuestion.category}`}</div>
              <div style={{fontWeight: 'bold'}}>{`Difficulty: ${currentQuestion.difficulty}`}</div>
              <div>{currentQuestion.question}</div>
            </Typography>
            <FormControl component="fieldset">
              <RadioGroup
                value={selectedAnswer}
                onChange={(e) => handleAnswerChange(e.target.value)}
              >
                {currentQuestion.answers.map((answer, idx) => (
                  <FormControlLabel
                    key={idx}
                    value={answer}
                    control={<Radio />}
                    label={answer}
                  />
                ))}
              </RadioGroup>
            </FormControl>
          </CardContent>
        </Card>
        <Button
          size="large"
          onClick={onQuestionSubmit}
          variant="contained"
          sx={{
            backgroundColor: '#1A0F3B',
            color: '#FFFFFF',
            '&:hover': {
              backgroundColor: '#0F0A1E',
            },
          }}
        >
          Submit Answer
        </Button>
      </Box>
      <ToastContainer />
    </Box>
  );
}

export default Quiz;
