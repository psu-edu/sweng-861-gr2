import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import LoginRegister from '../components/auth/LoginRegister';
import { createUser } from '../services/user';

// Mock the createUser function
jest.mock('../services/user', () => ({
  createUser: jest.fn(),
}));

describe('LoginRegister Component', () => {
  beforeEach(() => {
    // eslint-disable-next-line testing-library/no-render-in-setup
    render(<LoginRegister />);
  });

  test('renders login/register form correctly', () => {
    expect(screen.getByText(/create an account/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getAllByLabelText(/password/i)[0]).toBeInTheDocument();
    expect(screen.getAllByLabelText(/password/i)[1]).toBeInTheDocument();
    expect(screen.getAllByLabelText(/name/i)[1]).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });

  test('updates userName input on change', () => {
    const usernameInput = screen.getByLabelText(/username/i);
    fireEvent.change(usernameInput, { target: { value: 'avwchapman' } });
    expect(usernameInput.value).toBe('avwchapman');
  });

  test('validates form fields correctly', () => {
    const submitButton = screen.getByRole('button', { name: /register/i });
    expect(submitButton).toHaveAttribute('disabled');
  });

  test('calls createUser on form submit with correct data', () => {
    const usernameInput = screen.getByLabelText(/username/i);
    const nameInput = screen.getAllByLabelText(/name/i)[1];
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getAllByLabelText(/password/i)[0];
    const confirmPasswordInput = screen.getAllByLabelText(/password/i)[1];
    
    fireEvent.change(usernameInput, { target: { value: 'avwchapman' } });
    fireEvent.change(nameInput, { target: { value: 'Abby' } });
    fireEvent.change(emailInput, { target: { value: 'abby@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'Test123!' } });
    fireEvent.change(confirmPasswordInput, { target: { value: 'Test123!' } });

    fireEvent.click(screen.getByRole('button', { name: /register/i }));

    expect(createUser).toHaveBeenCalledWith(
      { userName: 'avwchapman', name: 'Abby', password: 'Test123!', userType: "regular" },
      expect.any(Function),
      expect.any(Function)
    );
  });
});
