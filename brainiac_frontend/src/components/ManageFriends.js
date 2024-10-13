import React, { useState, useEffect } from 'react';
import { Box, Typography, List, ListItem, ListItemText, Button, Divider, Autocomplete, TextField, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, CircularProgress } from '@mui/material';
import { useUser } from '../components/util/UserContext';
import { usePendingRequests } from '../components/util/PendingRequests';
import { acceptFriendRequest, declineFriendRequest, sendFriendRequest, getPendingRequests } from '../services/friends';
import { getAllUsers, removeFriend, getFriendList } from '../services/user';
import Header from './layout/Header'; 
import SideDrawer from './util/SideDrawer';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function ManageFriends() {
  const { user } = useUser();
  const { pendingRequests, setPendingRequests } = usePendingRequests();
  const [friends, setFriends] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [newFriend, setNewFriend] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [friendToRemove, setFriendToRemove] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFriendList(
      (data) => {
        setFriends(data.friendList.map(friend => friend.user));
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching friends:', error);
        setLoading(false);
      }
    );

    getAllUsers(
      (data) => {
        setAllUsers(data.filter(u => u.username !== user.username));
      },
      (error) => {
        console.error('Error fetching users:', error);
      }
    );

    getPendingRequests(
      user._id,
      (data) => {
        setPendingRequests(data);
      },
      (error) => {
        console.error('Error fetching pending requests:', error);
      }
    );
  }, [user, setPendingRequests]);

  const handleSendFriendRequest = () => {
    if (newFriend) {
      const recipient = allUsers.find(u => u.username === newFriend);
      if (recipient) {
        if (friends.includes(newFriend)) {
          toast.info('You are already friends with this user.');
          return;
        }
        sendFriendRequest(
          { requesterId: user._id, recipientId: recipient._id },
          () => {
            setNewFriend('');
            toast.success('Friend request sent!');
          },
          (error) => {
            console.error('Error sending friend request:', error);
            toast.error('Failed to send friend request.');
          }
        );
      }
    }
  };  

  const handleAcceptRequest = (requestId) => {
    acceptFriendRequest(
      { requestId },
      () => {
        setPendingRequests(pendingRequests.filter(req => req._id !== requestId));
        getFriendList(
          (data) => {
            setFriends(data.friendList.map(friend => friend.user));
          },
          (error) => {
            console.error('Error updating friends list:', error);
          }
        );
        toast.success('Friend request accepted!');
      },
      (error) => {
        console.error('Error accepting friend request:', error);
        toast.error('Failed to accept friend request.');
      }
    );
  };

  const handleDeclineRequest = (requestId) => {
    declineFriendRequest(
      { requestId },
      () => {
        setPendingRequests(pendingRequests.filter(req => req._id !== requestId));
        toast.success('Friend request declined.');
      },
      (error) => {
        console.error('Error declining friend request:', error);
        toast.error('Failed to decline friend request.');
      }
    );
  };

  const handleRemoveFriend = () => {
    const friend = allUsers.find(u => u.username === friendToRemove);
    if (friend) {
      removeFriend(
        { userId: user._id, friendId: friend._id },
        () => {
          setFriends(friends.filter((f) => f !== friendToRemove));
          setOpenDialog(false);
          toast.success('Friend removed successfully!');
        },
        (error) => {
          console.error('Error removing friend:', error);
          toast.error('Failed to remove friend.');
        }
      );
    }
  };

  const openConfirmDialog = (friend) => {
    setFriendToRemove(friend);
    setOpenDialog(true);
  };

  const closeConfirmDialog = () => {
    setOpenDialog(false);
    setFriendToRemove('');
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <SideDrawer />
      <Box sx={{ flexGrow: 1, mt: 8 }}>
        <Header />
        <Box sx={{ p: 3 }}>
          <Typography variant="h4" sx={{ mb: 2, fontWeight: 'bold', color: '#1A0F3B' }}>
            Manage Friends
          </Typography>
          {loading ? (
            <CircularProgress />
          ) : (
            <>
              <Autocomplete
                options={allUsers.map((user) => user.username)}
                value={newFriend}
                onChange={(event, newValue) => setNewFriend(newValue)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Add New Friend"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleSendFriendRequest();
                      }
                    }}
                  />
                )}
                sx={{ mb: 2, width: '100%' }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  onClick={handleSendFriendRequest}
                  sx={{ mb: 2, backgroundColor: '#1A0F3B', color: '#FFFFFF' }}
                >
                  Send Request
                </Button>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1A0F3B' }}>Pending Requests</Typography>
              <List>
                {pendingRequests.map((request, index) => (
                  <ListItem key={index} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <ListItemText primary={request.requester.username} />
                    <Box>
                      <Button variant="outlined" sx={{ color: 'green', borderColor: 'green', mr: 2 }} onClick={() => handleAcceptRequest(request._id)}>
                        Accept
                      </Button>
                      <Button variant="outlined" sx={{ color: 'red', borderColor: 'red' }} onClick={() => handleDeclineRequest(request._id)}>
                        Decline
                      </Button>
                    </Box>
                  </ListItem>
                ))}
              </List>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1A0F3B' }}>Current Friends</Typography>
              <List>
                {friends.map((friend, index) => (
                  <ListItem key={index} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <ListItemText primary={friend} />
                    <Button variant="outlined" color="error" onClick={() => openConfirmDialog(friend)}>
                      Remove
                    </Button>
                  </ListItem>
                ))}
              </List>
            </>
          )}
        </Box>
      </Box>

      <Dialog open={openDialog} onClose={closeConfirmDialog}>
        <DialogTitle>Confirm Removal</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to remove {friendToRemove} from your friends list?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeConfirmDialog} sx={{ color: '#1A0F3B', '&:hover': { backgroundColor: '#f0f0f0' } }}>
            Cancel
          </Button>
          <Button onClick={handleRemoveFriend} color="error" onKeyDown={(e) => e.key === 'Enter' && handleRemoveFriend()}>
            Remove
          </Button>
        </DialogActions>
      </Dialog>

      <ToastContainer />
    </Box>
  );
}

export default ManageFriends;
