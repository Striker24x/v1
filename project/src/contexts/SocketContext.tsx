import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { notificationService } from '../lib/notifications';

interface Message {
  _id: string;
  conversation_id: string;
  sender_id: string;
  sender_type: 'customer' | 'staff';
  content: string;
  message_type: 'text' | 'image' | 'file' | 'system';
  read: boolean;
  read_at?: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface Conversation {
  _id: string;
  customer_id: any;
  staff_id?: string;
  channel: 'in_app' | 'whatsapp' | 'sms' | 'email' | 'phone';
  status: 'active' | 'archived' | 'closed';
  last_message?: {
    content: string;
    sender_type: 'customer' | 'staff';
    timestamp: Date;
  };
  unread_count_customer: number;
  unread_count_staff: number;
  createdAt: Date;
  updatedAt: Date;
}

interface TypingUser {
  user_id: string;
  user_type: 'customer' | 'staff';
}

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  joinConversation: (conversationId: string) => void;
  leaveConversation: (conversationId: string) => void;
  sendMessage: (data: {
    conversation_id: string;
    sender_id: string;
    sender_type: 'customer' | 'staff';
    content: string;
    message_type?: 'text' | 'image' | 'file' | 'system';
  }) => void;
  markMessagesAsRead: (conversationId: string, userType: 'customer' | 'staff') => void;
  startTyping: (conversationId: string, userId: string, userType: 'customer' | 'staff') => void;
  stopTyping: (conversationId: string, userId: string, userType: 'customer' | 'staff') => void;
  onMessageReceived: (callback: (data: { message: Message; conversation: Conversation }) => void) => void;
  onMessagesRead: (callback: (data: { conversation_id: string; user_type: string }) => void) => void;
  onTypingStarted: (callback: (data: TypingUser) => void) => void;
  onTypingStopped: (callback: (data: TypingUser) => void) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  
  // useAuth sollte funktionieren, da SocketProvider innerhalb von AuthProvider ist
  // Falls es einen Fehler gibt, wird es beim Rendern sichtbar sein
  const { user } = useAuth();

  useEffect(() => {
    // Request notification permission on mount
    if (notificationService.isSupported()) {
      notificationService.requestPermission();
    }

    // Connect to Socket.IO server
    const socketInstance = io(import.meta.env.VITE_API_URL || 'http://localhost:3001', {
      transports: ['websocket', 'polling'],
      withCredentials: true
    });

    socketInstance.on('connect', () => {
      console.log('✅ Connected to Socket.IO server');
      setIsConnected(true);
      
      // Join with user ID if authenticated
      if (user?.id) {
        socketInstance.emit('user:join', user.id);
      }
    });

    socketInstance.on('disconnect', () => {
      console.log('❌ Disconnected from Socket.IO server');
      setIsConnected(false);
    });

    socketInstance.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });

    // Listen for new messages globally for notifications
    socketInstance.on('message:received', (data: any) => {
      // Show notification if the message is not from the current user
      if (data.sender_type !== 'staff' && data.sender_id !== user?.id) {
        const senderName = data.conversation?.customer_id?.first_name
          ? `${data.conversation.customer_id.first_name} ${data.conversation.customer_id.last_name}`
          : 'Kunde';
        
        notificationService.showMessageNotification(
          senderName,
          data.content,
          data.conversation_id
        );
      }
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [user?.id]);

  const joinConversation = useCallback((conversationId: string) => {
    if (socket) {
      socket.emit('conversation:join', conversationId);
    }
  }, [socket]);

  const leaveConversation = useCallback((conversationId: string) => {
    if (socket) {
      socket.emit('conversation:leave', conversationId);
    }
  }, [socket]);

  const sendMessage = useCallback((data: {
    conversation_id: string;
    sender_id: string;
    sender_type: 'customer' | 'staff';
    content: string;
    message_type?: 'text' | 'image' | 'file' | 'system';
  }) => {
    if (socket) {
      socket.emit('message:send', data);
    }
  }, [socket]);

  const markMessagesAsRead = useCallback((conversationId: string, userType: 'customer' | 'staff') => {
    if (socket) {
      socket.emit('message:read', { conversation_id: conversationId, user_type: userType });
    }
  }, [socket]);

  const startTyping = useCallback((conversationId: string, userId: string, userType: 'customer' | 'staff') => {
    if (socket) {
      socket.emit('typing:start', { conversation_id: conversationId, user_id: userId, user_type: userType });
    }
  }, [socket]);

  const stopTyping = useCallback((conversationId: string, userId: string, userType: 'customer' | 'staff') => {
    if (socket) {
      socket.emit('typing:stop', { conversation_id: conversationId, user_id: userId, user_type: userType });
    }
  }, [socket]);

  const onMessageReceived = useCallback((callback: (data: any) => void) => {
    if (socket) {
      socket.on('message:received', callback);
      return () => {
        socket.off('message:received', callback);
      };
    }
  }, [socket]);

  const onMessagesRead = useCallback((callback: (data: any) => void) => {
    if (socket) {
      socket.on('messages:read', callback);
      return () => {
        socket.off('messages:read', callback);
      };
    }
  }, [socket]);

  const onTypingStarted = useCallback((callback: (data: TypingUser) => void) => {
    if (socket) {
      socket.on('typing:started', callback);
      return () => {
        socket.off('typing:started', callback);
      };
    }
  }, [socket]);

  const onTypingStopped = useCallback((callback: (data: TypingUser) => void) => {
    if (socket) {
      socket.on('typing:stopped', callback);
      return () => {
        socket.off('typing:stopped', callback);
      };
    }
  }, [socket]);

  const value: SocketContextType = {
    socket,
    isConnected,
    joinConversation,
    leaveConversation,
    sendMessage,
    markMessagesAsRead,
    startTyping,
    stopTyping,
    onMessageReceived,
    onMessagesRead,
    onTypingStarted,
    onTypingStopped
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};