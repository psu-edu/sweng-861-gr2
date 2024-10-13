import React, { useState, useEffect } from 'react';
import { Box, Typography, List, ListItem, Card, CardContent, ListItemText, Button, Divider, Autocomplete, TextField, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, CircularProgress } from '@mui/material';
import { useUser } from '../components/util/UserContext';
import { usePendingRequests } from '../components/util/PendingRequests';
import { acceptFriendRequest, declineFriendRequest, sendFriendRequest, getPendingRequests } from '../services/friends';
import { getAllUsers, removeFriend, getLeaderboard } from '../services/user';
import Header from './layout/Header'; 
import SideDrawer from './util/SideDrawer';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useLocation, useNavigate } from 'react-router-dom';

function Leaderboard() {
  const { user } = useUser();
  const navigate = useNavigate();

  const { pendingRequests, setPendingRequests } = usePendingRequests();
  const [friends, setFriends] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [newFriend, setNewFriend] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [friendToRemove, setFriendToRemove] = useState('');

  const [loading, setLoading] = useState(true);
  const [leaderboard, setLeaderboard] = useState([])

  useEffect(() => {
    getLeaderboard(
      (data) => {
        setLeaderboard(data.leaderboard);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching leaderboard:', error);
        setLoading(false);
      }
    );
  }, [navigate]);

  return (
    <Box sx={{ display: 'flex' }}>
      <SideDrawer />
      <Box sx={{ flexGrow: 1, mt: 8 }}>
        <Header />
        <Box sx={{ p: 3 }}>
          <Typography variant="h4" sx={{ mb: 2, fontWeight: 'bold', color: '#1A0F3B' }}>
            Leaderboard
          </Typography>
          {loading ? (
            <CircularProgress />
          ) : (
            <>
              <Divider sx={{ mb: 2 }} />
                <List style={{maxHeight: '100%', overflow: 'auto'}}>
                    {
                        leaderboard.map((user) => {
                            console.log(user)
                            if (user.score == -1) {
                                return(
                                    <Card sx={{ mb: 1, boxShadow: 3, borderRadius: 2, background: '#575757', color: 'black' }}>
                                        <CardContent>
                                            <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', color: '#242423', mb: 0 }}>
                                                <div>{user.user}</div>
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                )
                            } else {
                                let backColor = '#6b03fc'
                                if (user.rank == 1) {backColor = '#bf9300'}
                                return(
                                    <Card sx={{ mb: 3, boxShadow: 3, borderRadius: 2, background: backColor, color: 'white' }}>
                                        <CardContent>
                                            <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', color: 'white', mb: 1 }}>
                                                <div>{user.user}</div>
                                            </Typography>
                                            <Typography variant="body1" sx={{ mb: 0 }}>
                                                <div>{`Rank: ${user.rank}`}</div>
                                                <div>{`Score: ${user.score}`}</div>
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                )
                            }
                        }
                    )}
                </List>
            </>
          )}
        </Box>
      </Box>

      <ToastContainer />
    </Box>
  );
}

export default Leaderboard;
