import React, { useState } from 'react';
import { DarkMode, Help, LightbulbRounded, Notifications, AccountCircle } from '@mui/icons-material';
import { AppBar, IconButton, Toolbar, Typography, Box, Drawer, List, ListItem, ListItemIcon, ListItemText, Divider } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { logoutUser } from '../../services/user';
import { useUser } from '../util/UserContext';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { setUser } = useUser();

  const toggleDrawer = (open) => (event) => {
    if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) {
      return;
    }
    setDrawerOpen(open);
  };

  const handleLogout = () => {
    logoutUser(
      () => {
        setUser();
        toast.success('User logged out successfully!');
        navigate('/');
        setDrawerOpen(false);
      },
      () => {
        toast.error('Error logging out user.');
      }
    );
  };

  const isLoginPage = location.pathname === '/';

  return (
    <>
      <AppBar
        data-testid="header"
        position="static"
        sx={{
          backgroundImage: 'linear-gradient(to right, #000000 0%, #2910BC 100%)',
          boxShadow: '0 4px 10px rgba(0, 0, 0, 0.3)',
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
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton disabled aria-label="Dark Mode" size="large" sx={{ ml: 1, color: '#FFFFFF' }}>
              <DarkMode />
            </IconButton>
            <IconButton disabled aria-label="Help Menu" size="large" sx={{ color: '#FFFFFF' }}>
              <Help />
            </IconButton>
            <IconButton disabled aria-label="Notifications" size="large" sx={{ color: '#FFFFFF' }}>
              <Notifications />
            </IconButton>
            {!isLoginPage && (
              <IconButton
                aria-label="User Profile"
                onClick={toggleDrawer(true)}
                size="large"
                sx={{
                  ml: 1,
                  color: '#FFFFFF',
                  transition: 'color 0.3s',
                  '&:hover': {
                    color: '#e3d94f',
                  },
                }}
              >
                <AccountCircle />
              </IconButton>
            )}
          </Box>
        </Toolbar>
      </AppBar>
      <Drawer anchor="left" open={drawerOpen} onClose={toggleDrawer(false)}>
        <Box
          sx={{
            width: 250,
            backgroundColor: '#2910BC',
            height: '100%',
            color: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
          role="presentation"
          onClick={toggleDrawer(false)}
          onKeyDown={toggleDrawer(false)}
        >
          <List>
            <ListItem>
              <ListItemIcon>
                <AccountCircle sx={{ color: '#FFFFFF' }} />
              </ListItemIcon>
              <ListItemText primary="User Profile" />
            </ListItem>
            <Divider sx={{ backgroundColor: '#FFFFFF' }} />
          </List>
          <List>
            <ListItem button onClick={handleLogout}>
              <ListItemIcon>
                <AccountCircle sx={{ color: '#FFFFFF' }} />
              </ListItemIcon>
              <ListItemText primary="Logout" />
            </ListItem>
          </List>
        </Box>
      </Drawer>
    </>
  );
}

export default Header;
