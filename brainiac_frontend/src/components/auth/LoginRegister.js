import React from 'react';
import { Card, CardContent, Typography, TextField, Button, Box, Link } from '@mui/material';
import logo from '../../images/logo.png';

function LoginRegister() {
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
          <TextField fullWidth label="Full Name" margin="normal" />
          <TextField fullWidth label="Email" margin="normal" />
          <TextField fullWidth label="Password" type="password" margin="normal" />
          <TextField fullWidth label="Confirm Password" type="password" margin="normal" sx={{ mb: 3 }} />
          <Button variant="contained" fullWidth sx={{ mt: 2, backgroundColor: '#2910BC', fontSize: 20, mb: 2 }}>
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
