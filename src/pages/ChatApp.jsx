import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import { useAuth } from '../context/AuthContext';
import './ChatApp.css';

export default function ChatApp() {
  const [activeRoom, setActiveRoom] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="chat-layout-wrapper">
      <div className="bg-blobs">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
      </div>
      <div className="glass-panel chat-container">
        <Sidebar activeRoom={activeRoom} onSelectRoom={setActiveRoom} />
        <ChatWindow activeRoom={activeRoom} />
      </div>
    </div>
  );
}
