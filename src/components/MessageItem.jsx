import React from 'react';
import PropTypes from 'prop-types';
import { format } from 'date-fns';
import clsx from 'clsx';
import { Check, CheckCheck, Clock } from 'lucide-react';
import './MessageItems.css';

export default function MessageItem({ message, isMine, showSender }) {
  const timeString = message?.createdAt ? format(new Date(message.createdAt), 'HH:mm') : '';

  return (
    <div className={clsx('message-row', { 'message-mine': isMine })}>
      <div className="message-bubble-wrapper">
        {showSender && (
          <div className="message-sender">{message?.sender?.username || 'Anonyme'}</div>
        )}
        <div className="message-bubble">
          <p className="message-content">{message?.content}</p>
        </div>
        <div className="message-meta">
          <span className="message-time">{timeString}</span>
          {isMine && (
            <span className="message-status">
              {message?.status === 'sending' && <Clock size={12} />}
              {(!message?.status || message?.status === 'sent') && <Check size={14} />}
              {message?.status === 'read' && <CheckCheck size={14} className="status-read" />}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

MessageItem.propTypes = {
  message: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    content: PropTypes.string,
    createdAt: PropTypes.string,
    status: PropTypes.oneOf(['sending', 'sent', 'read']),
    senderId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    sender: PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      username: PropTypes.string,
    }),
  }).isRequired,
  isMine: PropTypes.bool,
};

MessageItem.defaultProps = {
  isMine: false,
  showSender: false,
};

MessageItem.propTypes.showSender = PropTypes.bool;
