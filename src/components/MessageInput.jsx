import React, { useState } from 'react';
import { Send } from 'lucide-react';
import PropTypes from 'prop-types';
import './MessageItems.css';

export default function MessageInput({ onSendMessage }) {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setText('');
  };

  return (
    <form className="message-input-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Écrivez votre message..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="message-input"
        autoFocus
        aria-label="Message input"
      />
      <button type="submit" disabled={!text.trim()} className="send-btn" title="Envoyer">
        <Send size={20} />
      </button>
    </form>
  );
}

MessageInput.propTypes = {
  onSendMessage: PropTypes.func.isRequired,
};
