import React, { useState } from 'react';
import { Card, CardContent, Typography, TextField, Button, Box, Link } from '@mui/material';
import logo from '../../images/logo.png';
import { createUser } from '../../services/user';

function LoginRegister() {
  const [userData, setUserData] = useState({
    userName: '',
    password: '',
    name: '', // Changed from 'Abby' to an empty string for user input
    email: '',
    confirmPassword: '',
    userType: 'regular'
  });

  const [errors, setErrors] = useState({
    userName: false,
    email: false,
    password: false,
    confirmPassword: false,
    name: false // Added name error state
  });

  const [isLogin, setIsLogin] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });

    // Basic validation
    setErrors({
      ...errors,
      [name]: value.trim() === '' || 
             (name === 'email' && !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)) ||
             (name === 'confirmPassword' && value !== userData.password) ||
             (name === 'name' && value.trim() === '') // Validation for name
    });
  };

  const isFormValid = () => {
    if (isLogin) {
      return userData.userName && userData.password && !errors.userName && !errors.password;
    }
    return (
      userData.userName &&
      userData.email &&
      userData.password &&
      userData.confirmPassword &&
      userData.name && // Ensure name is filled in
      !Object.values(errors).some(error => error)
    );
  };

  const handleSubmit = () => {
    if (isLogin) {
      // Handle login logic here
    } else {
      const { confirmPassword, email, ...data } = userData; // Exclude confirmPassword
      createUser(data, 
        (data) => {
          console.log('User created successfully:', data);
          // Handle success (e.g., redirect to login page)
        },
        (error) => {
          console.error('Error creating user:', error);
          // Handle error (e.g., show error message)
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
        mt: -8
      }}
    >
      <Card sx={{ maxWidth: 600, p: 1 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
            <img src={logo} alt="Brainiac Logo" style={{ maxWidth: '70%', height: 'auto' }} />
          </Box>
          <Typography variant="h5" component="div" gutterBottom sx={{ color: '#2910BC', fontWeight: 'bold' }}>
            {isLogin ? 'Login' : 'Create an Account'}
          </Typography>
          <TextField
            fullWidth
            label="Username"
            margin="normal"
            name="userName"
            value={userData.userName}
            onChange={handleChange}
            error={errors.userName}
            helperText={errors.userName && "Username is required"}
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
            <Typography sx={{ mt: 2 }}>
              By creating an account you agree to our Terms of Service and Privacy Policy.
            </Typography>
          )}
          <Typography sx={{ mt: 2 }}>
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
    </Box>
  );
}

export default LoginRegister;
