import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import FeedWindow from '../components/pages/FeedWindow';
import { useAuth } from '../context/AuthContext';
import './ChatApp.css';

export default function ChatApp() {
  const [activeRoom, setActiveRoom] = useState(null);
  const [activeView, setActiveView] = useState('feed');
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
      <div className="glass-panel chat-container">
        <Sidebar
          activeRoom={activeRoom}
          activeView={activeView}
          onSelectFeed={() => setActiveView('feed')}
          onSelectRoom={(room) => {
            setActiveRoom(room);
            setActiveView('chat');
          }}
        />
        <div className="content-panel">
          {activeView === 'feed' ? <FeedWindow /> : <ChatWindow activeRoom={activeRoom} />}
        </div>
      </div>
    </div>
  );
}
