import React from 'react';
import { render, screen } from '@testing-library/react';
import MessageItem from './MessageItem';
import { describe, it, expect } from 'vitest';

describe('MessageItem', () => {
  const mockMessage = {
    id: 1,
    content: 'Hello World',
    createdAt: '2024-01-01T10:00:00Z',
    sender: { id: 2, username: 'Alice' }
  };

  it('renders message content', () => {
    render(<MessageItem message={mockMessage} />);
    expect(screen.getByText('Hello World')).toBeInTheDocument();
  });

  it('renders sender when showSender is true', () => {
    render(<MessageItem message={mockMessage} showSender={true} />);
    expect(screen.getByText('Alice')).toBeInTheDocument();
  });

  it('applies mine class when isMine is true', () => {
    const { container } = render(<MessageItem message={mockMessage} isMine={true} />);
    expect(container.firstChild).toHaveClass('message-mine');
  });
});
