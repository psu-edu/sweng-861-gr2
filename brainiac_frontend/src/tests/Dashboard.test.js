/* eslint-disable testing-library/no-render-in-setup */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Dashboard from '../components/layout/Dashboard';
import { useUser } from '../../src/components/util/UserContext';
import { MemoryRouter } from 'react-router-dom';

// Mock the logoutUser function
jest.mock('../../src/services/user', () => ({
  logoutUser: jest.fn(),
}));

jest.mock('../../src/components/util/UserContext', () => ({
  useUser: jest.fn(),
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
}));

describe('Dashboard Component', () => {
  const mockSetUser = jest.fn();
  const user = { name: 'John Doe' };
  const mockNavigate = jest.fn();

  beforeEach(() => {
    useUser.mockReturnValue({ user, setUser: mockSetUser });
    require('react-router-dom').useNavigate.mockReturnValue(mockNavigate);
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );
  });

  test('renders user name', () => {
    const userName = screen.getByText(/John Doe/i);
    expect(userName).toBeInTheDocument();
  });

  test('renders navigation items correctly', () => {
    const navItems = screen.getAllByRole('listitem');
    expect(navItems).toHaveLength(4); // Adjust based on the number of list items
    expect(screen.getAllByText(/Daily Quiz/i)[0]).toBeInTheDocument();
    expect(screen.getByText(/Leaderboard/i)).toBeInTheDocument();
    expect(screen.getByText(/Manage Friends/i)).toBeInTheDocument();
    expect(screen.getByText(/Manage Profile/i)).toBeInTheDocument();
  });

  test('calls navigation function when clicking on navigation items', () => {
    const dailyQuizItem = screen.getByText(/Daily Quiz/i, { selector: 'span' });
    fireEvent.click(dailyQuizItem);
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });
});