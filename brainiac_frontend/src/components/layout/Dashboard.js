import React from 'react';
import { Typography, Box, Drawer, List, ListItem, ListItemIcon, ListItemText, Divider, Avatar, Button } from '@mui/material';
import { AccountCircle, Quiz, Leaderboard, Group, Settings, ExitToApp } from '@mui/icons-material';
import { useUser } from '../util/UserContext';
import { logoutUser } from '../../services/user';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const { user, setUser } = useUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser(
      () => {
        setUser();
        toast.success('User logged out successfully!');
        navigate('/');
      },
      () => {
        toast.error('Error logging out user.');
      }
    );
  };

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <Drawer
        variant="permanent"
        sx={{
          width: 240,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: 240,
            boxSizing: 'border-box',
            backgroundColor: '#F7F9FC', // Light background color for the drawer
            borderRight: '1px solid #e0e0e0',
            mt: 8, // Adjust for header height
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        <Box sx={{ textAlign: 'center', py: 2 }}>
          <Avatar alt="User Avatar" sx={{ bgcolor: '#1A0F3B', width: 60, height: 60, mx: 'auto' }}>
            <AccountCircle sx={{ fontSize: 40 }} />
          </Avatar>
          <Typography variant="h6" sx={{ mt: 1, fontWeight: 'bold', color: '#1A0F3B' }}>
            {user ? user.name : 'User Name'}
          </Typography>
        </Box>
        <List>
          <Divider />
          {[
            { text: 'Daily Quiz', icon: <Quiz sx={{ color: '#1A0F3B' }} />, path: '/dashboard' },
            { text: 'Leaderboard', icon: <Leaderboard sx={{ color: '#1A0F3B' }} />, path: '/leaderboard' },
            { text: 'Manage Friends', icon: <Group sx={{ color: '#1A0F3B' }} />, path: '/manage-friends' },
            { text: 'Manage Profile', icon: <Settings sx={{ color: '#1A0F3B' }} />, path: '/manage-profile' },
          ].map((item, index) => (
            <React.Fragment key={index}>
              <ListItem button onClick={() => handleNavigation(item.path)}>
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} sx={{ color: '#1A0F3B' }} />
              </ListItem>
              <Divider />
            </React.Fragment>
          ))}
        </List>
        <Box sx={{ p: 1, mt: 60, mb: 2 }}>
          <Button
            variant="contained"
            sx={{
              bgcolor: '#1A0F3B',
              color: '#FFFFFF',
              '&:hover': {
                bgcolor: '#0F0A1E',
              },
            }}
            fullWidth
            onClick={handleLogout}
            startIcon={<ExitToApp />}
          >
            Logout
          </Button>
        </Box>
      </Drawer>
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
