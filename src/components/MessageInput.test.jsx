import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import MessageInput from './MessageInput';
import { describe, it, expect, vi } from 'vitest';

describe('MessageInput', () => {
  it('calls onSendMessage with trimmed text on submit', () => {
    const mockOnSendMessage = vi.fn();
    render(<MessageInput onSendMessage={mockOnSendMessage} />);
    
    const input = screen.getByLabelText('Message input');
    const button = screen.getByRole('button', { name: /envoyer/i });
    
    fireEvent.change(input, { target: { value: '  Hello  ' } });
    fireEvent.click(button);
    
    expect(mockOnSendMessage).toHaveBeenCalledWith('Hello');
    expect(input.value).toBe('');
  });

  it('does not call onSendMessage if input is empty', () => {
    const mockOnSendMessage = vi.fn();
    render(<MessageInput onSendMessage={mockOnSendMessage} />);
    
    const button = screen.getByRole('button', { name: /envoyer/i });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    
    expect(mockOnSendMessage).not.toHaveBeenCalled();
  });
});
