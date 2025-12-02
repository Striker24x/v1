import { Router, Request, Response } from 'express';
import Note from '../models/Note';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const { customer_id, type, priority } = req.query;
    const filter: any = {};
    if (customer_id) filter.customer_id = customer_id;
    if (type) filter.type = type;
    if (priority) filter.priority = priority;

    const notes = await Note.find(filter)
      .populate('customer_id', 'first_name last_name')
      .populate('vehicle_id', 'license_plate make model')
      .sort({ pinned: -1, priority: -1, createdAt: -1 });
    res.json(notes);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const note = new Note(req.body);
    await note.save();
    res.status(201).json(note);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const note = await Note.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!note) return res.status(404).json({ error: 'Note not found' });
    res.json(note);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const note = await Note.findByIdAndDelete(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });
    res.json({ message: 'Note deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get notes by customer ID
router.get('/customer/:customerId', async (req: Request, res: Response) => {
  try {
    const notes = await Note.find({ customer_id: req.params.customerId })
      .populate('customer_id', 'first_name last_name')
      .populate('vehicle_id', 'license_plate make model')
      .sort({ pinned: -1, priority: -1, createdAt: -1 });
    
    res.json(notes);
  } catch (error: any) {
    console.error('Error fetching customer notes:', error);
    res.status(500).json({ error: error.message });
  }
});

// Toggle pin status
router.patch('/:id/pin', async (req: Request, res: Response) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    note.pinned = !note.pinned;
    await note.save();
    
    res.json(note);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;