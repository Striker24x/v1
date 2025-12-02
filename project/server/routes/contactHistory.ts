import { Router, Request, Response } from 'express';
import ContactHistory from '../models/ContactHistory';
import mongoose from 'mongoose';

const router = Router();

// Get all contact history records
router.get('/', async (req: Request, res: Response) => {
  try {
    const { customer_id, contact_type, status, staff_id } = req.query;
    
    const filter: any = {};
    if (customer_id) filter.customer_id = customer_id;
    if (contact_type) filter.contact_type = contact_type;
    if (status) filter.status = status;
    if (staff_id) filter.staff_id = staff_id;

    const history = await ContactHistory.find(filter)
      .populate('customer_id', 'first_name last_name email phone')
      .sort({ createdAt: -1 });

    res.json(history);
  } catch (error: any) {
    console.error('Error fetching contact history:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get contact history for a specific customer
router.get('/customer/:customerId', async (req: Request, res: Response) => {
  try {
    const { customerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ error: 'Invalid customer ID' });
    }

    const history = await ContactHistory.find({ customer_id: customerId })
      .populate('customer_id', 'first_name last_name email phone')
      .sort({ createdAt: -1 });

    res.json(history);
  } catch (error: any) {
    console.error('Error fetching customer contact history:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get contact history by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid contact history ID' });
    }

    const history = await ContactHistory.findById(id)
      .populate('customer_id', 'first_name last_name email phone');

    if (!history) {
      return res.status(404).json({ error: 'Contact history not found' });
    }

    res.json(history);
  } catch (error: any) {
    console.error('Error fetching contact history:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create new contact history record
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      customer_id,
      staff_id,
      contact_type,
      direction,
      status,
      subject,
      notes,
      duration,
      contact_details,
      conversation_id,
      scheduled_for
    } = req.body;

    if (!customer_id || !contact_type || !direction) {
      return res.status(400).json({ 
        error: 'customer_id, contact_type, and direction are required' 
      });
    }

    if (!mongoose.Types.ObjectId.isValid(customer_id)) {
      return res.status(400).json({ error: 'Invalid customer ID' });
    }

    const history = new ContactHistory({
      customer_id,
      staff_id,
      contact_type,
      direction,
      status: status || 'completed',
      subject,
      notes,
      duration,
      contact_details,
      conversation_id,
      scheduled_for,
      completed_at: status === 'completed' ? new Date() : undefined
    });

    await history.save();
    await history.populate('customer_id', 'first_name last_name email phone');

    res.status(201).json(history);
  } catch (error: any) {
    console.error('Error creating contact history:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update contact history
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid contact history ID' });
    }

    // If status is being updated to completed, set completed_at
    if (updates.status === 'completed' && !updates.completed_at) {
      updates.completed_at = new Date();
    }

    const history = await ContactHistory.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).populate('customer_id', 'first_name last_name email phone');

    if (!history) {
      return res.status(404).json({ error: 'Contact history not found' });
    }

    res.json(history);
  } catch (error: any) {
    console.error('Error updating contact history:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete contact history
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid contact history ID' });
    }

    const history = await ContactHistory.findByIdAndDelete(id);

    if (!history) {
      return res.status(404).json({ error: 'Contact history not found' });
    }

    res.json({ message: 'Contact history deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting contact history:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get statistics for contact history
router.get('/stats/summary', async (req: Request, res: Response) => {
  try {
    const { customer_id, start_date, end_date } = req.query;

    const filter: any = {};
    if (customer_id) filter.customer_id = customer_id;
    if (start_date || end_date) {
      filter.createdAt = {};
      if (start_date) filter.createdAt.$gte = new Date(start_date as string);
      if (end_date) filter.createdAt.$lte = new Date(end_date as string);
    }

    const stats = await ContactHistory.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$contact_type',
          count: { $sum: 1 },
          avgDuration: { $avg: '$duration' }
        }
      }
    ]);

    res.json(stats);
  } catch (error: any) {
    console.error('Error fetching contact history stats:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;