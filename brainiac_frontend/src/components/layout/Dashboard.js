import React from 'react';
import { Typography, Box, Button, Card, CardContent, CardActions, CardMedia } from '@mui/material';
import SideDrawer from '../util/SideDrawer';
import { useNavigate } from 'react-router-dom';
import quiz from '../../images/quiz.png';
import { beginQuiz } from '../services/proctor'; // Import the beginQuiz function
import { useUser } from '../util/UserContext'; // Assuming you have a UserContext

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useUser(); // Get the user from context

  const startQuizButtonClicked = () => {
    if (!user) {
      console.error('User not logged in');
      return;
    }

    beginQuiz(
      user._id,
      'quizId', // Replace with the actual quiz ID
      (data) => {
        console.log('Quiz started:', data);
        navigate('/quiz', { state: { proctor: data } });
      },
      (error) => {
        console.error('Error starting quiz:', error);
      }
    );
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <SideDrawer />
      <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Card variant="outlined" sx={{ maxWidth: 800, textAlign: 'center', boxShadow: 3 }}>
          <CardMedia
            component="img"
            height="300"
            image={quiz}
            alt="Quiz Time"
          />
          <CardContent>
            <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: '#1A0F3B' }}>
              Start Your Daily Trivia Quiz!
            </Typography>
            <Typography variant="body1" sx={{ mt: 2, color: '#555' }}>
              Answer today's questions to challenge your knowledge.
            </Typography>
          </CardContent>
          <CardActions sx={{ justifyContent: 'center' }}>
            <Button
              size="large"
              onClick={startQuizButtonClicked}
              variant="contained"
              sx={{
                backgroundColor: '#1A0F3B',
                color: '#FFFFFF',
                '&:hover': {
                  backgroundColor: '#0F0A1E',
                },
              }}
            >
              Start Quiz
            </Button>
          </CardActions>
        </Card>
      </Box>
    </Box>
  );
}

export default Dashboard;
