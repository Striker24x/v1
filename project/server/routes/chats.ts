import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import Chat from '../models/Chat';
import Message from '../models/Message';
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

// GET all chats for a customer
router.get('/customer/:customerId', async (req: Request, res: Response) => {
  try {
    const { customerId } = req.params;
    const { status, type } = req.query;

    const filter: any = { customerId };
    if (status) filter.status = status;
    if (type === 'general') filter.isGeneralChat = true;
    if (type === 'cases') filter.isGeneralChat = false;

    const chats = await Chat.find(filter)
      .populate('customerId', 'first_name last_name customer_number')
      .populate('workshopId', 'name')
      .sort({ updatedAt: -1 });

    res.json(chats);
  } catch (error: any) {
    console.error('Error fetching customer chats:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET all chats for a workshop
router.get('/workshop/:workshopId', async (req: Request, res: Response) => {
  try {
    const { workshopId } = req.params;
    const { status, type } = req.query;

    const filter: any = { workshopId };
    if (status) filter.status = status;
    if (type === 'general') filter.isGeneralChat = true;
    if (type === 'cases') filter.isGeneralChat = false;

    const chats = await Chat.find(filter)
      .populate('customerId', 'first_name last_name customer_number')
      .populate('workshopId', 'name')
      .sort({ updatedAt: -1 });

    res.json(chats);
  } catch (error: any) {
    console.error('Error fetching workshop chats:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET single chat by ID
router.get('/:chatId', async (req: Request, res: Response) => {
  try {
    const { chatId } = req.params;
    
    const chat = await Chat.findById(chatId)
      .populate('customerId', 'first_name last_name customer_number phone email')
      .populate('workshopId', 'name contact')
      .populate('previousChatId', 'title status createdAt')
      .populate('nextChatId', 'title status createdAt');

    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    res.json(chat);
  } catch (error: any) {
    console.error('Error fetching chat:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST create new chat
router.post('/', async (req: Request, res: Response) => {
  try {
    const { customerId, workshopId, title, isGeneralChat, meta } = req.body;

    // Validate required fields
    if (!customerId || !workshopId || !title) {
      return res.status(400).json({ 
        error: 'customerId, workshopId, and title are required' 
      });
    }

    // Check if general chat already exists for this customer
    if (isGeneralChat) {
      const existingGeneralChat = await Chat.findOne({
        customerId,
        isGeneralChat: true
      });

      if (existingGeneralChat) {
        return res.status(400).json({ 
          error: 'General chat already exists for this customer' 
        });
      }
    }

    const chat = new Chat({
      customerId,
      workshopId,
      title,
      isGeneralChat: isGeneralChat || false,
      meta: meta || {}
    });

    await chat.save();
    await chat.populate('customerId', 'first_name last_name customer_number');
    await chat.populate('workshopId', 'name');

    // Create welcome message for new chats
    const welcomeMessage = new Message({
      chatId: chat._id,
      senderType: 'SYSTEM',
      type: 'system',
      content: isGeneralChat 
        ? 'Willkommen im allgemeinen Chat! Hier können Sie jederzeit mit uns kommunizieren.'
        : `Neuer Fall erstellt: ${title}`,
      payload: {
        action: 'chat_created',
        chatType: isGeneralChat ? 'general' : 'case'
      }
    });

    await welcomeMessage.save();

    res.status(201).json(chat);
  } catch (error: any) {
    console.error('Error creating chat:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT update chat
router.put('/:chatId', async (req: Request, res: Response) => {
  try {
    const { chatId } = req.params;
    const { title, meta } = req.body;

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    if (title) chat.title = title;
    if (meta) chat.meta = { ...chat.meta, ...meta };

    await chat.save();
    await chat.populate('customerId', 'first_name last_name customer_number');
    await chat.populate('workshopId', 'name');

    res.json(chat);
  } catch (error: any) {
    console.error('Error updating chat:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST close chat
router.post('/:chatId/close', async (req: Request, res: Response) => {
  try {
    const { chatId } = req.params;
    const { closedBy } = req.body; // 'CUSTOMER' or 'WORKSHOP'

    if (!closedBy || !['CUSTOMER', 'WORKSHOP'].includes(closedBy)) {
      return res.status(400).json({ 
        error: 'closedBy must be either CUSTOMER or WORKSHOP' 
      });
    }

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    if (chat.status !== 'OPEN') {
      return res.status(400).json({ error: 'Chat is not open' });
    }

    // Update chat status directly
    chat.status = 'CLOSED';
    chat.closedAt = new Date();
    chat.reopenUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    chat.closedBy = closedBy as any;
    await chat.save();

    // Create system message
    const systemMessage = new Message({
      chatId: chat._id,
      senderType: 'SYSTEM',
      type: 'system',
      content: `Fall wurde von ${closedBy === 'CUSTOMER' ? 'Kunde' : 'Werkstatt'} geschlossen`,
      payload: {
        action: 'chat_closed',
        closedBy,
        closedAt: chat.closedAt,
        reopenUntil: chat.reopenUntil
      }
    });

    await systemMessage.save();
    await chat.populate('customerId', 'first_name last_name customer_number');
    await chat.populate('workshopId', 'name');

    res.json(chat);
  } catch (error: any) {
    console.error('Error closing chat:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST reopen chat
router.post('/:chatId/reopen', async (req: Request, res: Response) => {
  try {
    const { chatId } = req.params;

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    if (chat.status !== 'CLOSED') {
      return res.status(400).json({ error: 'Chat is not closed' });
    }

    if (chat.reopenUntil && new Date() > chat.reopenUntil) {
      return res.status(400).json({
        error: 'Chat cannot be reopened - time limit exceeded'
      });
    }

    // Update chat status directly
    chat.status = 'OPEN';
    chat.closedAt = undefined;
    chat.reopenUntil = undefined;
    chat.closedBy = undefined;
    await chat.save();

    // Create system message
    const systemMessage = new Message({
      chatId: chat._id,
      senderType: 'SYSTEM',
      type: 'system',
      content: 'Fall wurde wieder geöffnet',
      payload: {
        action: 'chat_reopened',
        reopenedAt: new Date()
      }
    });

    await systemMessage.save();
    await chat.populate('customerId', 'first_name last_name customer_number');
    await chat.populate('workshopId', 'name');

    res.json(chat);
  } catch (error: any) {
    console.error('Error reopening chat:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST archive chat
router.post('/:chatId/archive', async (req: Request, res: Response) => {
  try {
    const { chatId } = req.params;

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    // Update chat status directly
    chat.status = 'ARCHIVED';
    await chat.save();

    // Create system message
    const systemMessage = new Message({
      chatId: chat._id,
      senderType: 'SYSTEM',
      type: 'system',
      content: 'Fall wurde archiviert',
      payload: {
        action: 'chat_archived',
        archivedAt: new Date()
      }
    });

    await systemMessage.save();
    await chat.populate('customerId', 'first_name last_name customer_number');
    await chat.populate('workshopId', 'name');

    res.json(chat);
  } catch (error: any) {
    console.error('Error archiving chat:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST link to previous chat
router.post('/:chatId/link-previous', async (req: Request, res: Response) => {
  try {
    const { chatId } = req.params;
    const { previousChatId } = req.body;

    if (!previousChatId) {
      return res.status(400).json({ error: 'previousChatId is required' });
    }

    const chat = await Chat.findById(chatId);
    const previousChat = await Chat.findById(previousChatId);

    if (!chat || !previousChat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    // Security check: both chats must belong to same customer
    if (chat.customerId.toString() !== previousChat.customerId.toString()) {
      return res.status(403).json({ 
        error: 'Cannot link chats from different customers' 
      });
    }

    // Update chat directly
    chat.previousChatId = previousChatId as any;
    await chat.save();

    // Update previous chat's nextChatId
    previousChat.nextChatId = chat._id as any;
    await previousChat.save();

    // Create system messages in both chats
    const newChatMessage = new Message({
      chatId: chat._id,
      senderType: 'SYSTEM',
      type: 'system',
      content: `Verknüpft mit vorherigem Fall: ${previousChat.title}`,
      payload: {
        action: 'chat_linked',
        linkedChatId: previousChatId,
        linkType: 'previous'
      }
    });

    const previousChatMessage = new Message({
      chatId: previousChat._id,
      senderType: 'SYSTEM',
      type: 'system',
      content: `Neuer Fall verknüpft: ${chat.title}`,
      payload: {
        action: 'chat_linked',
        linkedChatId: chatId,
        linkType: 'next'
      }
    });

    await newChatMessage.save();
    await previousChatMessage.save();

    await chat.populate('customerId', 'first_name last_name customer_number');
    await chat.populate('workshopId', 'name');
    await chat.populate('previousChatId', 'title status createdAt');

    res.json(chat);
  } catch (error: any) {
    console.error('Error linking chats:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET archived chats for linking
router.get('/customer/:customerId/archived-for-linking', async (req: Request, res: Response) => {
  try {
    const { customerId } = req.params;

    const archivedChats = await Chat.find({
      customerId,
      status: 'ARCHIVED',
      isGeneralChat: false
    })
    .select('title status createdAt meta.vehicleData meta.category')
    .sort({ createdAt: -1 });

    res.json(archivedChats);
  } catch (error: any) {
    console.error('Error fetching archived chats:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE chat (admin only)
router.delete('/:chatId', async (req: Request, res: Response) => {
  try {
    const { chatId } = req.params;

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    // Delete all messages in this chat
    await Message.deleteMany({ chatId });

    // Delete the chat
    await Chat.findByIdAndDelete(chatId);

    res.json({ message: 'Chat deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting chat:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;