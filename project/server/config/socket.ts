import { Server as SocketServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import Message from '../models/Message';
import Conversation from '../models/Conversation';
import mongoose from 'mongoose';

interface MessageData {
  conversation_id: string;
  sender_id: string;
  sender_type: 'customer' | 'staff';
  content: string;
  message_type?: 'text' | 'image' | 'file' | 'system';
}

interface TypingData {
  conversation_id: string;
  user_id: string;
  user_type: 'customer' | 'staff';
}

export const setupSocketIO = (httpServer: HTTPServer) => {
  const io = new SocketServer(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Store connected users
  const connectedUsers = new Map<string, string>(); // userId -> socketId

  io.on('connection', (socket: Socket) => {
    console.log('✅ New client connected:', socket.id);

    // User joins with their ID
    socket.on('user:join', (userId: string) => {
      connectedUsers.set(userId, socket.id);
      console.log(`User ${userId} joined with socket ${socket.id}`);
    });

    // Join a conversation room
    socket.on('conversation:join', (conversationId: string) => {
      socket.join(`conversation:${conversationId}`);
      console.log(`Socket ${socket.id} joined conversation ${conversationId}`);
    });

    // Leave a conversation room
    socket.on('conversation:leave', (conversationId: string) => {
      socket.leave(`conversation:${conversationId}`);
      console.log(`Socket ${socket.id} left conversation ${conversationId}`);
    });

    // Send a message
    socket.on('message:send', async (data: MessageData) => {
      try {
        // Create new message in database
        const message = new Message({
          conversation_id: data.conversation_id,
          sender_id: data.sender_id,
          sender_type: data.sender_type,
          content: data.content,
          message_type: data.message_type || 'text',
          read: false
        });

        await message.save();

        // Update conversation with last message
        const conversation = await Conversation.findById(data.conversation_id);
        if (conversation) {
          conversation.last_message = {
            content: data.content,
            sender_type: data.sender_type,
            timestamp: new Date()
          };

          // Increment unread count for the recipient
          if (data.sender_type === 'customer') {
            conversation.unread_count_staff += 1;
          } else {
            conversation.unread_count_customer += 1;
          }

          await conversation.save();
        }

        // Emit message to all users in the conversation room
        io.to(`conversation:${data.conversation_id}`).emit('message:received', {
          ...message.toObject(),
          conversation: conversation?.toObject()
        });

        console.log(`Message sent in conversation ${data.conversation_id}`);
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('message:error', { error: 'Failed to send message' });
      }
    });

    // Mark messages as read
    socket.on('message:read', async (data: { conversation_id: string; user_type: 'customer' | 'staff' }) => {
      try {
        const { conversation_id, user_type } = data;

        // Mark all unread messages as read
        await Message.updateMany(
          {
            conversation_id: new mongoose.Types.ObjectId(conversation_id),
            sender_type: user_type === 'customer' ? 'staff' : 'customer',
            read: false
          },
          {
            $set: {
              read: true,
              read_at: new Date()
            }
          }
        );

        // Reset unread count in conversation
        const conversation = await Conversation.findById(conversation_id);
        if (conversation) {
          if (user_type === 'customer') {
            conversation.unread_count_customer = 0;
          } else {
            conversation.unread_count_staff = 0;
          }
          await conversation.save();
        }

        // Notify all users in the conversation
        io.to(`conversation:${conversation_id}`).emit('messages:read', {
          conversation_id,
          user_type
        });

        console.log(`Messages marked as read in conversation ${conversation_id}`);
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    });

    // Typing indicator
    socket.on('typing:start', (data: TypingData) => {
      socket.to(`conversation:${data.conversation_id}`).emit('typing:started', {
        user_id: data.user_id,
        user_type: data.user_type
      });
    });

    socket.on('typing:stop', (data: TypingData) => {
      socket.to(`conversation:${data.conversation_id}`).emit('typing:stopped', {
        user_id: data.user_id,
        user_type: data.user_type
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      // Remove user from connected users
      for (const [userId, socketId] of connectedUsers.entries()) {
        if (socketId === socket.id) {
          connectedUsers.delete(userId);
          console.log(`User ${userId} disconnected`);
          break;
        }
      }
      console.log('❌ Client disconnected:', socket.id);
    });
  });

  return io;
};