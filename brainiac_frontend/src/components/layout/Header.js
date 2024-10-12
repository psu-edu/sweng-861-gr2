import React, { useState } from 'react';
import { DarkMode, Help, LightbulbRounded, Notifications, AccountCircle } from '@mui/icons-material';
import { AppBar, IconButton, Toolbar, Typography, Box, Menu, MenuItem } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { logoutUser } from '../../services/user';
import { useUser } from '../util/UserContext';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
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
        setUser(); // Clear user context
        toast.success('User logged out successfully!');
        navigate('/'); // Redirect to login page
        handleClose(); // Close the menu
      },
      (error) => {
        toast.error('Error logging out user.');
      }
    );
  };

  const isLoginPage = location.pathname === '/'; // Adjust based on your login page path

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
          <IconButton disabled aria-label="Dark Mode" size="large" sx={{ ml: 1 }}>
            <DarkMode />
          </IconButton>
          <IconButton disabled aria-label="Help Menu" size="large">
            <Help />
          </IconButton>
          <IconButton disabled aria-label="Notifications" size="large">
            <Notifications />
          </IconButton>
          <IconButton
            aria-label="User Profile"
            aria-haspopup="true"
            aria-expanded={Boolean(anchorEl) ? 'true' : 'false'}
            onClick={handleMenuClick}
            size="large"
            sx={{ ml: 1, color: isLoginPage ? 'gray' : '#FFFFFF' }}
            disabled={isLoginPage}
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
