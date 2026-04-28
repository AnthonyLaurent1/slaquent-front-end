import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import ChatWindow from './ChatWindow';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { listMessages } from '../api/chat';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../context/SocketContext', () => ({
  useSocket: vi.fn(),
}));

vi.mock('../api/chat', () => ({
  listMessages: vi.fn(),
}));

describe('ChatWindow', () => {
  const mockUser = { id: 1, username: 'testuser' };
  const mockSocket = {
    on: vi.fn(),
    off: vi.fn(),
  };
  const mockSendMessage = vi.fn();
  
  beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({ user: mockUser });
    useSocket.mockReturnValue({ socket: mockSocket, sendMessage: mockSendMessage });
    listMessages.mockResolvedValue([]);
    
    // Mock scroll functions
    window.HTMLElement.prototype.scrollTo = vi.fn();
  });

  it('renders empty state when no activeRoom', () => {
    render(<ChatWindow activeRoom={null} />);
    expect(screen.getByText('Vos messages')).toBeInTheDocument();
  });

  it('renders messages for active room', async () => {
    listMessages.mockResolvedValue([
      { id: 1, content: 'Hello', senderId: 1 },
      { id: 2, content: 'Hi', senderId: 2 }
    ]);

    render(<ChatWindow activeRoom={{ id: 10, contact: { id: 2, username: 'bob' } }} />);
    
    await waitFor(() => {
      expect(screen.getByText('Hello')).toBeInTheDocument();
      expect(screen.getByText('Hi')).toBeInTheDocument();
    });
  });

  it('sends a message', async () => {
    render(<ChatWindow activeRoom={{ id: 10, contact: { id: 2, username: 'bob' } }} />);
    
    const input = screen.getByLabelText('Message input');
    fireEvent.change(input, { target: { value: 'Test message' } });
    
    const sendBtn = screen.getByTitle('Envoyer');
    fireEvent.click(sendBtn);
    
    expect(mockSendMessage).toHaveBeenCalledWith(1, 2, 'Test message', expect.any(Function));
  });
});
