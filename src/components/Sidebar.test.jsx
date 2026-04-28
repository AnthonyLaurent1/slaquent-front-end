import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';
import { listRooms, createOrGetRoom } from '../api/chat';
import { listUsers } from '../api/auth';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../api/chat', () => ({
  listRooms: vi.fn(),
  createOrGetRoom: vi.fn(),
}));

vi.mock('../api/auth', () => ({
  listUsers: vi.fn(),
}));

describe('Sidebar', () => {
  const mockUser = { id: 1, username: 'testuser' };
  const mockLogout = vi.fn();
  
  beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({ user: mockUser, logout: mockLogout });
    listRooms.mockResolvedValue([]);
    listUsers.mockResolvedValue([
      { id: 1, username: 'testuser' },
      { id: 2, username: 'otheruser' }
    ]);
  });

  it('renders user profile and fetches data', async () => {
    render(<Sidebar activeView="chat" onSelectFeed={vi.fn()} onSelectRoom={vi.fn()} />);
    
    expect(screen.getByText('testuser')).toBeInTheDocument();
    
    await waitFor(() => {
      expect(screen.getByText('otheruser')).toBeInTheDocument();
    });
  });

  it('filters contacts on search', async () => {
    listUsers.mockResolvedValue([
      { id: 1, username: 'testuser' },
      { id: 2, username: 'alice' },
      { id: 3, username: 'bob' }
    ]);

    render(<Sidebar activeView="chat" onSelectFeed={vi.fn()} onSelectRoom={vi.fn()} />);
    
    await waitFor(() => {
      expect(screen.getByText('alice')).toBeInTheDocument();
      expect(screen.getByText('bob')).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText('Rechercher');
    fireEvent.change(searchInput, { target: { value: 'ali' } });

    expect(screen.getByText('alice')).toBeInTheDocument();
    expect(screen.queryByText('bob')).not.toBeInTheDocument();
  });

  it('calls logout when logout button is clicked', () => {
    render(<Sidebar activeView="chat" onSelectFeed={vi.fn()} onSelectRoom={vi.fn()} />);
    const logoutBtn = screen.getByTitle('Déconnexion');
    fireEvent.click(logoutBtn);
    expect(mockLogout).toHaveBeenCalled();
  });

  it('calls onSelectRoom when a contact is clicked', async () => {
    const mockOnSelectRoom = vi.fn();
    createOrGetRoom.mockResolvedValue({ id: 10, userA: { id: 1 }, userB: { id: 2 } });
    
    render(<Sidebar activeView="chat" onSelectFeed={vi.fn()} onSelectRoom={mockOnSelectRoom} />);
    
    await waitFor(() => {
      expect(screen.getByText('otheruser')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('otheruser'));
    
    await waitFor(() => {
      expect(createOrGetRoom).toHaveBeenCalledWith(1, 2);
      expect(mockOnSelectRoom).toHaveBeenCalledWith(expect.objectContaining({ id: 10 }));
    });
  });
});
