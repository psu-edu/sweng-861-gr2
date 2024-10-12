import React, { useState } from 'react';
import { DarkMode, Help, LightbulbRounded, Notifications, AccountCircle } from '@mui/icons-material';
import { AppBar, IconButton, Toolbar, Typography, Box, Menu, MenuItem } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { logoutUser } from '../../services/user';
import { useUser } from '../util/UserContext';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function Header() {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const { setUser } = useUser(); // Access the user context

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logoutUser( 
      (data) => {
        navigate('/');
        handleClose();
        setUser(); // Set the user context
        toast.success('User logged out successfully!');
      },
      (error) => {
        toast.error('Error logging out user.');
      }
    );
  };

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
          <IconButton
            aria-label="User Profile"
            onClick={handleMenuClick}
            size="large"
            sx={{ ml: 1, color: '#FFFFFF' }}
          >
            <AccountCircle />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
          >
            <MenuItem onClick={handleLogout}>Logout</MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Header;
