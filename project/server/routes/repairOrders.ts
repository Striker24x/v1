import { Router, Request, Response } from 'express';
import RepairOrder from '../models/RepairOrder';
import Quote from '../models/Quote';
import Customer from '../models/Customer';
import emailService from '../services/emailService';
import mongoose from 'mongoose';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const { customer_id, vehicle_id, status } = req.query;
    const filter: any = {};
    if (customer_id) filter.customer_id = customer_id;
    if (vehicle_id) filter.vehicle_id = vehicle_id;
    if (status) filter.status = status;

    const orders = await RepairOrder.find(filter)
      .populate('customer_id', 'first_name last_name')
      .populate('vehicle_id')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const order = await RepairOrder.findById(req.params.id)
      .populate('customer_id')
      .populate('vehicle_id');
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const order = new RepairOrder(req.body);
    await order.save();
    await order.populate('customer_id vehicle_id');
    res.status(201).json(order);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get orders by customer ID
router.get('/customer/:customerId', async (req: Request, res: Response) => {
  try {
    const orders = await RepairOrder.find({ customer_id: req.params.customerId })
      .populate('customer_id', 'first_name last_name email phone')
      .populate('vehicle_id', 'license_plate make model')
      .sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error: any) {
    console.error('Error fetching customer orders:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update order status
router.patch('/:id/status', async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const order = await RepairOrder.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).populate('customer_id vehicle_id');
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // E-Mail senden wenn Auftrag abgeschlossen
    if (status === 'completed') {
      try {
        const customer = await Customer.findById(order.customer_id);
        const vehicle = order.vehicle_id as any;
        if (customer && customer.email && vehicle) {
          await emailService.sendOrderCompletedNotification(
            customer.email,
            `${customer.first_name} ${customer.last_name}`,
            order.order_number,
            `${vehicle.make} ${vehicle.model} (${vehicle.license_plate})`
          );
          console.log(`✅ Order completed notification sent to ${customer.email}`);
        }
      } catch (emailError) {
        console.error('Error sending order completed email:', emailError);
      }
    }
    
    res.json(order);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const order = await RepairOrder.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('customer_id vehicle_id');
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const order = await RepairOrder.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json({ message: 'Order deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 🚀 NEU: Direkte Auftrags-Erstellung
router.post('/create-direct', async (req: Request, res: Response) => {
  try {
    const {
      customer_id,
      vehicle_id,
      title,
      description,
      priority,
      labor_hours,
      parts_used,
      notes
    } = req.body;

    console.log('🏗️ Creating direct repair order...');
    console.log('📋 Data:', req.body);

    // Validierung
    if (!customer_id || !vehicle_id || !title) {
      return res.status(400).json({
        error: 'customer_id, vehicle_id und title sind erforderlich'
      });
    }

    // Calculate totals
    const total_labor_cost = (labor_hours || []).reduce((sum: number, labor: any) => sum + labor.total, 0);
    const total_parts_cost = (parts_used || []).reduce((sum: number, part: any) => sum + part.total, 0);
    const subtotal = total_labor_cost + total_parts_cost;
    const tax_total = subtotal * 0.19; // 19% MwSt
    const total = subtotal + tax_total;

    // Create repair order
    const repairOrderData = {
      customer_id,
      vehicle_id,
      title,
      description,
      priority: priority || 'normal',
      status: 'pending',
      labor_hours: labor_hours || [],
      parts_used: parts_used || [],
      notes,
      total_labor_cost,
      total_parts_cost,
      subtotal,
      tax_total,
      total,
      customer_approved: false // Needs approval for direct orders
    };

    const repairOrder = new RepairOrder(repairOrderData);
    const savedOrder = await repairOrder.save();

    console.log('✅ Direct repair order created:', savedOrder.order_number);

    const populatedOrder = await RepairOrder.findById(savedOrder._id)
      .populate('customer_id', 'first_name last_name email')
      .populate('vehicle_id', 'license_plate make vehicleModel');

    res.status(201).json({
      message: 'Direkter Auftrag erfolgreich erstellt',
      repair_order: populatedOrder
    });

  } catch (error: any) {
    console.error('❌ Error creating direct repair order:', error);
    res.status(500).json({ error: error.message });
  }
});

// 🔗 NEU: Auftrag aus Angebot erstellen
router.post('/create-from-quote/:quoteId', async (req: Request, res: Response) => {
  try {
    const quoteId = req.params.quoteId;
    
    // Quote finden
    let quote;
    if (mongoose.Types.ObjectId.isValid(quoteId)) {
      quote = await Quote.findById(quoteId);
    } else {
      quote = await Quote.findOne({ quote_number: quoteId });
    }
    
    if (!quote) {
      return res.status(404).json({ error: 'Angebot nicht gefunden' });
    }

    // Prüfen ob bereits ein Auftrag existiert
    if (quote.order_id) {
      const existingOrder = await RepairOrder.findById(quote.order_id);
      return res.status(400).json({
        error: 'Für dieses Angebot existiert bereits ein Auftrag',
        order_number: existingOrder?.order_number
      });
    }

    console.log('🔗 Creating repair order from quote:', quote.quote_number);

    // Quote Items in Repair Order Format konvertieren
    const laborItems = quote.items.filter(item => item.type === 'labor');
    const partItems = quote.items.filter(item => item.type === 'part');
    
    const repairOrderData = {
      customer_id: quote.customer_id,
      vehicle_id: quote.vehicle_id,
      quote_id: quote._id,
      title: `Auftrag aus Angebot ${quote.quote_number}`,
      description: quote.description || `Auftrag basierend auf Angebot ${quote.quote_number}`,
      status: 'pending',
      priority: 'normal',
      
      labor_hours: laborItems.map(item => ({
        employee_name: 'Noch nicht zugewiesen',
        hours: item.quantity,
        hourly_rate: item.unit_price,
        total: item.total,
        date: new Date(),
        description: item.description
      })),
      
      parts_used: partItems.map(item => ({
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total: item.total
      })),
      
      subtotal: quote.subtotal,
      tax_total: quote.tax_total,
      total: quote.total,
      total_labor_cost: laborItems.reduce((sum, item) => sum + item.total, 0),
      total_parts_cost: partItems.reduce((sum, item) => sum + item.total, 0),
      
      customer_approved: quote.status === 'signed', // Auto-approved if signed
      approval_date: quote.status === 'signed' ? new Date() : undefined
    };

    // Auftrag erstellen
    const repairOrder = new RepairOrder(repairOrderData);
    const savedOrder = await repairOrder.save();

    // Quote aktualisieren
    quote.order_id = savedOrder._id as mongoose.Types.ObjectId;
    await quote.save();

    console.log('✅ Repair order created from quote:', savedOrder.order_number);

    const populatedOrder = await RepairOrder.findById(savedOrder._id)
      .populate('customer_id', 'first_name last_name email')
      .populate('vehicle_id', 'license_plate make vehicleModel');

    res.status(201).json({
      message: 'Auftrag aus Angebot erfolgreich erstellt',
      repair_order: populatedOrder,
      quote_number: quote.quote_number
    });

  } catch (error: any) {
    console.error('❌ Error creating repair order from quote:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;