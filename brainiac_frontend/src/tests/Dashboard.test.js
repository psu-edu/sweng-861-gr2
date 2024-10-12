/* eslint-disable testing-library/no-render-in-setup */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Dashboard from './Dashboard';
import { useUser } from '../util/UserContext';
import { logoutUser } from '../../services/user';

// Mock the logoutUser function
jest.mock('../../services/user', () => ({
  logoutUser: jest.fn(),
}));

jest.mock('../util/UserContext', () => ({
  useUser: jest.fn(),
}));

describe('Dashboard Component', () => {
  const mockSetUser = jest.fn();
  const user = { name: 'John Doe' };

  beforeEach(() => {
    useUser.mockReturnValue({ user, setUser: mockSetUser });
    render(<Dashboard />);
  });

  test('renders user avatar and name', () => {
    const avatar = screen.getByRole('img');
    const userName = screen.getByText(/John Doe/i);
    
    expect(avatar).toBeInTheDocument();
    expect(userName).toBeInTheDocument();
  });

  test('renders navigation items correctly', () => {
    expect(screen.getByText(/Daily Quiz/i)).toBeInTheDocument();
    expect(screen.getByText(/Leaderboard/i)).toBeInTheDocument();
    expect(screen.getByText(/Manage Friends/i)).toBeInTheDocument();
    expect(screen.getByText(/Manage Profile/i)).toBeInTheDocument();
  });

  test('calls navigation function when clicking on navigation items', () => {
    const dailyQuizItem = screen.getByText(/Daily Quiz/i);
    fireEvent.click(dailyQuizItem);
    expect(window.location.pathname).toBe('/dashboard'); // Update based on actual navigation logic
  });

  test('calls logoutUser on logout button click', () => {
    const logoutButton = screen.getByRole('button', { name: /Logout/i });
    fireEvent.click(logoutButton);

    expect(logoutUser).toHaveBeenCalled();
    expect(mockSetUser).toHaveBeenCalled();
  });
});
