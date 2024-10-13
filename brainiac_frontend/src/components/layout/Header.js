import React from 'react';
import { LightbulbRounded } from '@mui/icons-material';
import { AppBar, Toolbar, Typography, Box } from '@mui/material';

function Header() {
  return (
    <AppBar
      data-testid="header"
      position="fixed"
      sx={{
        backgroundImage: 'linear-gradient(to right, #000000 0%, #2910BC 100%)',
        boxShadow: '0 4px 10px rgba(0, 0, 0, 0.3)',
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', px: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <LightbulbRounded sx={{ color: '#e3d94f', fontSize: 30 }} />
          <Typography
            component="div"
            sx={{ fontSize: 28, fontWeight: 'bold', ml: 1, color: '#FFFFFF' }}
            variant="h6"
          >
            Brainiac
          </Typography>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Header;