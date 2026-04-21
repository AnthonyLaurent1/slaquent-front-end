import React, { useState } from 'react';
import { SendIcon } from 'lucide-react';
import './MessageItems.css';

export default function MessageInput({ onSendMessage }) {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(text.trim());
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
      />
      <button type="submit" disabled={!text.trim()} className="send-btn" title="Envoyer">
        <SendIcon size={20} />
      </button>
    </form>
  );
}
