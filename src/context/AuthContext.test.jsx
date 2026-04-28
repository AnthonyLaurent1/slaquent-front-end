import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const TestComponent = () => {
  const { user, login, logout } = useAuth();
  
  return (
    <div>
      <div data-testid="user">{user ? user.username : 'No User'}</div>
      <button onClick={() => login({ id: 1, username: 'testuser' })}>Login</button>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('provides null user by default if not in localStorage', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
    expect(screen.getByTestId('user')).toHaveTextContent('No User');
  });

  it('loads user from localStorage', () => {
    localStorage.setItem('slaquent_user', JSON.stringify({ id: 2, username: 'saveduser' }));
    
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
    expect(screen.getByTestId('user')).toHaveTextContent('saveduser');
  });

  it('handles login and logout', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    act(() => {
      screen.getByText('Login').click();
    });
    
    expect(screen.getByTestId('user')).toHaveTextContent('testuser');
    expect(JSON.parse(localStorage.getItem('slaquent_user'))).toEqual({ id: 1, username: 'testuser' });

    act(() => {
      screen.getByText('Logout').click();
    });
    
    expect(screen.getByTestId('user')).toHaveTextContent('No User');
    expect(localStorage.getItem('slaquent_user')).toBeNull();
  });
});
