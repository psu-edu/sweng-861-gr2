import React, { useState, useEffect } from 'react';
import { Box, Typography, List, ListItem, ListItemText, Button, TextField, Divider } from '@mui/material';
import { useUser } from '../components/util/UserContext';
import { getAllUsers, addFriend, removeFriend } from '../services/user';
import Header from './layout/Header'; 
import SideDrawer from './util/SideDrawer';

function ManageFriends() {
  const { user } = useUser();
  const [friends, setFriends] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [newFriend, setNewFriend] = useState('');

  useEffect(() => {
    // Fetch user's friends
    setFriends(user.friendsList || []);

    // Fetch all users
    getAllUsers(
      (data) => setAllUsers(data),
      (error) => console.error(error)
    );
  }, [user]);

  const handleAddFriend = () => {
    if (newFriend) {
      addFriend(
        { user: user.username, friend: newFriend },
        () => {
          setFriends([...friends, newFriend]);
          setNewFriend('');
        },
        (error) => console.error(error)
      );
    }
  };

  const handleRemoveFriend = (friend) => {
    removeFriend(
      { user: user.username, friend },
      () => {
        setFriends(friends.filter((f) => f !== friend));
      },
      (error) => console.error(error)
    );
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <SideDrawer />
      <Box sx={{ flexGrow: 1 }}>
        <Header />
        <Box sx={{ p: 3 }}>
          <Typography variant="h4" sx={{ mb: 2 }}>
            Manage Friends
          </Typography>
          <TextField
            label="Add New Friend"
            value={newFriend}
            onChange={(e) => setNewFriend(e.target.value)}
            sx={{ mb: 2, width: '100%' }}
          />
          <Button variant="contained" onClick={handleAddFriend} sx={{ mb: 2 }}>
            Add Friend
          </Button>
          <Divider sx={{ mb: 2 }} />
          <Typography variant="h6">Current Friends</Typography>
          <List>
            {friends.map((friend, index) => (
              <ListItem key={index} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <ListItemText primary={friend} />
                <Button variant="outlined" color="error" onClick={() => handleRemoveFriend(friend)}>
                  Remove
                </Button>
              </ListItem>
            ))}
          </List>
        </Box>
      </Box>
    </Box>
  );
}

export default ManageFriends;
