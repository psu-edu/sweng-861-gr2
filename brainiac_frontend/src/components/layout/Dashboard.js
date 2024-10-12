import React from 'react';
import { Typography, Box, Drawer, List, ListItem, ListItemIcon, ListItemText, Divider, Avatar } from '@mui/material';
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
            backgroundColor: '#FFFFFF',
            borderRight: '1px solid #e0e0e0',
            mt: 8, // Adjust for header height
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          },
        }}
      >
        <Box sx={{ textAlign: 'center', py: 1 }}>
          <Avatar sx={{ bgcolor: '#2910BC', width: 60, height: 60, mx: 'auto', mt: 2 }}>
            <AccountCircle sx={{ fontSize: 40 }} />
          </Avatar>
          <Typography variant="h6" sx={{ mt: 1, mb: 1 }}>
            {user ? user.name : 'User Name'}
          </Typography>
        </Box>
        <List>
          <Divider />
          <ListItem button onClick={() => handleNavigation('/dashboard')}>
            <ListItemIcon>
              <Quiz sx={{ color: '#2910BC' }} />
            </ListItemIcon>
            <ListItemText primary="Daily Quiz" />
          </ListItem>
          <Divider />
          <ListItem button onClick={() => handleNavigation('/leaderboard')}>
            <ListItemIcon>
              <Leaderboard sx={{ color: '#2910BC' }} />
            </ListItemIcon>
            <ListItemText primary="Leaderboard" />
          </ListItem>
          <Divider />
          <ListItem button onClick={() => handleNavigation('/manage-friends')}>
            <ListItemIcon>
              <Group sx={{ color: '#2910BC' }} />
            </ListItemIcon>
            <ListItemText primary="Manage Friends" />
          </ListItem>
          <Divider />
          <ListItem button onClick={() => handleNavigation('/manage-profile')}>
            <ListItemIcon>
              <Settings sx={{ color: '#2910BC' }} />
            </ListItemIcon>
            <ListItemText primary="Manage Profile" />
          </ListItem>
          <Divider />
        </List>
        <Box sx={{ p: 1 }}>
          <Divider />
          <ListItem button onClick={handleLogout}>
            <ListItemIcon>
              <ExitToApp sx={{ color: '#2910BC' }} />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItem>
        </Box>
      </Drawer>
      <Box sx={{ flexGrow: 1, p: 3, mt: 8 }}>
        <Typography variant="h4" component="h1">
          Daily Quiz
        </Typography>
      </Box>
    </Box>
  );
}

export default Dashboard;
