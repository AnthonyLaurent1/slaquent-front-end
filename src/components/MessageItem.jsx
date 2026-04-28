import React from 'react';
import { format } from 'date-fns';
import clsx from 'clsx';
import { Check, CheckCheck } from 'lucide-react';
import './MessageItems.css';

export default function MessageItem({ message, isMine }) {
  const timeString = message.createdAt ? format(new Date(message.createdAt), 'HH:mm') : '';

  return (
    <div className={clsx('message-row', { 'message-mine': isMine })}>
      <div className="message-bubble-wrapper">
        <div className="message-bubble">
          <p className="message-content">{message.content}</p>
        </div>
        <div className="message-meta">
          <span className="message-time">{timeString}</span>
          {isMine && (
            <span className={clsx('message-status', { 'status-read': message.isRead })}>
              {message.isRead ? <CheckCheck size={14} /> : <Check size={14} />}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
