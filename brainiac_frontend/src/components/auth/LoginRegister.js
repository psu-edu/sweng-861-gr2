import React, { useState } from 'react';
import { Card, CardContent, Typography, TextField, Button, Box, Link } from '@mui/material';
import logo from '../../images/logo.png';

function LoginRegister() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState({
    fullName: false,
    email: false,
    password: false,
    confirmPassword: false
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // Basic validation
    setErrors({
      ...errors,
      [name]: value.trim() === '' || 
             (name === 'email' && !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)) ||
             (name === 'confirmPassword' && value !== formData.password)
    });
  };

  const isFormValid = () => {
    return (
      formData.fullName &&
      formData.email &&
      formData.password &&
      formData.confirmPassword &&
      !Object.values(errors).some(error => error)
    );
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
      <Card sx={{ maxWidth: 600, p: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
            <img src={logo} alt="Brainiac Logo" style={{ maxWidth: '70%', height: 'auto' }} />
          </Box>
          <Typography variant="h5" component="div" gutterBottom sx={{ color: '#2910BC', fontWeight: 'bold' }}>
            Create an Account
          </Typography>
          <TextField
            fullWidth
            label="Full Name"
            margin="normal"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            error={errors.fullName}
            helperText={errors.fullName && "Full Name is required"}
            required
          />
          <TextField
            fullWidth
            label="Email"
            type="email"
            margin="normal"
            name="email"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            helperText={errors.email && "Enter a valid email"}
            required
          />
          <TextField
            fullWidth
            label="Password"
            type="password"
            margin="normal"
            name="password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            helperText={errors.password && "Password is required"}
            required
          />
          <TextField
            fullWidth
            label="Confirm Password"
            type="password"
            margin="normal"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            helperText={errors.confirmPassword && "Passwords must match"}
            required
            sx={{ mb: 3 }}
          />
          <Button
            variant="contained"
            fullWidth
            sx={{ mt: 2, backgroundColor: '#2910BC', fontSize: 20, mb: 2 }}
            disabled={!isFormValid()}
          >
            Register
          </Button>
          <Typography sx={{ mt: 2 }}>
            By creating an account you agree to our Terms of Service and Privacy Policy.
          </Typography>
          <Typography sx={{ mt: 2 }}>
            Already have an account?{' '}
            <Link href="#" sx={{ color: '#2910BC', fontWeight: 'bold' }}>
              Login here.
            </Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}

export default LoginRegister;
