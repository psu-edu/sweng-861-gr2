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
        setQuiz(data.quiz);
        fetchQuestion();
      },
      (error) => {
        console.error('Error fetching today\'s quiz:', error);
        toast.error('Failed to load quiz.');
        setLoading(false);
      }
    );
  }, [proctor, navigate]);

  const fetchQuestion = () => {
    getQuestion(
      (data) => {
        console.log(data)
        setCurrentQuestion(data.question);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching question:', error);
        toast.error('Failed to load question.');
        setLoading(false);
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

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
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
        <Card sx={{ mb: 3, boxShadow: 3, borderRadius: 2 }}>
          <CardContent>
            <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', color: '#1A0F3B', mb: 2 }}>
              {`Question ${currentQuestion.questionNum}`}
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {currentQuestion.question}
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
