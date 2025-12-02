import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Phone, Video, MoreVertical, Paperclip, File, Image as ImageIcon, Upload, Maximize2, Minimize2 } from 'lucide-react';
import { useSocket } from '../../contexts/SocketContext';
import { api } from '../../lib/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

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
}

interface Conversation {
  _id: string;
  customer_id: {
    _id: string;
    first_name: string;
    last_name: string;
    email?: string;
    phone: string;
  };
  channel: string;
  status: string;
  unread_count_customer: number;
  unread_count_staff: number;
}

interface ChatWindowProps {
  customerId: string;
  onClose: () => void;
  currentUserId: string;
  currentUserType: 'customer' | 'staff';
}

const ChatWindow: React.FC<ChatWindowProps> = ({ 
  customerId, 
  onClose, 
  currentUserId,
  currentUserType 
}) => {
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const dragCounterRef = useRef(0);
  
  const { 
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
  } = useSocket();

  // Load conversation and messages
  useEffect(() => {
    const loadChat = async () => {
      try {
        setLoading(true);
        
        // Create or get conversation
        const conv = await api.createConversation({
          customer_id: customerId,
          channel: 'in_app'
        });
        
        setConversation(conv);
        
        // Load messages
        const msgs = await api.getMessages(conv._id);
        setMessages(msgs);
        
        // Join the conversation room
        if (socket) {
          joinConversation(conv._id);
        }
        
        // Mark messages as read
        if (currentUserType) {
          markMessagesAsRead(conv._id, currentUserType);
        }
        
      } catch (error) {
        console.error('Error loading chat:', error);
        toast.error('Fehler beim Laden des Chats');
      } finally {
        setLoading(false);
      }
    };

    loadChat();

    return () => {
      if (conversation?._id && socket) {
        leaveConversation(conversation._id);
      }
    };
  }, [customerId]);

  // Auto-scroll to bottom
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Setup real-time listeners
  useEffect(() => {
    if (!socket || !conversation) return;

    const handleNewMessage = (data: any) => {
      if (data.conversation._id === conversation._id) {
        setMessages(prev => [...prev, data]);
        
        // Mark as read if message is from other party
        if (data.sender_type !== currentUserType) {
          setTimeout(() => {
            markMessagesAsRead(conversation._id, currentUserType);
          }, 500);
        }
      }
    };

    const handleTypingStart = (data: any) => {
      if (data.user_type !== currentUserType) {
        setIsTyping(true);
      }
    };

    const handleTypingStop = () => {
      setIsTyping(false);
    };

    onMessageReceived(handleNewMessage);
    onTypingStarted(handleTypingStart);
    onTypingStopped(handleTypingStop);

    return () => {
      if (socket) {
        socket.off('message:received', handleNewMessage);
        socket.off('typing:started', handleTypingStart);
        socket.off('typing:stopped', handleTypingStop);
      }
    };
  }, [socket, conversation, currentUserType]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newMessage.trim() || !conversation) return;

    try {
      const messageData = {
        conversation_id: conversation._id,
        sender_id: currentUserId,
        sender_type: currentUserType,
        content: newMessage.trim(),
        message_type: 'text' as const
      };

      // Send via Socket.IO for real-time delivery
      sendMessage(messageData);
      
      setNewMessage('');
      stopTyping(conversation._id, currentUserId, currentUserType);
      
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Fehler beim Senden der Nachricht');
    }
  };

  const handleTyping = () => {
    if (!conversation) return;

    startTyping(conversation._id, currentUserId, currentUserType);

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Stop typing after 3 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping(conversation._id, currentUserId, currentUserType);
    }, 3000);
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current--;
    if (dragCounterRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    dragCounterRef.current = 0;
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFiles(files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFiles(files);
  };

  const handleFiles = (files: File[]) => {
    // Validate file size (max 10MB per file)
    const maxSize = 10 * 1024 * 1024;
    const validFiles = files.filter(file => {
      if (file.size > maxSize) {
        toast.error(`${file.name} ist zu groß. Maximum: 10MB`);
        return false;
      }
      return true;
    });

    setAttachments(prev => [...prev, ...validFiles]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return <ImageIcon className="w-5 h-5 text-blue-600" />;
    }
    return <File className="w-5 h-5 text-gray-600" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Chat wird geladen...</p>
        </div>
      </div>
    );
  }

  if (!conversation) {
    return null;
  }

  const customer = conversation.customer_id;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-lg shadow-xl flex flex-col transition-all ${
        isMaximized ? 'w-full h-full' : 'w-full max-w-2xl h-[600px]'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-blue-600 text-white rounded-t-lg flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center font-bold">
              {customer.first_name[0]}{customer.last_name[0]}
            </div>
            <div>
              <h3 className="font-semibold">
                {customer.first_name} {customer.last_name}
              </h3>
              <p className="text-xs opacity-90">
                {isConnected ? 'Online' : 'Offline'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition-colors">
              <Phone className="w-5 h-5" />
            </button>
            <button className="p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition-colors">
              <Video className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIsMaximized(!isMaximized)}
              className="p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition-colors"
              title={isMaximized ? 'Verkleinern' : 'Maximieren'}
            >
              {isMaximized ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
            </button>
            <button className="p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition-colors">
              <MoreVertical className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages with Drag & Drop */}
        <div
          ref={dropZoneRef}
          className={`flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 relative ${
            isDragging ? 'bg-blue-50' : ''
          }`}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          {isDragging && (
            <div className="absolute inset-0 bg-blue-100 bg-opacity-90 border-4 border-dashed border-blue-400 rounded-lg flex items-center justify-center z-50 m-2 pointer-events-none">
              <div className="text-center pointer-events-none">
                <Upload className="w-16 h-16 text-blue-600 mx-auto mb-3" />
                <p className="text-blue-700 font-bold text-lg">
                  Dateien hier ablegen
                </p>
                <p className="text-blue-600 text-sm mt-2">
                  Maximale Größe: 10MB pro Datei
                </p>
              </div>
            </div>
          )}
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>Keine Nachrichten. Starten Sie die Konversation!</p>
            </div>
          ) : (
            messages.map((message) => {
              const isOwnMessage = message.sender_type === currentUserType;
              return (
                <div
                  key={message._id}
                  className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] rounded-lg px-4 py-2 ${
                      isOwnMessage
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-900 border border-gray-200'
                    }`}
                  >
                    <p className="break-words">{message.content}</p>
                    <p
                      className={`text-xs mt-1 ${
                        isOwnMessage ? 'text-blue-100' : 'text-gray-500'
                      }`}
                    >
                      {format(new Date(message.createdAt), 'HH:mm')}
                      {isOwnMessage && message.read && ' ✓✓'}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white text-gray-900 border border-gray-200 rounded-lg px-4 py-2">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-200 bg-white rounded-b-lg">
          {/* Attachment Preview */}
          {attachments.length > 0 && (
            <div className="p-3 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-gray-700">
                  Anhänge ({attachments.length})
                </p>
                <button
                  type="button"
                  onClick={() => setAttachments([])}
                  className="text-xs text-red-600 hover:text-red-700"
                >
                  Alle entfernen
                </button>
              </div>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {attachments.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 bg-white rounded-lg p-2 border border-gray-200"
                  >
                    {getFileIcon(file)}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttachment(index)}
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      <X className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="p-4">
            <form onSubmit={handleSendMessage} className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  multiple
                  className="hidden"
                  accept="image/*,.pdf,.doc,.docx,.txt"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Datei anhängen"
                >
                  <Paperclip className="w-5 h-5" />
                </button>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => {
                    setNewMessage(e.target.value);
                    handleTyping();
                  }}
                  placeholder="Nachricht eingeben oder Dateien hier ablegen..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={!isConnected}
                />
                <button
                  type="submit"
                  disabled={(!newMessage.trim() && attachments.length === 0) || !isConnected}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Senden</span>
                </button>
              </div>
              {!isConnected && (
                <p className="text-sm text-red-500">
                  Verbindung getrennt. Versuche erneut zu verbinden...
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;