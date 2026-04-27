/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!user) return;

    const newSocket = io();
    socketRef.current = newSocket;

    newSocket.on('connect', () => {
      setIsConnected(true);
      setSocket(newSocket);
      newSocket.emit('session:register', { userId: user.id }, (res) => {
        if (!res?.ok) {
          console.error('Socket session register failed:', res?.error || res);
        }
      });
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      setSocket(null);
    });

    return () => {
      try {
        newSocket.disconnect();
      } catch {
        // ignore
      }
      socketRef.current = null;
      setSocket(null);
      setIsConnected(false);
    };
  }, [user]);

  const sendMessage = useCallback((senderId, recipientId, content, cb) => {
    const s = socketRef.current ?? socket;
    if (s) {
      s.emit('message:send', { senderId, recipientId, content }, cb);
    }
  }, [socket]);

  return (
    <SocketContext.Provider value={{ socket, isConnected, sendMessage }}>
      {children}
    </SocketContext.Provider>
  );
};
