import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { listMessages } from '../api/chat';
import MessageItem from './MessageItem';
import MessageInput from './MessageInput';
import { MessageSquarePlus } from 'lucide-react';
import './ChatWindow.css';

export default function ChatWindow({ activeRoom }) {
  const { user } = useAuth();
  const { socket, sendMessage } = useSocket();
  const [messages, setMessages] = useState([]);
  const scrollRef = useRef(null);
  const isInitialLoad = useRef(true);

  useEffect(() => {
    setMessages([]);
    isInitialLoad.current = true;
    
    if (activeRoom?.id) {
      listMessages(activeRoom.id, user.id)
        .then(data => {
          setMessages(data || []);
          // Signal that we've read everything upon opening the room
          socket?.emit('room:read', { roomId: activeRoom.id, targetUserId: activeRoom.contact.id });
        })
        .catch(console.error);
    }
  }, [activeRoom, user.id, socket]);

  useEffect(() => {
    if (!socket) return;
    
    socket.on('message:received', (msg) => {
      if (activeRoom && (msg.roomId === activeRoom.id || msg.senderId === activeRoom.contact.id)) {
        setMessages(prev => {
          if (prev.find(m => m.id === msg.id)) return prev;
          return [...prev, { ...msg, isRead: true }]; // We've seen it if the room is open
        });
        // Immediately notify sender that we've read this new message
        socket.emit('room:read', { roomId: activeRoom.id, targetUserId: activeRoom.contact.id });
      }
    });

    socket.on('message:sent', ({ message }) => {
      if (activeRoom && (message.roomId === activeRoom.id || message.recipientId === activeRoom.contact.id)) {
         setMessages(prev => {
            if (prev.find(m => m.id === message.id)) return prev;
            return [...prev, message];
         });
      }
    });

    socket.on('room:read:update', ({ roomId }) => {
      if (activeRoom && roomId === activeRoom.id) {
        setMessages(prev => prev.map(m => ({ ...m, isRead: true })));
      }
    });

    return () => {
      socket.off('message:received');
      socket.off('message:sent');
      socket.off('room:read:update');
    };
  }, [socket, activeRoom]);

  useEffect(() => {
    if (!scrollRef.current) return;
    
    if (isInitialLoad.current && messages.length > 0) {
      // Instant scroll for initial load
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      isInitialLoad.current = false;
    } else {
      // Smooth scroll for new messages
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages]);

  const handleSend = (text) => {
    if (!socket || !activeRoom) return;
    sendMessage(user.id, activeRoom.contact.id, text, (res) => {
      if (!res.ok) {
        console.error("Message send failed", res.error);
      }
    });
  };

  if (!activeRoom) {
    return (
      <div className="chat-window-empty">
        <div className="empty-state">
          <div className="empty-icon-wrapper">
            <MessageSquarePlus size={48} className="empty-icon" />
          </div>
          <h2>Vos messages</h2>
          <p>Sélectionnez une conversation ou commencez à chatter avec un nouvel ami !</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-window-container">
      <div className="chat-header">
        <div className="chat-header-info">
          <div className="avatar-header">{activeRoom.contact.username.charAt(0).toUpperCase()}</div>
          <div className="chat-header-text">
            <h2>{activeRoom.contact.username}</h2>
          </div>
        </div>
      </div>
      
      <div className="chat-messages" ref={scrollRef}>
        {messages.map(msg => (
          <MessageItem 
            key={msg.id || Math.random()} 
            message={msg} 
            isMine={msg.senderId === user.id} 
          />
        ))}
      </div>

      <div className="chat-input-area">
        <MessageInput onSendMessage={handleSend} />
      </div>
    </div>
  );
}
