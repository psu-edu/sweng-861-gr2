import React, { useState, useEffect } from 'react';
import { Box, Typography, Card, CardContent, Button, CircularProgress, RadioGroup, FormControlLabel, Radio, FormControl } from '@mui/material';
import SideDrawer from './util/SideDrawer';
import { getTodaysQuiz, answerQuestion } from '../services/proctor';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function Quiz() {
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [proctor, setProctor] = useState(null); // Assuming you have a proctor state

  useEffect(() => {
    getTodaysQuiz(
      (data) => {
        console.log('Quiz data:', data); // Debugging line
        setQuiz(data.quiz);
        setProctor(data); // Assuming proctor data is returned
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching today\'s quiz:', error);
        toast.error('Failed to load quiz.');
        setLoading(false);
      }
    );
  }, []);

  const handleAnswerChange = (questionId, answer) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [questionId]: answer,
    });
  };

  const onQuizSubmit = () => {
    let allSuccessful = true;

    Object.entries(selectedAnswers).forEach(([questionId, answer]) => {
      answerQuestion(
        proctor,
        questionId,
        answer,
        (response) => {
          console.log('Answer submitted:', response);
        },
        (error) => {
          console.error('Error submitting answer:', error);
          toast.error('Failed to submit answer.');
          allSuccessful = false;
        }
      );
    });

    if (allSuccessful) {
      toast.success('Quiz submitted successfully!');
    } else {
      toast.error('Some answers failed to submit.');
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

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <SideDrawer />
      <Box sx={{ flexGrow: 1, p: 3, overflowY: 'auto', mt: 8 }}>
        {quiz.questions.map((question, index) => (
          <Card key={question._id} sx={{ mb: 3, boxShadow: 3, borderRadius: 2 }}>
            <CardContent>
              <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', color: '#1A0F3B', mb: 2 }}>
                {`Question ${index + 1}`}
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>
                {question.question}
              </Typography>
              <FormControl component="fieldset">
                <RadioGroup
                  value={selectedAnswers[question._id] || ''}
                  onChange={(e) => handleAnswerChange(question._id, e.target.value)}
                >
                  {question.answers.map((answer, idx) => (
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
        ))}
        <Button
          size="large"
          onClick={onQuizSubmit}
          variant="contained"
          sx={{
            backgroundColor: '#1A0F3B',
            color: '#FFFFFF',
            '&:hover': {
              backgroundColor: '#0F0A1E',
            },
          }}
        >
          Submit Quiz
        </Button>
      </Box>
      <ToastContainer />
    </Box>
  );
}

export default Quiz;
