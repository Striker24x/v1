import { Router, Request, Response } from 'express';
import Appointment from '../models/Appointment';
import Customer from '../models/Customer';
import emailService from '../services/emailService';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const { customer_id, status, from, to } = req.query;
    const filter: any = {};
    if (customer_id) filter.customer_id = customer_id;
    if (status) filter.status = status;
    if (from || to) {
      filter.start_time = {};
      if (from) filter.start_time.$gte = new Date(from as string);
      if (to) filter.start_time.$lte = new Date(to as string);
    }

    const appointments = await Appointment.find(filter)
      .populate('customer_id', 'first_name last_name phone')
      .populate('vehicle_id', 'license_plate make vehicleModel')
      .sort({ start_time: 1 });
    res.json(appointments);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const appointment = new Appointment(req.body);
    await appointment.save();
    await appointment.populate('customer_id vehicle_id');

    // E-Mail-Bestätigung senden
    try {
      const customer = await Customer.findById(appointment.customer_id);
      const vehicle = appointment.vehicle_id as any;
      if (customer && customer.email && vehicle) {
        await emailService.sendAppointmentConfirmation(
          customer.email,
          `${customer.first_name} ${customer.last_name}`,
          appointment.start_time,
          appointment.type,
          `${vehicle.make} ${vehicle.model} (${vehicle.license_plate})`
        );
        console.log(`✅ Appointment confirmation sent to ${customer.email}`);
      }
    } catch (emailError) {
      console.error('Error sending appointment confirmation:', emailError);
    }
    
    res.status(201).json(appointment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });
    res.json(appointment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get appointments by customer ID
router.get('/customer/:customerId', async (req: Request, res: Response) => {
  try {
    const appointments = await Appointment.find({ customer_id: req.params.customerId })
      .populate('customer_id', 'first_name last_name email phone')
      .populate('vehicle_id', 'license_plate make model')
      .sort({ start_time: -1 });
    
    res.json(appointments);
  } catch (error: any) {
    console.error('Error fetching customer appointments:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update appointment status
router.patch('/:id/status', async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).populate('customer_id vehicle_id');
    
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    
    res.json(appointment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete appointment
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    res.json({ message: 'Appointment deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;