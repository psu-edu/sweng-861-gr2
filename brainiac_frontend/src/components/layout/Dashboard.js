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
          width: 240,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: 240,
            boxSizing: 'border-box',
            backgroundColor: '#FFFFFF',
            borderRight: '1px solid #e0e0e0',
            mt: 8, // Adjust for header height
          },
        }}
      >
        <List>
          <ListItem>
            <ListItemIcon>
              <AccountCircle sx={{ color: '#2910BC' }} />
            </ListItemIcon>
            <ListItemText primary={user ? `Welcome, ${user.name}` : 'User Profile'} />
          </ListItem>
          <Divider />
          <ListItem button onClick={handleLogout}>
            <ListItemIcon>
              <AccountCircle sx={{ color: '#2910BC' }} />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItem>
        </List>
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