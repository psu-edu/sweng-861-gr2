import React, { useState, useEffect } from 'react';
import { Box, Typography, Card, CardContent, CardActions, Button, CircularProgress, RadioGroup, FormControlLabel, Radio, FormControl } from '@mui/material';
import SideDrawer from './util/SideDrawer';
import { getTodaysQuiz } from '../services/proctor';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function Quiz() {
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');

  useEffect(() => {
    getTodaysQuiz(
      (data) => {
        console.log('Quiz data:', data); // Debugging line
        setQuiz(data);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching today\'s quiz:', error);
        toast.error('Failed to load quiz.');
        setLoading(false);
      }
    );
  }, []);

  const onQuestionSubmit = () => {
    if (!selectedAnswer) {
      toast.error('Please select an answer.');
      return;
    }

    // Handle answer submission logic here

    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer('');
    } else {
      toast.success('Quiz completed!');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!quiz || !quiz.questions || quiz.questions.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Typography variant="h6" color="error">Failed to load quiz.</Typography>
      </Box>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <SideDrawer />
      <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', p: 3 }}>
        <Card sx={{ maxWidth: 600, width: '100%', p: 3, boxShadow: 3, borderRadius: 2 }}>
          <CardContent>
            <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', color: '#1A0F3B', mb: 2 }}>
              {`Question ${currentQuestionIndex + 1}`}
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {currentQuestion.question} {/* Ensure this matches the API response */}
            </Typography>
            <FormControl component="fieldset">
              <RadioGroup
                value={selectedAnswer}
                onChange={(e) => setSelectedAnswer(e.target.value)}
              >
                {currentQuestion.answers.map((answer, index) => (
                  <FormControlLabel
                    key={index}
                    value={answer}
                    control={<Radio />}
                    label={answer}
                  />
                ))}
              </RadioGroup>
            </FormControl>
          </CardContent>
          <CardActions sx={{ justifyContent: 'center' }}>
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
              Submit
            </Button>
          </CardActions>
        </Card>
      </Box>
      <ToastContainer />
    </Box>
  );
}

export default Quiz;
