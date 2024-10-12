// Dashboard.js
import React from 'react';
import { Typography, Box } from '@mui/material';
import { useUser } from '../util/UserContext';

function Dashboard() {
  const { user } = useUser();

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1">
        Daily Quiz
      </Typography>
      {user && (
        <Typography variant="h6">
          Welcome, {user.name}!
        </Typography>
      )}
    </Box>
  );
}

export default Dashboard;
