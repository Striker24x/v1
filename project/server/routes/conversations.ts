import { Router, Request, Response } from 'express';
import Conversation from '../models/Conversation';
import Message from '../models/Message';
import mongoose from 'mongoose';

const router = Router();

// Get all conversations
router.get('/', async (req: Request, res: Response) => {
  try {
    const { status, customer_id, channel } = req.query;
    
    const filter: any = {};
    if (status) filter.status = status;
    if (customer_id) filter.customer_id = customer_id;
    if (channel) filter.channel = channel;

    const conversations = await Conversation.find(filter)
      .populate('customer_id', 'first_name last_name email phone')
      .sort({ updatedAt: -1 });

    res.json(conversations);
  } catch (error: any) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get conversation by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid conversation ID' });
    }

    const conversation = await Conversation.findById(id)
      .populate('customer_id', 'first_name last_name email phone');

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    res.json(conversation);
  } catch (error: any) {
    console.error('Error fetching conversation:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get conversations by customer ID
router.get('/customer/:customerId', async (req: Request, res: Response) => {
  try {
    const { customerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ error: 'Invalid customer ID' });
    }

    const conversations = await Conversation.find({ customer_id: customerId })
      .populate('customer_id', 'first_name last_name email phone')
      .sort({ updatedAt: -1 });

    res.json(conversations);
  } catch (error: any) {
    console.error('Error fetching customer conversations:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create or get existing conversation
router.post('/', async (req: Request, res: Response) => {
  try {
    const { customer_id, channel, metadata } = req.body;

    if (!customer_id) {
      return res.status(400).json({ error: 'customer_id is required' });
    }

    if (!mongoose.Types.ObjectId.isValid(customer_id)) {
      return res.status(400).json({ error: 'Invalid customer ID' });
    }

    // Check if conversation already exists for this customer and channel
    let conversation = await Conversation.findOne({
      customer_id,
      channel: channel || 'in_app',
      status: 'active'
    }).populate('customer_id', 'first_name last_name email phone');

    if (conversation) {
      return res.json(conversation);
    }

    // Create new conversation
    conversation = new Conversation({
      customer_id,
      channel: channel || 'in_app',
      status: 'active',
      metadata: metadata || {}
    });

    await conversation.save();
    await conversation.populate('customer_id', 'first_name last_name email phone');

    res.status(201).json(conversation);
  } catch (error: any) {
    console.error('Error creating conversation:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update conversation
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid conversation ID' });
    }

    const conversation = await Conversation.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).populate('customer_id', 'first_name last_name email phone');

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    res.json(conversation);
  } catch (error: any) {
    console.error('Error updating conversation:', error);
    res.status(500).json({ error: error.message });
  }
});

// Archive conversation
router.patch('/:id/archive', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid conversation ID' });
    }

    const conversation = await Conversation.findByIdAndUpdate(
      id,
      { status: 'archived' },
      { new: true }
    ).populate('customer_id', 'first_name last_name email phone');

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    res.json(conversation);
  } catch (error: any) {
    console.error('Error archiving conversation:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete conversation
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid conversation ID' });
    }

    // Delete all messages in the conversation
    await Message.deleteMany({ conversation_id: id });

    // Delete the conversation
    const conversation = await Conversation.findByIdAndDelete(id);

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    res.json({ message: 'Conversation and messages deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting conversation:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;