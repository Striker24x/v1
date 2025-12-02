import { Router, Request, Response } from 'express';
import Quote from '../models/Quote';
import Customer from '../models/Customer';
import mongoose from 'mongoose';
import emailService from '../services/emailService';

const router = Router();

// Get all quotes - OPTIMIERT für direkten customer_name Zugriff
router.get('/', async (req: Request, res: Response) => {
  try {
    const { customer_id, status } = req.query;
    const filter: any = {};
    if (customer_id) filter.customer_id = customer_id;
    if (status) filter.status = status;

    // 🎯 OPTIMIERTE ABFRAGE: Kundendaten nur bei Bedarf laden
    const quotes = await Quote.find(filter)
      // Nur bei fehlendem customer_name populate
      .populate('customer_id', 'first_name last_name email phone')
      .populate('vehicle_id', 'license_plate make vehicleModel') // vehicleModel statt model
      .sort({ createdAt: -1 });

    // 🚀 POST-PROCESSING: customer_name sicherstellen (falls fehlend)
    const processedQuotes = [];
    for (const quote of quotes) {
      const quoteObj = quote.toObject();
      
      // Falls customer_name fehlt, aus populated data extrahieren
      if (!quoteObj.customer_name && quoteObj.customer_id) {
        const customerData = quote.customer_id as any;
        quoteObj.customer_name = `${customerData.first_name} ${customerData.last_name}`;
        
        // Auch Titel korrigieren falls nötig
        if (quoteObj.title && quoteObj.title.includes('Angebot für Kunde ') &&
            quoteObj.title.match(/[a-f0-9]{24}/)) {
          quoteObj.title = `Angebot für ${quoteObj.customer_name}`;
        }
        
        // Dauerhaft in DB speichern
        await Quote.findByIdAndUpdate(quote._id, {
          customer_name: quoteObj.customer_name,
          title: quoteObj.title
        });
        
        console.log(`🔄 Post-processed quote ${quote.quote_number}: ${quoteObj.customer_name}`);
      }
      
      processedQuotes.push(quoteObj);
    }

    res.json(processedQuotes);
  } catch (error: any) {
    console.error('Error fetching quotes:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get quote by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const quoteId = req.params.id;
    console.log('🔍 GET Quote request for ID:', quoteId);
    
    let quote;
    
    // Try to find by ObjectId first
    if (mongoose.Types.ObjectId.isValid(quoteId)) {
      console.log('🔍 Searching by ObjectId:', quoteId);
      quote = await Quote.findById(quoteId)
        .populate('customer_id')
        .populate('vehicle_id');
    }
    
    // If not found by ObjectId, try by quote_number
    if (!quote) {
      console.log('🔍 Searching by quote_number:', quoteId);
      quote = await Quote.findOne({ quote_number: quoteId })
        .populate('customer_id')
        .populate('vehicle_id');
    }
    
    if (!quote) {
      console.log('❌ Quote not found:', quoteId);
      return res.status(404).json({ error: 'Quote not found' });
    }
    
    console.log('✅ Quote found:', quote.quote_number);
    res.json(quote);
  } catch (error: any) {
    console.error('❌ Error fetching quote:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create quote
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      customer_id,
      vehicle_id,
      items,
      notes,
      valid_until,
      quote_type,
      fixed_price_details,
      time_based_details,
      framework_agreement_details
    } = req.body;
    
    // 🔍 KUNDENDATEN ZUERST LADEN für korrekten Titel
    const customer = await Customer.findById(customer_id);
    if (!customer) {
      return res.status(400).json({ error: 'Kunde nicht gefunden' });
    }
    
    const customerName = `${customer.first_name} ${customer.last_name}`;
    
    // Berechne Summen aus den Items
    let subtotal = 0;
    let tax_total = 0;
    let total = 0;
    
    if (items && Array.isArray(items)) {
      items.forEach(item => {
        const itemSubtotal = item.quantity * item.unit_price;
        const itemTax = itemSubtotal * (item.tax_rate / 100);
        const itemTotal = itemSubtotal + itemTax;
        
        subtotal += itemSubtotal;
        tax_total += itemTax;
        total += itemTotal;
      });
    }
    
    // ✅ KORREKTER TITEL mit Kundennamen + DIREKTE SPEICHERUNG
    const quoteData: any = {
      customer_id,
      customer_name: customerName, // 🎯 DIREKTER KUNDENNAME im Dokument
      vehicle_id,
      quote_type: quote_type || 'fixed_price', // NEU: Angebotstyp
      title: `Angebot für ${customerName}`, // ✅ Zeigt Kundennamen
      description: notes || '',
      items: items || [],
      subtotal,
      tax_total,
      total,
      valid_until: new Date(valid_until),
      notes,
      created_by: new mongoose.Types.ObjectId(), // Temporär für Test
      status: 'sent' // Angebot sofort als gesendet markieren
    };
    
    // NEU: Typspezifische Details hinzufügen
    if (quote_type === 'fixed_price' && fixed_price_details) {
      quoteData.fixed_price_details = fixed_price_details;
    } else if (quote_type === 'time_based' && time_based_details) {
      quoteData.time_based_details = time_based_details;
    } else if (quote_type === 'framework_agreement' && framework_agreement_details) {
      quoteData.framework_agreement_details = framework_agreement_details;
    }
    
    const quote = new Quote(quoteData);
    await quote.save();
    await quote.populate('customer_id vehicle_id');
    
    // E-Mail-Benachrichtigung an Kunden senden
    try {
      if (customer.email) {
        await emailService.sendQuoteNotification(
          customer.email,
          customerName,
          quote.quote_number,
          quote.total
        );
        console.log(`✅ Quote notification sent to ${customer.email}`);
      }
    } catch (emailError) {
      console.error('Error sending quote notification email:', emailError);
      // Fehler beim E-Mail-Versand soll Quote-Erstellung nicht blockieren
    }
    
    res.status(201).json(quote);
  } catch (error: any) {
    console.error('Error creating quote:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update quote - MIT SCHUTZ für unterschriebene Angebote
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const quoteId = req.params.id;
    
    // Quote finden (ObjectId oder quote_number)
    let quote;
    if (mongoose.Types.ObjectId.isValid(quoteId)) {
      quote = await Quote.findById(quoteId);
    } else {
      quote = await Quote.findOne({ quote_number: quoteId });
    }
    
    if (!quote) {
      return res.status(404).json({ error: 'Quote not found' });
    }
    
    // 🚨 SCHUTZ: Unterschriebene Angebote können nicht mehr aktualisiert werden
    if (quote.status === 'signed') {
      console.log('❌ Update blocked: Quote is already signed');
      return res.status(403).json({
        error: 'Unterschriebene Angebote können nicht mehr aktualisiert werden',
        quote_number: quote.quote_number,
        status: quote.status,
        signed_at: quote.signature?.signed_at
      });
    }
    
    console.log('✅ Update allowed: Quote is not signed yet');
    
    // Update erlauben für nicht unterschriebene Angebote
    const updatedQuote = await Quote.findByIdAndUpdate(
      quote._id,
      req.body,
      { new: true, runValidators: true }
    ).populate('customer_id vehicle_id');
    
    res.json(updatedQuote);
  } catch (error: any) {
    console.error('❌ Error updating quote:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete quote
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    console.log('🗑️ DELETE request for quote:', req.params.id);
    console.log('👤 User role from header:', req.headers['x-user-role']);
    
    // Berechtigungsprüfung: Nur Werkstatt-Benutzer können Quotes löschen
    const userRole = req.headers['x-user-role'];
    console.log('🔍 Checking permissions for role:', userRole);
    
    // Temporär lockere Berechtigungsprüfung für Debugging
    const allowedRoles = ['admin', 'mechanic', 'service_advisor'];
    
    if (!userRole) {
      console.log('⚠️ No user role provided, but allowing for debugging');
      // return res.status(403).json({ error: 'Keine Benutzerrolle angegeben' });
    }
    
    if (userRole && !allowedRoles.includes(userRole as string)) {
      console.log('❌ Insufficient permissions for role:', userRole);
      console.log('📋 Allowed roles:', allowedRoles);
      return res.status(403).json({ error: `Nur Werkstatt-Benutzer können Angebote löschen. Aktuelle Rolle: ${userRole}` });
    }

    console.log('✅ Permissions check passed');
    
    let quote;
    
    // Versuche zuerst als ObjectId
    if (mongoose.Types.ObjectId.isValid(req.params.id)) {
      console.log('🔍 Searching by ObjectId:', req.params.id);
      quote = await Quote.findByIdAndDelete(req.params.id);
    } else {
      // Falls nicht gültige ObjectId, suche nach Quote-Nummer
      console.log('🔍 Searching by quote number:', req.params.id);
      quote = await Quote.findOneAndDelete({ quote_number: req.params.id });
    }
    
    if (!quote) {
      console.log('❌ Quote not found:', req.params.id);
      return res.status(404).json({ error: 'Angebot nicht gefunden' });
    }
    
    console.log('✅ Quote deleted successfully:', quote._id);
    res.json({ message: 'Angebot erfolgreich gelöscht' });
  } catch (error: any) {
    console.error('❌ Error deleting quote:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get quotes by customer ID
router.get('/customer/:customerId', async (req: Request, res: Response) => {
  try {
    console.log('🔍 Fetching customer quotes for:', req.params.customerId);
    
    const quotes = await Quote.find({ customer_id: req.params.customerId })
      .populate('customer_id', 'first_name last_name email phone')
      .populate('vehicle_id', 'license_plate make vehicleModel')
      .sort({ createdAt: -1 });
    
    console.log('✅ Found quotes:', quotes.length);
    quotes.forEach(quote => {
      console.log(`🚗 Quote ${quote.quote_number}: vehicle_id = ${quote.vehicle_id}`);
    });
    
    res.json(quotes);
  } catch (error: any) {
    console.error('Error fetching customer quotes:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update quote status
router.patch('/:id/status', async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const quote = await Quote.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).populate('customer_id vehicle_id');
    
    if (!quote) {
      return res.status(404).json({ error: 'Quote not found' });
    }
    
    res.json(quote);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ✍️ NEU: Sign quote with automatic order creation
router.post('/:id/sign', async (req: Request, res: Response) => {
  try {
    const quoteId = req.params.id;
    const { signature } = req.body;
    const RepairOrder = require('../models/RepairOrder').default;

    console.log('✍️ SIGNATURE REQUEST RECEIVED');
    console.log('📋 Quote ID:', quoteId);
    console.log('📝 Signature data:', JSON.stringify(signature, null, 2));

    if (!signature) {
      console.error('❌ No signature data provided');
      return res.status(400).json({ error: 'Signature data is required' });
    }

    // Find the quote by ID or quote_number
    let quote;
    
    // Try to find by ObjectId first
    if (mongoose.Types.ObjectId.isValid(quoteId)) {
      console.log('🔍 Searching by ObjectId:', quoteId);
      quote = await Quote.findById(quoteId);
    }
    
    // If not found by ObjectId, try by quote_number
    if (!quote) {
      console.log('🔍 Searching by quote_number:', quoteId);
      quote = await Quote.findOne({ quote_number: quoteId });
    }
    
    if (!quote) {
      console.error('❌ Quote not found:', quoteId);
      return res.status(404).json({ error: 'Quote not found' });
    }

    console.log('✅ Quote found:', quote.quote_number);
    console.log('📊 Current status:', quote.status);
    console.log('⏰ Valid until:', quote.valid_until);

    // Check if quote is still valid
    if (quote.status === 'expired' || new Date() > quote.valid_until) {
      console.error('❌ Quote has expired or is invalid');
      return res.status(400).json({ error: 'Quote has expired and cannot be signed' });
    }

    // Prepare signature data with explicit validation
    const signatureData = {
      image: signature.image || '',
      signer_name: signature.signer_name || '',
      signed_at: signature.signed_at ? new Date(signature.signed_at) : new Date(),
      ip_address: signature.ip_address || '',
      user_agent: signature.user_agent || '',
      signature_text: signature.signature_text || ''
    };

    console.log('📝 Prepared signature data:', JSON.stringify(signatureData, null, 2));

    // 🚀 AUTOMATISCHE AUFTRAGS-ERSTELLUNG
    console.log('🏗️ Creating repair order from signed quote...');
    
    // Calculate totals from quote items
    const laborItems = quote.items.filter(item => item.type === 'labor');
    const partItems = quote.items.filter(item => item.type === 'part');
    const serviceItems = quote.items.filter(item => item.type === 'service');
    
    // Create repair order data
    const repairOrderData = {
      customer_id: quote.customer_id,
      vehicle_id: quote.vehicle_id,
      quote_id: quote._id,
      title: `Auftrag aus Angebot ${quote.quote_number}`,
      description: quote.description || `Auftrag basierend auf unterschriebenem Angebot ${quote.quote_number}`,
      status: 'pending',
      priority: 'normal',
      
      // Convert quote items to repair order format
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
      
      // Financial data from quote
      subtotal: quote.subtotal,
      tax_total: quote.tax_total,
      total: quote.total,
      total_labor_cost: laborItems.reduce((sum, item) => sum + item.total, 0),
      total_parts_cost: partItems.reduce((sum, item) => sum + item.total, 0),
      
      customer_approved: true, // Auto-approved since signed
      approval_date: new Date()
    };

    console.log('🏗️ Repair order data prepared:', JSON.stringify(repairOrderData, null, 2));

    // Create the repair order
    const repairOrder = new RepairOrder(repairOrderData);
    const savedOrder = await repairOrder.save();
    
    console.log('✅ Repair order created:', savedOrder.order_number);

    // Update the quote with signature and order reference
    quote.signature = signatureData;
    quote.status = 'signed';
    quote.order_id = savedOrder._id; // 🔗 Link to created order
    quote.updatedAt = new Date();

    const savedQuote = await quote.save();
    console.log('💾 Quote updated with signature and order reference');

    const updatedQuote = await Quote.findById(savedQuote._id)
      .populate('customer_id vehicle_id');

    if (!updatedQuote) {
      console.error('❌ Failed to retrieve updated quote');
      return res.status(500).json({ error: 'Failed to retrieve updated quote' });
    }

    console.log('✅ Quote signed and order created successfully');
    console.log('📊 Quote status:', updatedQuote.status);
    console.log('🔗 Order ID:', savedOrder.order_number);

    res.json({
      message: 'Quote signed and repair order created successfully',
      quote: updatedQuote,
      repair_order: {
        order_number: savedOrder.order_number,
        _id: savedOrder._id,
        status: savedOrder.status,
        total: savedOrder.total
      }
    });
  } catch (error: any) {
    console.error('❌ Error signing quote:', error);
    console.error('❌ Error stack:', error.stack);
    res.status(500).json({ error: error.message });
  }
});

// 🎯 PERMANENTE KORREKTUR: Batch-Update für bestehende Angebote
// Aktualisiert Titel UND customer_name für dauerhafte Lösung
router.patch('/batch-update-titles', async (req: Request, res: Response) => {
  try {
    console.log('🔄 Starting permanent batch update for quotes...');
    
    // 1. Angebote mit ObjectId im Titel finden
    const quotesWithObjectId = await Quote.find({
      title: { $regex: /Angebot für Kunde [a-f0-9]{24}/ }
    });
    
    console.log(`📊 Found ${quotesWithObjectId.length} quotes with ObjectId in title`);
    
    // 2. Angebote ohne customer_name finden (alle bestehenden)
    const quotesWithoutCustomerName = await Quote.find({
      $or: [
        { customer_name: { $exists: false } },
        { customer_name: null },
        { customer_name: '' }
      ]
    });
    
    console.log(`📊 Found ${quotesWithoutCustomerName.length} quotes without customer_name`);
    
    // 3. Beide Sets kombinieren (ohne Duplikate)
    const quotesToUpdate: any[] = [];
    const quoteIds = new Set<string>();
    
    for (const quote of quotesWithObjectId) {
      const quoteId = (quote as any)._id.toString();
      if (!quoteIds.has(quoteId)) {
        quotesToUpdate.push(quote);
        quoteIds.add(quoteId);
      }
    }
    
    for (const quote of quotesWithoutCustomerName) {
      const quoteId = (quote as any)._id.toString();
      if (!quoteIds.has(quoteId)) {
        quotesToUpdate.push(quote);
        quoteIds.add(quoteId);
      }
    }
    
    console.log(`📊 Total quotes to update: ${quotesToUpdate.length}`);
    
    let updatedCount = 0;
    let errorCount = 0;
    
    for (const quote of quotesToUpdate) {
      try {
        // Kundendaten laden
        const customer = await Customer.findById(quote.customer_id);
        if (customer) {
          const customerName = `${customer.first_name} ${customer.last_name}`;
          
          // BEIDE Felder aktualisieren für dauerhafte Lösung
          quote.customer_name = customerName; // 🎯 Direkter Kundennamen
          quote.title = `Angebot für ${customerName}`; // ✅ Korrekter Titel
          
          await quote.save();
          
          updatedCount++;
          console.log(`✅ Updated quote ${quote.quote_number}: "${customerName}"`);
        } else {
          console.log(`⚠️ Customer not found for quote ${quote.quote_number}`);
          errorCount++;
        }
      } catch (error) {
        console.error(`❌ Error updating quote ${quote.quote_number}:`, error);
        errorCount++;
      }
    }
    
    console.log(`🎯 Permanent batch update completed: ${updatedCount} updated, ${errorCount} errors`);
    
    res.json({
      message: 'Permanent batch title update completed',
      totalQuotes: quotesToUpdate.length,
      updated: updatedCount,
      errors: errorCount,
      permanentFix: true // 🚀 Markiert als dauerhafte Lösung
    });
    
  } catch (error: any) {
    console.error('❌ Error in permanent batch update:', error);
    res.status(500).json({ error: error.message });
  }
});

// 🚀 NEUE HILFSROUTE: Einzelnes Angebot korrigieren
// Für Ad-hoc-Korrekturen über Frontend
router.patch('/:id/fix-customer-name', async (req: Request, res: Response) => {
  try {
    const quoteId = req.params.id;
    
    // Quote finden (ObjectId oder quote_number)
    let quote;
    if (mongoose.Types.ObjectId.isValid(quoteId)) {
      quote = await Quote.findById(quoteId);
    } else {
      quote = await Quote.findOne({ quote_number: quoteId });
    }
    
    if (!quote) {
      return res.status(404).json({ error: 'Quote not found' });
    }
    
    // Kundendaten laden
    const customer = await Customer.findById(quote.customer_id);
    if (!customer) {
      return res.status(400).json({ error: 'Customer not found' });
    }
    
    const customerName = `${customer.first_name} ${customer.last_name}`;
    
    // Beide Felder aktualisieren
    quote.customer_name = customerName;
    quote.title = `Angebot für ${customerName}`;
    
    await quote.save();
    
    console.log(`✅ Fixed single quote ${quote.quote_number}: "${customerName}"`);
    
    res.json({
      message: 'Quote customer name fixed',
      quote_number: quote.quote_number,
      customer_name: customerName,
      title: quote.title
    });
    
  } catch (error: any) {
    console.error('❌ Error fixing single quote:', error);
    res.status(500).json({ error: error.message });
  }
});

// 🏗️ NEU: Batch-Update für bestehende unterschriebene Angebote
// Erstellt automatisch RepairOrders für alle bereits unterschriebenen Angebote
router.patch('/batch-create-orders', async (req: Request, res: Response) => {
  try {
    console.log('🏗️ Starting batch order creation for signed quotes...');
    
    // Alle unterschriebenen Angebote ohne order_id finden
    const signedQuotesWithoutOrders = await Quote.find({
      status: 'signed',
      order_id: { $exists: false }
    });
    
    console.log(`📊 Found ${signedQuotesWithoutOrders.length} signed quotes without orders`);
    
    const RepairOrder = require('../models/RepairOrder').default;
    let createdOrders = 0;
    let errors = 0;
    
    for (const quote of signedQuotesWithoutOrders) {
      try {
        console.log(`🏗️ Creating order for signed quote: ${quote.quote_number}`);
        
        // Quote Items in Repair Order Format konvertieren
        const laborItems = quote.items.filter(item => item.type === 'labor');
        const partItems = quote.items.filter(item => item.type === 'part');
        
        const repairOrderData = {
          customer_id: quote.customer_id,
          vehicle_id: quote.vehicle_id,
          quote_id: quote._id,
          title: `Auftrag aus Angebot ${quote.quote_number}`,
          description: quote.description || `Auftrag basierend auf unterschriebenem Angebot ${quote.quote_number}`,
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
          
          customer_approved: true, // Auto-approved since already signed
          approval_date: quote.signature?.signed_at || new Date()
        };

        // RepairOrder erstellen
        const repairOrder = new RepairOrder(repairOrderData);
        const savedOrder = await repairOrder.save();
        
        // Quote mit order_id verknüpfen
        quote.order_id = savedOrder._id as mongoose.Types.ObjectId;
        await quote.save();
        
        createdOrders++;
        console.log(`✅ Created order ${savedOrder.order_number} for quote ${quote.quote_number}`);
        
      } catch (error) {
        console.error(`❌ Error creating order for quote ${quote.quote_number}:`, error);
        errors++;
      }
    }
    
    console.log(`🎯 Batch order creation completed: ${createdOrders} orders created, ${errors} errors`);
    
    res.json({
      message: 'Batch order creation completed',
      totalSignedQuotes: signedQuotesWithoutOrders.length,
      ordersCreated: createdOrders,
      errors: errors,
      permanentFix: true
    });
    
  } catch (error: any) {
    console.error('❌ Error in batch order creation:', error);
    res.status(500).json({ error: error.message });
  }
});

// 🔗 NEU: Einzelnes unterschriebenes Angebot zu Auftrag konvertieren
router.patch('/:id/create-order', async (req: Request, res: Response) => {
  try {
    const quoteId = req.params.id;
    
    // Quote finden (ObjectId oder quote_number)
    let quote;
    if (mongoose.Types.ObjectId.isValid(quoteId)) {
      quote = await Quote.findById(quoteId);
    } else {
      quote = await Quote.findOne({ quote_number: quoteId });
    }
    
    if (!quote) {
      return res.status(404).json({ error: 'Quote not found' });
    }
    
    // Prüfen ob bereits Auftrag existiert
    if (quote.order_id) {
      const existingOrder = await require('../models/RepairOrder').default.findById(quote.order_id);
      return res.status(400).json({
        error: 'Für dieses Angebot existiert bereits ein Auftrag',
        order_number: existingOrder?.order_number
      });
    }
    
    // Prüfen ob Angebot unterschrieben ist
    if (quote.status !== 'signed') {
      return res.status(400).json({
        error: 'Nur unterschriebene Angebote können zu Aufträgen konvertiert werden',
        current_status: quote.status
      });
    }
    
    console.log(`🔗 Creating order for signed quote: ${quote.quote_number}`);
    
    const RepairOrder = require('../models/RepairOrder').default;
    
    // Quote Items in Repair Order Format konvertieren
    const laborItems = quote.items.filter(item => item.type === 'labor');
    const partItems = quote.items.filter(item => item.type === 'part');
    
    const repairOrderData = {
      customer_id: quote.customer_id,
      vehicle_id: quote.vehicle_id,
      quote_id: quote._id,
      title: `Auftrag aus Angebot ${quote.quote_number}`,
      description: quote.description || `Auftrag basierend auf unterschriebenem Angebot ${quote.quote_number}`,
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
      
      customer_approved: true,
      approval_date: quote.signature?.signed_at || new Date()
    };

    // RepairOrder erstellen
    const repairOrder = new RepairOrder(repairOrderData);
    const savedOrder = await repairOrder.save();
    
    // Quote mit order_id verknüpfen
    quote.order_id = savedOrder._id as mongoose.Types.ObjectId;
    await quote.save();
    
    console.log(`✅ Created order ${savedOrder.order_number} for quote ${quote.quote_number}`);
    
    const populatedOrder = await RepairOrder.findById(savedOrder._id)
      .populate('customer_id', 'first_name last_name email')
      .populate('vehicle_id', 'license_plate make vehicleModel');
    
    res.json({
      message: 'Auftrag erfolgreich aus unterschriebenem Angebot erstellt',
      quote_number: quote.quote_number,
      order_number: savedOrder.order_number,
      repair_order: populatedOrder
    });
    
  } catch (error: any) {
    console.error('❌ Error creating order from signed quote:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;