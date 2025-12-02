import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import Message from '../models/Message';
import Chat from '../models/Chat';
import Customer from '../models/Customer';
import Workshop from '../models/Workshop';

const router = Router();

// Helper function to check if user has access to chat
const hasChatAccess = async (chatId: string, userId: string, userType: 'customer' | 'workshop') => {
  const chat = await Chat.findById(chatId);
  if (!chat) return false;

  if (userType === 'customer') {
    const customer = await Customer.findOne({ account_id: userId });
    return customer && (customer as any)._id.toString() === chat.customerId.toString();
  } else {
    const workshop = await Workshop.findById(chat.workshopId);
    return workshop && workshop.admins.includes(userId as any);
  }
};

// GET messages for a chat
router.get('/chat/:chatId', async (req: Request, res: Response) => {
  try {
    const { chatId } = req.params;
    const { page = 1, limit = 50, before } = req.query;

    const filter: any = { chatId };
    if (before) {
      filter.createdAt = { $lt: new Date(before as string) };
    }

    const messages = await Message.find(filter)
      .populate('senderId', 'first_name last_name email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit as string) * parseInt(page as string))
      .skip((parseInt(page as string) - 1) * parseInt(limit as string));

    const total = await Message.countDocuments(filter);

    res.json({
      messages,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error: any) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST create new message
router.post('/', async (req: Request, res: Response) => {
  try {
    const { chatId, senderType, senderId, type, content, payload, attachments } = req.body;

    // Validate required fields
    if (!chatId || !senderType || !content) {
      return res.status(400).json({ 
        error: 'chatId, senderType, and content are required' 
      });
    }

    // Check if senderType is valid
    if (!['CUSTOMER', 'WORKSHOP', 'SYSTEM'].includes(senderType)) {
      return res.status(400).json({ 
        error: 'senderType must be CUSTOMER, WORKSHOP, or SYSTEM' 
      });
    }

    // Check if chat exists and user has access
    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    // Check if chat is writable (not archived)
    if (chat.status === 'ARCHIVED') {
      return res.status(400).json({ error: 'Cannot send messages to archived chat' });
    }

    // For customer/workshop messages, check access
    if (senderType !== 'SYSTEM' && senderId) {
      const hasAccess = await hasChatAccess(chatId, senderId, senderType.toLowerCase() as 'customer' | 'workshop');
      if (!hasAccess) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    const message = new Message({
      chatId,
      senderType,
      senderId: senderId || undefined,
      type: type || 'text',
      content,
      payload,
      attachments
    });

    await message.save();
    await message.populate('senderId', 'first_name last_name email');

    // Update chat's updatedAt
    chat.updatedAt = new Date();
    await chat.save();

    res.status(201).json(message);
  } catch (error: any) {
    console.error('Error creating message:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT update message (edit)
router.put('/:messageId', async (req: Request, res: Response) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'content is required' });
    }

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Only allow editing text messages by the original sender
    if (message.type !== 'text') {
      return res.status(400).json({ error: 'Only text messages can be edited' });
    }

    // Check if message is not too old (e.g., 5 minutes)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    if (message.createdAt < fiveMinutesAgo) {
      return res.status(400).json({ error: 'Message is too old to edit' });
    }

    message.content = content;
    await message.save();
    await message.populate('senderId', 'first_name last_name email');

    res.json(message);
  } catch (error: any) {
    console.error('Error updating message:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE message
router.delete('/:messageId', async (req: Request, res: Response) => {
  try {
    const { messageId } = req.params;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Only allow deleting by the original sender or system
    // In a real app, you'd check the authenticated user here

    await Message.findByIdAndDelete(messageId);

    res.json({ message: 'Message deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting message:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST mark messages as read
router.post('/chat/:chatId/read', async (req: Request, res: Response) => {
  try {
    const { chatId } = req.params;
    const { userId, userType } = req.body;

    if (!userId || !userType) {
      return res.status(400).json({ error: 'userId and userType are required' });
    }

    // Check access
    const hasAccess = await hasChatAccess(chatId, userId, userType);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Mark messages as read
    const result = await Message.updateMany(
      { 
        chatId, 
        isRead: false,
        senderType: { $ne: userType } // Don't mark own messages as read
      },
      { 
        isRead: true, 
        readAt: new Date() 
      }
    );

    res.json({ 
      message: 'Messages marked as read',
      modifiedCount: result.modifiedCount 
    });
  } catch (error: any) {
    console.error('Error marking messages as read:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET unread message count for a chat
router.get('/chat/:chatId/unread-count', async (req: Request, res: Response) => {
  try {
    const { chatId } = req.params;
    const { userId, userType } = req.query;

    if (!userId || !userType) {
      return res.status(400).json({ error: 'userId and userType are required' });
    }

    // Check access
    const hasAccess = await hasChatAccess(chatId, userId as string, userType as 'customer' | 'workshop');
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const unreadCount = await Message.countDocuments({
      chatId,
      isRead: false,
      senderType: { $ne: userType }
    });

    res.json({ unreadCount });
  } catch (error: any) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET unread message count for all chats of a user
router.get('/unread-count/:userType/:userId', async (req: Request, res: Response) => {
  try {
    const { userType, userId } = req.params;

    let customerId;
    if (userType === 'customer') {
      const customer = await Customer.findOne({ account_id: userId });
      if (!customer) {
        return res.status(404).json({ error: 'Customer not found' });
      }
      customerId = (customer as any)._id;
    } else if (userType === 'workshop') {
      // For workshops, we need to get all chats for this workshop
      const workshop = await Workshop.findById(userId);
      if (!workshop) {
        return res.status(404).json({ error: 'Workshop not found' });
      }
    } else {
      return res.status(400).json({ error: 'Invalid userType' });
    }

    let filter: any = {
      isRead: false,
      senderType: { $ne: userType }
    };

    if (userType === 'customer') {
      filter.chatId = { $in: await Chat.find({ customerId }).distinct('_id') };
    } else {
      filter.chatId = { $in: await Chat.find({ workshopId: userId }).distinct('_id') };
    }

    const unreadCount = await Message.countDocuments(filter);

    res.json({ unreadCount });
  } catch (error: any) {
    console.error('Error fetching total unread count:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST create system message
router.post('/system', async (req: Request, res: Response) => {
  try {
    const { chatId, content, payload } = req.body;

    if (!chatId || !content) {
      return res.status(400).json({ error: 'chatId and content are required' });
    }

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    const message = new Message({
      chatId,
      senderType: 'SYSTEM',
      type: 'system',
      content,
      payload
    });

    await message.save();

    // Update chat's updatedAt
    chat.updatedAt = new Date();
    await chat.save();

    res.status(201).json(message);
  } catch (error: any) {
    console.error('Error creating system message:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET message by ID
router.get('/:messageId', async (req: Request, res: Response) => {
  try {
    const { messageId } = req.params;

    const message = await Message.findById(messageId)
      .populate('senderId', 'first_name last_name email');

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    res.json(message);
  } catch (error: any) {
    console.error('Error fetching message:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;