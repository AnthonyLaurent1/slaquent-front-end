import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { SocketProvider, useSocket } from './SocketContext';
import { useAuth } from './AuthContext';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('./AuthContext', () => ({
  useAuth: vi.fn(),
}));

const mockSocketOn = vi.fn();
const mockSocketEmit = vi.fn();
const mockSocketDisconnect = vi.fn();

vi.mock('socket.io-client', () => ({
  io: vi.fn(() => ({
    on: mockSocketOn,
    emit: mockSocketEmit,
    disconnect: mockSocketDisconnect,
  })),
}));

const TestComponent = () => {
  const { isConnected, sendMessage } = useSocket();
  
  return (
    <div>
      <div data-testid="status">{isConnected ? 'Connected' : 'Disconnected'}</div>
      <button onClick={() => sendMessage(1, 2, 'hello', vi.fn())}>Send</button>
    </div>
  );
};

describe('SocketContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not connect if user is null', () => {
    useAuth.mockReturnValue({ user: null });
    
    render(
      <SocketProvider>
        <TestComponent />
      </SocketProvider>
    );
    
    expect(screen.getByTestId('status')).toHaveTextContent('Disconnected');
  });

  it('connects when user is present', () => {
    useAuth.mockReturnValue({ user: { id: 1 } });
    
    render(
      <SocketProvider>
        <TestComponent />
      </SocketProvider>
    );
    
    // Simulate socket connect event
    const connectHandler = mockSocketOn.mock.calls.find(call => call[0] === 'connect')[1];
    act(() => {
      connectHandler();
    });
    
    expect(screen.getByTestId('status')).toHaveTextContent('Connected');
    expect(mockSocketEmit).toHaveBeenCalledWith('session:register', { userId: 1 }, expect.any(Function));
  });

  it('sends message via socket', () => {
    useAuth.mockReturnValue({ user: { id: 1 } });
    
    render(
      <SocketProvider>
        <TestComponent />
      </SocketProvider>
    );
    
    act(() => {
      screen.getByText('Send').click();
    });
    
    expect(mockSocketEmit).toHaveBeenCalledWith('message:send', { senderId: 1, recipientId: 2, content: 'hello' }, expect.any(Function));
  });
});
