import React from 'react';
import { Typography, Box, Drawer, List, ListItem, ListItemIcon, ListItemText, Divider } from '@mui/material';
import { AccountCircle } from '@mui/icons-material';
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

  return (
    <Box sx={{ display: 'flex' }}>
      <Drawer
        variant="permanent"
        sx={{
          width: 250,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: 250,
            boxSizing: 'border-box',
            backgroundColor: '#2910BC',
            color: '#FFFFFF',
          },
        }}
      >
        <List>
          <ListItem>
            <ListItemIcon>
              <AccountCircle sx={{ color: '#FFFFFF' }} />
            </ListItemIcon>
            <ListItemText primary={user ? `Welcome, ${user.name}` : 'User Profile'} />
          </ListItem>
          <Divider sx={{ backgroundColor: '#FFFFFF' }} />
          <ListItem button onClick={handleLogout}>
            <ListItemIcon>
              <AccountCircle sx={{ color: '#FFFFFF' }} />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItem>
        </List>
      </Drawer>
      <Box sx={{ flexGrow: 1, p: 3 }}>
        <Typography variant="h4" component="h1">
          Daily Quiz
        </Typography>
      </Box>
    </Box>
  );
}

export default Dashboard;