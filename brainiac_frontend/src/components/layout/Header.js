import React from 'react';
import { AccountCircle, DarkMode, Help, LightbulbRounded, Notifications } from '@mui/icons-material';
import { AppBar, IconButton, Toolbar, Typography, Box } from '@mui/material';

function Header() {
  const disabledStyle = {
    opacity: 0.8,
    color: '#FFFFFF'
  };

  return (
    <AppBar
      data-testid="header"
      position="static"
      sx={{
        backgroundImage: `linear-gradient(to right, #000000 0 15%, #2910BC 20% 100%)`
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <LightbulbRounded sx={{ color: '#e3d94f' }} />
          <Typography component="div" sx={{ fontSize: 25, fontWeight: 'bold', ml: 1 }} variant="h6">
            Brainiac
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton disabled aria-label="Dark Mode" size="large" sx={{ ml: 1, svg: disabledStyle }}>
            <DarkMode />
          </IconButton>
          <IconButton disabled aria-label="Help Menu" size="large" sx={{ svg: disabledStyle }}>
            <Help />
          </IconButton>
          <IconButton disabled aria-label="Notifications" size="large" sx={{ svg: disabledStyle }}>
            <Notifications />
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Header;
