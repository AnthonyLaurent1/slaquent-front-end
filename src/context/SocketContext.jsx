import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  
  useEffect(() => {
    if (!user) return;
    
    // Connect to websocket at current origin. Vite proxy will forward /socket.io
    const newSocket = io();
    
    setSocket(newSocket);
    
    newSocket.on('connect', () => {
      setIsConnected(true);
      newSocket.emit('session:register', { userId: user.id }, (res) => {
        if (!res.ok) {
          console.error("Socket session register failed:", res.error);
        }
      });
    });
    
    newSocket.on('disconnect', () => {
      setIsConnected(false);
    });
    
    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  // Optionally provide a custom emit helper
  const sendMessage = (senderId, recipientId, content, cb) => {
    if (socket) {
      socket.emit('message:send', { senderId, recipientId, content }, cb);
    }
  };

  return (
    <SocketContext.Provider value={{ socket, isConnected, sendMessage }}>
      {children}
    </SocketContext.Provider>
  );
};
