import { Router, Request, Response } from 'express';
import Invoice from '../models/Invoice';
import Customer from '../models/Customer';
import emailService from '../services/emailService';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const { customer_id, status } = req.query;
    const filter: any = {};
    if (customer_id) filter.customer_id = customer_id;
    if (status) filter.status = status;

    const invoices = await Invoice.find(filter)
      .populate('customer_id', 'first_name last_name')
      .sort({ createdAt: -1 });
    res.json(invoices);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('customer_id vehicle_id repair_order_id');
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json(invoice);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const invoice = new Invoice(req.body);
    await invoice.save();
    
    // E-Mail-Benachrichtigung an Kunden senden
    try {
      const customer = await Customer.findById(invoice.customer_id);
      if (customer && customer.email) {
        await emailService.sendInvoiceNotification(
          customer.email,
          `${customer.first_name} ${customer.last_name}`,
          invoice.invoice_number,
          invoice.total,
          invoice.due_date
        );
        console.log(`✅ Invoice notification sent to ${customer.email}`);
      }
    } catch (emailError) {
      console.error('Error sending invoice notification email:', emailError);
      // Fehler beim E-Mail-Versand soll Invoice-Erstellung nicht blockieren
    }
    
    res.status(201).json(invoice);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json(invoice);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get invoices by customer ID
router.get('/customer/:customerId', async (req: Request, res: Response) => {
  try {
    const invoices = await Invoice.find({ customer_id: req.params.customerId })
      .populate('customer_id', 'first_name last_name email phone')
      .populate('repair_order_id', 'order_number description')
      .sort({ createdAt: -1 });
    
    res.json(invoices);
  } catch (error: any) {
    console.error('Error fetching customer invoices:', error);
    res.status(500).json({ error: error.message });
  }
});

// Add payment to invoice
router.post('/:id/payments', async (req: Request, res: Response) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const { amount, payment_method, payment_date, reference } = req.body;
    
    invoice.payments.push({
      amount,
      method: payment_method,
      date: payment_date || new Date(),
      reference
    });

    // Update paid amount and remaining amount
    invoice.paid_amount = invoice.payments.reduce((sum, p) => sum + p.amount, 0);
    invoice.remaining_amount = invoice.total - invoice.paid_amount;

    // Update status
    if (invoice.remaining_amount <= 0) {
      invoice.status = 'paid';
    } else if (invoice.paid_amount > 0) {
      invoice.status = 'partial';
    }

    await invoice.save();
    res.json(invoice);
  } catch (error: any) {
    console.error('Error adding payment:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update invoice status
router.patch('/:id/status', async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const invoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).populate('customer_id');
    
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    
    res.json(invoice);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete invoice
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const invoice = await Invoice.findByIdAndDelete(req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    res.json({ message: 'Invoice deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;