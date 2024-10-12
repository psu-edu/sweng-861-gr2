import React, { useState } from 'react';
import { Box, Typography, TextField, Button } from '@mui/material';
import { useUser } from '../components/util/UserContext';
import { updateUser } from '../services/user';
import { toast } from 'react-toastify';

function ManageProfile() {
  const { user, setUser } = useUser();
  const [formData, setFormData] = useState({
    name: user.name,
    username: user.username,
    password: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = () => {
    updateUser(
      user._id,
      formData,
      (updatedUser) => {
        setUser(updatedUser);
        toast.success('Profile updated successfully!');
      },
      (error) => {
        toast.error('Failed to update profile.');
      }
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: 'bold', color: '#1A0F3B' }}>
        Manage Profile
      </Typography>
      <TextField
        fullWidth
        label="Name"
        margin="normal"
        name="name"
        value={formData.name}
        onChange={handleChange}
        variant="outlined"
      />
      <TextField
        fullWidth
        label="Username"
        margin="normal"
        name="username"
        value={formData.username}
        onChange={handleChange}
        variant="outlined"
      />
      <TextField
        fullWidth
        label="Password"
        type="password"
        margin="normal"
        name="password"
        value={formData.password}
        onChange={handleChange}
        variant="outlined"
      />
      <Button
        variant="contained"
        sx={{
          mt: 2,
          backgroundColor: '#2910BC',
          color: '#FFFFFF',
          '&:hover': {
            backgroundColor: '#1f0a8c',
          },
        }}
        onClick={handleSubmit}
      >
        Save Changes
      </Button>
    </Box>
  );
}

export default ManageProfile;
