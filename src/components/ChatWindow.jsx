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
        })
        .catch(console.error);
    }
  }, [activeRoom, user.id]);

  useEffect(() => {
    if (!socket) return;
    
    // Listen for incoming messages
    const handleMessageReceived = (msg) => {
      if (activeRoom && (msg.roomId === activeRoom.id || msg.senderId === activeRoom.contact.id)) {
        setMessages(prev => {
          if (prev.find(m => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      }
    };
    
    // Listen for messages we sent successfully from backend ack or broadcast
    const handleMessageSent = ({ message }) => {
      if (activeRoom && (message.roomId === activeRoom.id || message.recipientId === activeRoom.contact.id)) {
         setMessages(prev => {
            if (prev.find(m => m.id === message.id)) return prev;
            return [...prev, message];
         });
      }
    };

    socket.on('message:received', handleMessageReceived);
    socket.on('message:sent', handleMessageSent);

    return () => {
      socket.off('message:received', handleMessageReceived);
      socket.off('message:sent', handleMessageSent);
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
