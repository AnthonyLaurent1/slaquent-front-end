import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from './Login';
import { useAuth } from '../context/AuthContext';
import { registerUser } from '../api/auth';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../api/auth', () => ({
  registerUser: vi.fn(),
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('Login', () => {
  const mockLogin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({ login: mockLogin });
  });

  it('renders login form', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );
    expect(screen.getByPlaceholderText("Nom d'utilisateur")).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /rejoindre/i })).toBeInTheDocument();
  });

  it('handles successful login', async () => {
    registerUser.mockResolvedValue({ id: 1, username: 'testuser' });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText("Nom d'utilisateur");
    fireEvent.change(input, { target: { value: 'testuser' } });

    const submitButton = screen.getByRole('button', { name: /rejoindre/i });
    fireEvent.click(submitButton);

    expect(registerUser).toHaveBeenCalledWith('testuser');

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({ id: 1, username: 'testuser' });
      expect(mockNavigate).toHaveBeenCalledWith('/chat');
    });
  });

  it('handles login error', async () => {
    registerUser.mockRejectedValue(new Error('Network Error'));

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText("Nom d'utilisateur");
    fireEvent.change(input, { target: { value: 'testuser' } });

    const submitButton = screen.getByRole('button', { name: /rejoindre/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Network Error')).toBeInTheDocument();
    });
  });
});
