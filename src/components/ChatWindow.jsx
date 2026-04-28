import React, { useEffect, useState, useRef } from 'react';
import PropTypes from 'prop-types';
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
    // mark initial load for scroll behavior
    isInitialLoad.current = true;

    const roomId = activeRoom?.id;
    if (roomId && user?.id) {
      listMessages(roomId, user.id)
        .then((data) => setMessages(data || []))
        .catch(console.error);
    }
  }, [activeRoom?.id, user?.id]);

  useEffect(() => {
    if (!socket) return;

    const activeRoomId = activeRoom?.id;
    const activeContactId = activeRoom?.contact?.id;

    const handleMessageReceived = (msg) => {
      if (!msg) return;
      if (activeRoomId && (msg.roomId === activeRoomId || msg.senderId === activeContactId)) {
        setMessages((prev) => (prev.find((m) => m.id === msg.id) ? prev : [...prev, msg]));
        
        // Emitting read receipt immediately since we are in the active room
        socket.emit('message:read', { messageId: msg.id, roomId: activeRoomId, senderId: msg.senderId });
      }
    };

    const handleMessageSent = ({ message }) => {
      if (!message) return;
      if (activeRoomId && (message.roomId === activeRoomId || message.recipientId === activeContactId)) {
        setMessages((prev) => {
          const exists = prev.find((m) => m.id === message.id || m.tempId === message.tempId);
          if (exists) {
            return prev.map(m => m.id === message.id || m.tempId === message.tempId ? { ...m, ...message, status: 'sent' } : m);
          }
          return [...prev, { ...message, status: 'sent' }];
        });
      }
    };

    const handleMessageRead = ({ messageId, roomId }) => {
      if (activeRoomId && roomId === activeRoomId) {
        setMessages((prev) => 
          prev.map(m => {
            // Depending on logic, mark all messages before this as read, or just this one
            // Assuming we mark all as read for simplicity
            if (m.senderId === user?.id) {
              return { ...m, status: 'read' };
            }
            return m;
          })
        );
      }
    };

    socket.on('message:received', handleMessageReceived);
    socket.on('message:sent', handleMessageSent);
    socket.on('message:read', handleMessageRead);

    return () => {
      socket.off('message:received', handleMessageReceived);
      socket.off('message:sent', handleMessageSent);
      socket.off('message:read', handleMessageRead);
    };
  }, [socket, activeRoom?.id, activeRoom?.contact?.id]);

  useEffect(() => {
    if (!scrollRef.current) return;

    if (isInitialLoad.current && messages.length > 0) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      isInitialLoad.current = false;
    } else {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const handleSend = (text) => {
    if (!socket || !activeRoom || !user) return;
    
    // Optimistic update
    const tempId = Date.now().toString();
    const tempMessage = {
      tempId,
      content: text,
      senderId: user.id,
      roomId: activeRoom.id,
      createdAt: new Date().toISOString(),
      status: 'sending'
    };
    setMessages(prev => [...prev, tempMessage]);

    sendMessage(user.id, activeRoom.contact?.id, text, (res) => {
      if (!res?.ok) {
        console.error('Message send failed', res?.error || res);
        // We could revert the optimistic update here or mark it as failed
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
          <div className="avatar-header">{activeRoom.contact?.username?.charAt(0).toUpperCase() || '?'}</div>
          <div className="chat-header-text">
            <h2>{activeRoom.contact?.username}</h2>
          </div>
        </div>
      </div>

      <div className="chat-messages" ref={scrollRef}>
        {messages.map((msg, idx) => (
          <MessageItem
            key={msg.id || msg.tempId || idx}
            message={msg}
            isMine={msg.senderId === user?.id}
          />
        ))}
      </div>

      <div className="chat-input-area">
        <MessageInput onSendMessage={handleSend} />
      </div>
    </div>
  );
}

ChatWindow.propTypes = {
  activeRoom: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    contact: PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      username: PropTypes.string,
    }),
  }),
};
