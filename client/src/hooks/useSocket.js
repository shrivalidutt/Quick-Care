import { useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import useAuthStore from '../stores/authStore';

let socket = null;

export const useSocket = () => {
  const token = useAuthStore((s) => s.token);

  useEffect(() => {
    if (!socket) {
      socket = io('/', {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 10,
      });

      socket.on('connect', () => {
        console.log('🔌 Socket connected');
      });

      socket.on('disconnect', () => {
        console.log('🔌 Socket disconnected');
      });
    }

    return () => {
      // Don't disconnect on component unmount — keep alive across navigation
    };
  }, [token]);

  const subscribe = useCallback((event, callback) => {
    if (socket) {
      socket.on(event, callback);
      return () => socket.off(event, callback);
    }
    return () => {};
  }, []);

  const subscribeToIssue = useCallback((issueId) => {
    if (socket) {
      socket.emit('issue:subscribe', issueId);
      return () => socket.emit('issue:unsubscribe', issueId);
    }
    return () => {};
  }, []);

  return { socket, subscribe, subscribeToIssue };
};

export const getSocket = () => socket;
