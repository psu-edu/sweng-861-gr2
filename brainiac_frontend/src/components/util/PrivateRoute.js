import React from 'react';
import { Navigate } from 'react-router-dom';
import { useUser } from '../util/UserContext';

function PrivateRoute({ children }) {
  const { user } = useUser();

  return user ? children : <Navigate to="/" />;
}

export default PrivateRoute;
