import React, { useState } from 'react';
import { Card, CardContent, Typography, TextField, Button, Box, Link } from '@mui/material';
import logo from '../../images/logo.png';
import { createUser } from '../../services/user';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';

function LoginRegister() {
  const [userData, setUserData] = useState({
    username: '',
    password: '',
    name: '',
    email: '',
    confirmPassword: '',
    userType: 'regular'
  });

  const [errors, setErrors] = useState({
    username: false,
    email: false,
    password: false,
    confirmPassword: false,
    name: false
  });

  const [isLogin, setIsLogin] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });

    setErrors({
      ...errors,
      [name]: value.trim() === '' || 
             (name === 'email' && !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)) ||
             (name === 'confirmPassword' && value !== userData.password) ||
             (name === 'name' && value.trim() === '')
    });
  };

  const isFormValid = () => {
    if (isLogin) {
      return userData.username && userData.password && !errors.username && !errors.password;
    }
    return (
      userData.username &&
      userData.email &&
      userData.password &&
      userData.confirmPassword &&
      userData.name &&
      !Object.values(errors).some(error => error)
    );
  };

  const handleSubmit = async () => {
    if (isLogin) {
      try {
        const response = await fetch('/api/user/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: userData.username, password: userData.password }),
          credentials: 'include' // Ensure cookies are sent
        });

        if (response.ok) {
          const data = await response.json();
          toast.success('Logged in successfully!');
          navigate('/dashboard'); // Navigate to the dashboard
        } else {
          const errorData = await response.json();
          toast.error(errorData.message || 'Login failed');
        }
      } catch (error) {
        toast.error('An error occurred during login');
      }
    } else {
      const { confirmPassword, email, ...data } = userData;
      createUser(data, 
        (data) => {
          toast.success('User created successfully!');
          navigate('/dashboard'); // Navigate to dashboard
        },
        (error) => {
          toast.error('Error creating user.');
        }
      );
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        mt: -8,
        px: 2 // Add padding to ensure centering on smaller screens
      }}
    >
      <Card sx={{ maxWidth: 600, width: '100%', p: 1 }}> {/* Ensure the card takes full width available */}
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
            <img src={logo} alt="Brainiac Logo" style={{ maxWidth: '70%', height: 'auto' }} />
          </Box>
          <Typography
            variant="h5"
            component="div"
            gutterBottom
            sx={{
              color: '#2910BC',
              fontWeight: 'bold',
              textAlign: 'center' // Center-align the text
            }}
          >
            {isLogin ? 'Login' : 'Create an Account'}
          </Typography>
          <TextField
            fullWidth
            label="Username"
            margin="normal"
            name="username"
            value={userData.username}
            onChange={handleChange}
            error={errors.username}
            helperText={errors.username && "Username is required"}
            required
          />
          {!isLogin && (
            <>
              <TextField
                fullWidth
                label="Name"
                margin="normal"
                name="name"
                value={userData.name}
                onChange={handleChange}
                error={errors.name}
                helperText={errors.name && "Name is required"}
                required
              />
              <TextField
                fullWidth
                label="Email"
                type="email"
                margin="normal"
                name="email"
                value={userData.email}
                onChange={handleChange}
                error={errors.email}
                helperText={errors.email && "Enter a valid email"}
                required
              />
            </>
          )}
          <TextField
            fullWidth
            label="Password"
            type="password"
            margin="normal"
            name="password"
            value={userData.password}
            onChange={handleChange}
            error={errors.password}
            helperText={errors.password && "Password is required"}
            required
          />
          {!isLogin && (
            <TextField
              fullWidth
              label="Confirm Password"
              type="password"
              margin="normal"
              name="confirmPassword"
              value={userData.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              helperText={errors.confirmPassword && "Passwords must match"}
              required
              sx={{ mb: 2 }}
            />
          )}
          <Button
            variant="contained"
            fullWidth
            sx={{ mt: 2, backgroundColor: '#2910BC', fontSize: 20, mb: 2 }}
            disabled={!isFormValid()}
            onClick={handleSubmit}
          >
            {isLogin ? 'Login' : 'Register'}
          </Button>
          {!isLogin && (
            <Typography sx={{ mt: 2, textAlign: 'center' }}>
              By creating an account you agree to our Terms of Service and Privacy Policy.
            </Typography>
          )}
          <Typography sx={{ mt: 2, textAlign: 'center' }}>
            {isLogin ? (
              <>
                Don't have an account?{' '}
                <Link href="#" onClick={() => setIsLogin(false)} sx={{ color: '#2910BC', fontWeight: 'bold' }}>
                  Register here.
                </Link>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <Link href="#" onClick={() => setIsLogin(true)} sx={{ color: '#2910BC', fontWeight: 'bold' }}>
                  Login here.
                </Link>
              </>
            )}
          </Typography>
        </CardContent>
      </Card>
      <ToastContainer />
    </Box>
  );
}

export default LoginRegister;
