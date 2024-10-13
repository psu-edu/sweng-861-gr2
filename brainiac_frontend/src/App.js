import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginRegister from './components/auth/LoginRegister';
import Dashboard from './components/layout/Dashboard';
import Quiz from './components/Quiz';
import Header from './components/layout/Header';
import { UserProvider, useUser } from './components/util/UserContext';
import { PendingRequestsProvider } from './components/util/PendingRequests';
import Leaderboard from './components/Leaderboard';
import ManageFriends from './components/ManageFriends';
import ManageProfile from './components/ManageProfile';
import PrivateRoute from './components/util/PrivateRoute';
import SideDrawer from './components/util/SideDrawer';

function AppContent() {
  const { user } = useUser();

  return (
    <>
      <Header />
      {user && <SideDrawer />}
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
          path="/leaderboard"
          element={
            <PrivateRoute>
              <Leaderboard />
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
        <Route
          path="/manage-profile"
          element={
            <PrivateRoute>
              <ManageProfile />
            </PrivateRoute>
          }
        />
      </Routes>
    </>
  );
}

function App() {
  return (
    <Router>
      <UserProvider>
        <PendingRequestsProvider>
          <AppContent />
        </PendingRequestsProvider>
      </UserProvider>
    </Router>
  );
}

export default App;
