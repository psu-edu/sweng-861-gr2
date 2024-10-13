import React, { useEffect, useState } from 'react';
import { Typography, Box, Button, Card, CardContent, CardActions } from '@mui/material';
import SideDrawer from './SideDrawer';
import {useNavigate } from 'react-router-dom';
import { useUser } from './UserContext';
import { getTodaysQuiz } from '../../services/proctor';

function Quiz() {

    // const { quiz } = useLocation().state;
    // Use the quiz data here
      const onQuestionSubmit = ()=>{

      }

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
                    Question 1
                  </Typography>
                  <Button size="small" onClick={onQuestionSubmit} variant="contained">
                    Submit
                  </Button>
                </CardContent>
              </Card>

          </Box>
        </Box>
      )
    };


export default Quiz;

