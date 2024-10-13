import React, { useEffect, useState } from 'react';
import { Typography, Box, Button, Card, CardContent, CardActions } from '@mui/material';
import SideDrawer from '../util/SideDrawer';
import {useNavigate } from 'react-router-dom';
import { useUser } from '../util/UserContext';
import { getTodaysQuiz } from '../../services/proctor';

function Dashboard() {

  const { user } = useUser();
  const navigate = useNavigate(); 

  const startQuizButtonCLicked =  () => {
    navigate('/quiz')
  }

  // const startQuizButtonCLicked = async () => {
    // try {
    //   const todaysQuiz = await getTodaysQuiz();
    //   // Check if a quiz was retrieved successfully??
    //   if (todaysQuiz) {
    //     // Navigate to the `/quiz` route and pass the quiz data as props
    //     navigate('/quiz', { state: { Quiz: todaysQuiz } });
    //   } else {
    //     // Handle the case where no quiz is found
    //     console.error('Error fetching today\'s quiz');
    //   }
    // } catch (error) {
    //   console.error('Error fetching today\'s quiz:', error);
    // }
  // };

  
  return (
        <Box sx={{ display: 'flex' }}>
          <SideDrawer />
          <Box sx={{ flexGrow: 1, p: 3, mt: 8 }}>
            <Typography variant="h4" component="h1" sx={{ mb: 2, fontWeight: 'bold', color: '#1A0F3B' }}>
              Daily Quiz
            </Typography>
                  <Card variant="outlined" sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h5" component="div">
                    Start Your Daily Trivia Quiz!
                  </Typography>
                  <Typography variant="body2">
                    Answer today's questions to challange your knowledge.
                  </Typography>
                </CardContent>
                <CardActions>
                  <Button size="small" onClick={startQuizButtonCLicked} variant="contained">
                    Start Quiz
                  </Button>
                </CardActions>
              </Card>

          </Box>
        </Box>
      )
    };


export default Dashboard;

