import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import FeedWindow from '../components/pages/FeedWindow';
import { useAuth } from '../context/AuthContext';
import './ChatApp.css';

export default function Feed() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="chat-layout-wrapper">
      <div className="glass-panel chat-container">
        <Sidebar activeRoom={null} onSelectRoom={() => {}} />
        <FeedWindow />
      </div>
    </div>
  );
}
