import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import AccessGrant from '../models/AccessGrant';
import CustomerAccount from '../models/CustomerAccount';
import Workshop from '../models/Workshop';
import Customer from '../models/Customer';
import emailService from '../services/emailService';

const router = Router();

// Request access to customer data (Werkstatt sendet Anfrage)
router.post('/request', async (req: Request, res: Response) => {
  try {
    const { customer_email, workshop_id, requested_by, request_message, permissions } = req.body;

    // Validierung
    if (!customer_email || !workshop_id) {
      return res.status(400).json({ 
        error: 'customer_email und workshop_id sind erforderlich'
      });
    }

    // Prüfe ob workshop_id eine gültige ObjectId ist
    if (!mongoose.Types.ObjectId.isValid(workshop_id)) {
      return res.status(400).json({ 
        error: 'Ungültige workshop_id Format'
      });
    }

    // Prüfe ob Customer Account existiert
    const customerAccount = await CustomerAccount.findOne({ email: customer_email });
    if (!customerAccount) {
      return res.status(404).json({ 
        error: 'Kein Account für diese E-Mail gefunden',
        suggestion: 'Kunde muss erst einen Account erstellen'
      });
    }

    if (!customerAccount.is_verified) {
      return res.status(400).json({ 
        error: 'Account noch nicht verifiziert',
        suggestion: 'Kunde muss E-Mail erst verifizieren'
      });
    }

    // Prüfe ob schon eine Anfrage/Freigabe existiert
    const existingGrant = await AccessGrant.findOne({
      customer_account_id: customerAccount._id,
      workshop_id: workshop_id
    });

    if (existingGrant && existingGrant.status === 'approved') {
      return res.status(400).json({ error: 'Freigabe bereits genehmigt' });
    }

    if (existingGrant && existingGrant.status === 'pending') {
      return res.status(400).json({ error: 'Freigabe-Anfrage bereits ausstehend' });
    }

    if (existingGrant && (existingGrant.status === 'revoked' || existingGrant.status === 'rejected')) {
      // Bei revoked/rejected: Hole zunächst validRequestedBy
      let validRequestedBy = requested_by;
      if (!requested_by || !mongoose.Types.ObjectId.isValid(requested_by)) {
        const workshop = await Workshop.findById(workshop_id);
        if (workshop && workshop.admins && workshop.admins.length > 0) {
          validRequestedBy = workshop.admins[0];
        } else {
          validRequestedBy = new mongoose.Types.ObjectId();
        }
      }
      
      // Aktualisiere den bestehenden Grant zurück auf pending
      existingGrant.status = 'pending';
      existingGrant.request_message = request_message;
      existingGrant.requested_at = new Date(); // Aktualisiere requested_at auf aktuelles Datum
      existingGrant.permissions = permissions || existingGrant.permissions;
      existingGrant.requested_by = validRequestedBy;
      existingGrant.approved_at = undefined;
      existingGrant.rejected_at = undefined;
      existingGrant.rejected_reason = undefined;
      existingGrant.revoked_at = undefined;
      existingGrant.revoked_reason = undefined;
      
      await existingGrant.save();
      await existingGrant.populate('workshop_id customer_account_id');
      
      console.log('✅ Updated existing revoked/rejected grant back to pending');
      
      // E-Mail an Kunde senden für neue Anfrage
      const workshop = await Workshop.findById(workshop_id);
      const customer = await Customer.findOne({ account_id: customerAccount._id });
      
      if (workshop && customer) {
        const permissionsList = [];
        if (permissions?.view_quotes) permissionsList.push('Angebote');
        if (permissions?.view_invoices) permissionsList.push('Rechnungen');
        if (permissions?.view_appointments) permissionsList.push('Termine');
        if (permissions?.view_repair_orders) permissionsList.push('Aufträge');
        if (permissions?.view_vehicles) permissionsList.push('Fahrzeuge');

        await emailService.sendAccessRequestEmail(
          customerAccount.email,
          `${customer.first_name} ${customer.last_name}`,
          workshop.name,
          `${workshop.address.street}, ${workshop.address.zip_code} ${workshop.address.city}`,
          request_message || '',
          permissionsList
        );
        
        console.log(`✅ Updated access request email sent to ${customerAccount.email}`);
      }
      
      return res.status(201).json(existingGrant);
    }

    // Wenn requested_by nicht vorhanden oder ungültig, verwende einen Standard-User
    // oder hole den ersten Admin der Werkstatt
    let validRequestedBy = requested_by;
    if (!requested_by || !mongoose.Types.ObjectId.isValid(requested_by)) {
      // Versuche einen Admin der Werkstatt zu finden
      const workshop = await Workshop.findById(workshop_id);
      if (workshop && workshop.admins && workshop.admins.length > 0) {
        validRequestedBy = workshop.admins[0];
      } else {
        // Fallback: Erstelle eine temporäre ObjectId (nur für Entwicklung)
        // In Production sollte immer ein gültiger User vorhanden sein
        validRequestedBy = new mongoose.Types.ObjectId();
      }
    }

    // Erstelle neue Freigabe-Anfrage
    const accessGrant = new AccessGrant({
      customer_account_id: customerAccount._id,
      workshop_id,
      requested_by: validRequestedBy,
      request_message,
      requested_at: new Date(), // Setze aktuelles Datum
      permissions: permissions || {
        view_quotes: true,
        view_invoices: true,
        view_appointments: true,
        view_repair_orders: true,
        view_vehicles: true,
        create_quotes: true,
        create_invoices: true,
        create_appointments: true
      },
      status: 'pending'
    });

    await accessGrant.save();
    await accessGrant.populate('workshop_id customer_account_id');

    // E-Mail an Kunde senden
    const workshop = await Workshop.findById(workshop_id);
    const customer = await Customer.findOne({ account_id: customerAccount._id });
    
    if (workshop && customer) {
      const permissionsList = [];
      if (permissions?.view_quotes) permissionsList.push('Angebote');
      if (permissions?.view_invoices) permissionsList.push('Rechnungen');
      if (permissions?.view_appointments) permissionsList.push('Termine');
      if (permissions?.view_repair_orders) permissionsList.push('Aufträge');
      if (permissions?.view_vehicles) permissionsList.push('Fahrzeuge');

      await emailService.sendAccessRequestEmail(
        customerAccount.email,
        `${customer.first_name} ${customer.last_name}`,
        workshop.name,
        `${workshop.address.street}, ${workshop.address.zip_code} ${workshop.address.city}`,
        request_message || '',
        permissionsList
      );
      
      console.log(`✅ Access request email sent to ${customerAccount.email}`);
    }

    res.status(201).json(accessGrant);
  } catch (error: any) {
    console.error('Error requesting access:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all access grants for a workshop
router.get('/workshop/:workshopId', async (req: Request, res: Response) => {
  try {
    const { status } = req.query;
    const filter: any = { workshop_id: req.params.workshopId };
    
    if (status) {
      filter.status = status;
    }

    const grants = await AccessGrant.find(filter)
      .populate('customer_account_id')
      .populate('workshop_id')
      .populate('requested_by', 'first_name last_name')
      .sort({ created_at: -1 });
    
    res.json(grants);
  } catch (error: any) {
    console.error('Error fetching workshop grants:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all access grants for a customer
router.get('/customer/:customerAccountId', async (req: Request, res: Response) => {
  try {
    console.log('🔍 Fetching access grants for customer account:', req.params.customerAccountId);
    
    const grants = await AccessGrant.find({
      customer_account_id: req.params.customerAccountId
    })
      .populate('workshop_id')
      .populate('requested_by', 'first_name last_name email')
      .sort({ created_at: -1 });
    
    console.log('✅ Found grants:', grants.length);
    res.json(grants);
  } catch (error: any) {
    console.error('❌ Error fetching customer grants:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ error: error.message });
  }
});

// Approve access grant (Kunde genehmigt)
router.patch('/:id/approve', async (req: Request, res: Response) => {
  try {
    const grant = await AccessGrant.findById(req.params.id);
    
    if (!grant) {
      return res.status(404).json({ error: 'Access grant not found' });
    }

    if (grant.status !== 'pending') {
      return res.status(400).json({ error: 'Grant is not pending' });
    }

    grant.status = 'approved';
    grant.approved_at = new Date();
    await grant.save();
    await grant.populate('workshop_id customer_account_id');

    // E-Mail an Werkstatt senden
    const workshop = grant.workshop_id as any;
    const customerAccount = grant.customer_account_id as any;
    const customer = await Customer.findOne({ account_id: customerAccount._id });
    
    if (workshop && customer) {
      await emailService.sendAccessGrantedEmail(
        workshop.contact.email,
        `${customer.first_name} ${customer.last_name}`,
        workshop.name
      );
      console.log(`✅ Access granted email sent to ${workshop.contact.email}`);
    }

    res.json(grant);
  } catch (error: any) {
    console.error('Error approving access grant:', error);
    res.status(500).json({ error: error.message });
  }
});

// Reject access grant (Kunde lehnt ab)
router.patch('/:id/reject', async (req: Request, res: Response) => {
  try {
    const { reason } = req.body;
    const grant = await AccessGrant.findById(req.params.id);
    
    if (!grant) {
      return res.status(404).json({ error: 'Access grant not found' });
    }

    if (grant.status !== 'pending') {
      return res.status(400).json({ error: 'Grant is not pending' });
    }

    grant.status = 'rejected';
    grant.rejected_at = new Date();
    grant.rejected_reason = reason;
    await grant.save();
    
    res.json(grant);
  } catch (error: any) {
    console.error('Error rejecting access grant:', error);
    res.status(500).json({ error: error.message });
  }
});

// Revoke access grant (Kunde widerruft)
router.patch('/:id/revoke', async (req: Request, res: Response) => {
  try {
    const { reason } = req.body;
    const grant = await AccessGrant.findById(req.params.id);
    
    if (!grant) {
      return res.status(404).json({ error: 'Access grant not found' });
    }

    if (grant.status !== 'approved') {
      return res.status(400).json({ error: 'Grant is not approved' });
    }

    grant.status = 'revoked';
    grant.revoked_at = new Date();
    grant.revoked_reason = reason;
    await grant.save();
    await grant.populate('workshop_id customer_account_id');

    // E-Mail an Werkstatt senden
    const workshop = grant.workshop_id as any;
    const customerAccount = grant.customer_account_id as any;
    const customer = await Customer.findOne({ account_id: customerAccount._id });
    
    if (workshop && customer) {
      await emailService.sendAccessRevokedEmail(
        workshop.contact.email,
        `${customer.first_name} ${customer.last_name}`,
        workshop.name
      );
      console.log(`✅ Access revoked email sent to ${workshop.contact.email}`);
    }

    res.json(grant);
  } catch (error: any) {
    console.error('Error revoking access grant:', error);
    res.status(500).json({ error: error.message });
  }
});

// Cancel access grant request (Werkstatt zieht zurück)
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const grant = await AccessGrant.findById(req.params.id);
    
    if (!grant) {
      return res.status(404).json({ error: 'Access grant not found' });
    }

    if (grant.status !== 'pending') {
      return res.status(400).json({ error: 'Can only cancel pending requests' });
    }

    await AccessGrant.findByIdAndDelete(req.params.id);
    res.json({ message: 'Access grant request cancelled' });
  } catch (error: any) {
    console.error('Error cancelling access grant:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;