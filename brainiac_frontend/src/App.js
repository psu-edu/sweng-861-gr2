import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginRegister from './components/auth/LoginRegister';
import Dashboard from './components/layout/Dashboard';
import Quiz from './components/util/Quiz';
import Header from './components/layout/Header';
import { UserProvider } from './components/util/UserContext';
import ManageFriends from './components/ManageFriends';
import PrivateRoute from './components/util/PrivateRoute';

function App() {
  return (
    <Router>
      <UserProvider>
        <Header />
        <Routes>
          <Route path="/" element={<LoginRegister />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/quiz"
            element={
              <PrivateRoute>
                <Quiz />
              </PrivateRoute>
            }
          />          
          <Route
            path="/manage-friends"
            element={
              <PrivateRoute>
                <ManageFriends />
              </PrivateRoute>
            }
          />
        </Routes>
      </UserProvider>
    </Router>
  );
}

export default App;
