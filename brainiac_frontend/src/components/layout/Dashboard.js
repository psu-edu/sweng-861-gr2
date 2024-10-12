import React from 'react';
import { Typography, Box } from '@mui/material';
import SideDrawer from '../util/SideDrawer';

function Dashboard() {
  return (
    <Box sx={{ display: 'flex' }}>
      <SideDrawer />
      <Box sx={{ flexGrow: 1, p: 3, mt: 8 }}>
        <Typography variant="h4" component="h1" sx={{ mb: 2, fontWeight: 'bold', color: '#1A0F3B' }}>
          Daily Quiz
        </Typography>
        {/* Main content goes here */}
      </Box>
    </Box>
  );
}

export default Dashboard;
