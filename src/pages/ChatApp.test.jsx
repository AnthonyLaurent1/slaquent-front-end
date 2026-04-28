import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ChatApp from './ChatApp';
import { useAuth } from '../context/AuthContext';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../components/Sidebar', () => ({
  default: () => <div data-testid="sidebar">Sidebar</div>,
}));

vi.mock('../components/ChatWindow', () => ({
  default: () => <div data-testid="chat-window">ChatWindow</div>,
}));

vi.mock('../components/pages/FeedWindow', () => ({
  default: () => <div data-testid="feed-window">FeedWindow</div>,
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('ChatApp', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('redirects to login if user is not authenticated', () => {
    useAuth.mockReturnValue({ user: null });
    
    render(
      <MemoryRouter>
        <ChatApp />
      </MemoryRouter>
    );
    
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  it('renders chat layout when user is authenticated', () => {
    useAuth.mockReturnValue({ user: { id: 1, username: 'test' } });
    
    render(
      <MemoryRouter>
        <ChatApp />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('feed-window')).toBeInTheDocument();
  });
});
