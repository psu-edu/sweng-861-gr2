import React from 'react';
import { Drawer, List, ListItem, ListItemIcon, ListItemText, Divider, Box, Avatar, Typography, Button, Badge } from '@mui/material';
import { AccountCircle, Quiz, Leaderboard, Group, Settings, ExitToApp } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../util/UserContext';
import { usePendingRequests } from '../util/PendingRequests';
import { logoutUser } from '../../services/user';
import { toast } from 'react-toastify';

function SideDrawer() {
  const { user, setUser } = useUser();
  const { pendingRequests } = usePendingRequests();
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
    <Drawer
      variant="permanent"
      sx={{
        width: 240,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: 240,
          boxSizing: 'border-box',
          backgroundColor: '#F7F9FC',
          borderRight: '1px solid #e0e0e0',
          mt: 8,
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
          { text: 'Manage Friends', icon: <Group sx={{ color: '#1A0F3B' }} />, path: '/manage-friends', badge: pendingRequests.length },
          { text: 'Manage Profile', icon: <Settings sx={{ color: '#1A0F3B' }} />, path: '/manage-profile' },
        ].map((item, index) => (
          <React.Fragment key={index}>
            <ListItem button onClick={() => handleNavigation(item.path)}>
              <ListItemIcon>
                {item.badge ? (
                  <Badge badgeContent={item.badge} color="error">
                    {item.icon}
                  </Badge>
                ) : (
                  item.icon
                )}
              </ListItemIcon>
              <ListItemText primary={item.text} sx={{ color: '#1A0F3B' }} />
            </ListItem>
            <Divider />
          </React.Fragment>
        ))}
      </List>
      <Box sx={{ p: 1, mt: 50, mb: 2 }}>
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
  );
}

export default SideDrawer;
