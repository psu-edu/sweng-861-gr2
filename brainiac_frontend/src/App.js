import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginRegister from './components/auth/LoginRegister';
import Dashboard from './components/layout/Dashboard';
import Header from './components/layout/Header';
import { UserProvider } from './components/util/UserContext';
import ManageFriends from './components/ManageFriends';

function App() {
  return (
    <Router>
      <UserProvider>
        <Header />
        <Routes>
          <Route path="/" element={<LoginRegister />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/manage-friends" element={<ManageFriends />} />
        </Routes>
      </UserProvider>
    </Router>
  );
}

export default App;
