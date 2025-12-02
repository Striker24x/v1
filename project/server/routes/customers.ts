import express, { Request, Response } from 'express';
import Customer from '../models/Customer';
import Vehicle from '../models/Vehicle';
import CustomerAccount from '../models/CustomerAccount';
import AccessGrant from '../models/AccessGrant';
import crypto from 'crypto';
import emailService from '../services/emailService';

const router = express.Router();

// GET alle Kunden mit ihren Fahrzeugen
router.get('/', async (req: Request, res: Response) => {
  try {
    const { customer_number, account_id, email } = req.query;
    
    // Wenn spezifische Suche gewünscht wird
    if (customer_number || account_id || email) {
      let customer = null;
      
      // Suche nach verschiedenen Kriterien
      if (customer_number) {
        customer = await Customer.findOne({ customer_number }).lean();
      } else if (account_id) {
        customer = await Customer.findOne({ account_id }).lean();
      } else if (email) {
        // Zuerst Account finden, dann Customer
        const account = await CustomerAccount.findOne({ email }).lean();
        if (account) {
          customer = await Customer.findOne({ account_id: account._id }).lean();
        }
      }
      
      if (!customer) {
        return res.json([]);
      }
      
      // Account-Informationen direkt abrufen (ohne populate)
      let accountInfo = null;
      if (customer.account_id) {
        try {
          const account = await CustomerAccount.findById(customer.account_id).lean();
          if (account) {
            accountInfo = {
              _id: account._id,
              email: account.email,
              is_verified: account.is_verified
            };
          }
        } catch (err) {
          console.error('Error fetching account info:', err);
        }
      }
      
      const customerWithAccount = {
        ...customer,
        account_id: accountInfo
      };
      
      return res.json([customerWithAccount]);
    }
    
    console.log('📊 Fetching customers...');
    const { workshop_id } = req.query; // Optional: Filter nach Werkstatt
    
    // Globale Lösung: Alle Kunden anzeigen, unabhängig davon, wie sie erstellt wurden
    // Das AccessGrants-System wird über den access_grant_status gesteuert
    let customers;
    
    if (workshop_id) {
      // Mit Workshop-Filter: Alle Kunden anzeigen
      customers = await Customer.find({})
        .sort({ createdAt: -1 })
        .lean();
    } else {
      // Ohne Filter: Alle Kunden anzeigen
      customers = await Customer.find({})
        .sort({ createdAt: -1 })
        .lean();
    }
    
    console.log(`✅ Found ${customers.length} customers`);
    
    // Für jeden Kunden die Anzahl der Fahrzeuge und Freigabe-Status abrufen
    const customersWithVehicles = await Promise.all(
      customers.map(async (customer) => {
        const vehicleCount = await Vehicle.countDocuments({ customer_id: customer._id });
        
        // Account-Informationen direkt abrufen
        let accountInfo = null;
        if (customer.account_id) {
          try {
            const account = await CustomerAccount.findById(customer.account_id).lean();
            if (account) {
              accountInfo = {
                _id: account._id,
                email: account.email,
                is_verified: account.is_verified
              };
            }
          } catch (err) {
            console.error('Error fetching account info:', err);
          }
        }
        
        // Prüfe Freigabe-Status für diese Werkstatt (oder erste verfügbare Werkstatt)
        let accessGrantStatus = null;
        if (accountInfo) {
          let workshopIdToCheck: string | undefined = typeof workshop_id === 'string' ? workshop_id : undefined;
          
          // Debug: Log customer info
          console.log(`🔍 Checking access grant for customer ${customer.first_name} ${customer.last_name}`);
          console.log(`   Account ID: ${accountInfo._id}`);
          console.log(`   Primary workshop ID: ${customer.primary_workshop_id}`);
          console.log(`   Workshop ID from query: ${workshopIdToCheck}`);
          
          // Wenn kein workshop_id übergeben wurde, verwende die primary_workshop_id des Kunden
          if (!workshopIdToCheck && customer.primary_workshop_id) {
            workshopIdToCheck = customer.primary_workshop_id.toString();
            console.log(`   Using primary workshop ID: ${workshopIdToCheck}`);
          }
          
          // Fallback: Erste verfügbare Werkstatt aus der Datenbank
          if (!workshopIdToCheck) {
            try {
              const workshops = await import('../models/Workshop').then(m => m.default.find({}).limit(1).lean());
              if (workshops && workshops.length > 0) {
                workshopIdToCheck = workshops[0]._id.toString();
                console.log(`   Using first available workshop: ${workshopIdToCheck}`);
              }
            } catch (err) {
              console.error('Error fetching workshop for fallback:', err);
            }
          }
          
          if (workshopIdToCheck) {
            console.log(`   Looking for access grant with workshop_id: ${workshopIdToCheck}`);
            const grant = await AccessGrant.findOne({
              customer_account_id: accountInfo._id,
              workshop_id: workshopIdToCheck
            }).lean();
            
            console.log(`   Found grant:`, grant ? { status: grant.status, id: grant._id, revoked_reason: grant.revoked_reason } : 'null');
            accessGrantStatus = grant ? grant.status : null;
            
            return {
              ...customer,
              vehicles: vehicleCount,
              last_visit: customer.updatedAt,
              account_id: accountInfo,
              access_grant_status: accessGrantStatus,
              primary_workshop_id: customer.primary_workshop_id || null,
              revocation_reason: grant?.revoked_reason || null // Entziehungsgrund hinzufügen
            };
          } else {
            console.log(`   No workshop ID available for checking access grant`);
          }
        }
        
        return {
          ...customer,
          vehicles: vehicleCount,
          last_visit: customer.updatedAt,
          account_id: accountInfo,
          access_grant_status: accessGrantStatus, // 'pending' | 'approved' | 'rejected' | 'revoked' | null
          primary_workshop_id: customer.primary_workshop_id || null // Für Freigabe-Anfragen
        };
      })
    );

    res.json(customersWithVehicles);
  } catch (error: any) {
    console.error('❌ Fehler beim Abrufen der Kunden:', error);
    res.status(500).json({ error: error.message || 'Fehler beim Abrufen der Kunden' });
  }
});

// GET einzelnen Kunden
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const customer = await Customer.findById(req.params.id).lean();
    
    if (!customer) {
      return res.status(404).json({ error: 'Kunde nicht gefunden' });
    }

    const vehicles = await Vehicle.find({ customer_id: customer._id }).lean();

    // Account-Informationen direkt abrufen
    let accountInfo = null;
    if (customer.account_id) {
      try {
        const account = await CustomerAccount.findById(customer.account_id).lean();
        if (account) {
          accountInfo = {
            _id: account._id,
            email: account.email,
            is_verified: account.is_verified
          };
        }
      } catch (err) {
        console.error('Error fetching account info:', err);
      }
    }

    // Prüfe Freigabe-Status für diese Werkstatt
    let accessGrantStatus = null;
    if (accountInfo) {
      let workshopIdToCheck: string | undefined;
      
      // Verwende primary_workshop_id des Kunden oder erste verfügbare Werkstatt
      if (customer.primary_workshop_id) {
        workshopIdToCheck = customer.primary_workshop_id.toString();
      } else {
        try {
          const workshops = await import('../models/Workshop').then(m => m.default.find({}).limit(1).lean());
          if (workshops && workshops.length > 0) {
            workshopIdToCheck = workshops[0]._id.toString();
          }
        } catch (err) {
          console.error('Error fetching workshop for fallback:', err);
        }
      }
      
      if (workshopIdToCheck) {
        const grant = await AccessGrant.findOne({
          customer_account_id: accountInfo._id,
          workshop_id: workshopIdToCheck
        }).lean();
        accessGrantStatus = grant ? grant.status : null;
        
        res.json({
          ...customer,
          vehicles,
          account_id: accountInfo,
          access_grant_status: accessGrantStatus,
          revocation_reason: grant?.revoked_reason || null, // Entziehungsgrund hinzufügen
          access_granted_at: grant?.approved_at || null // Freigabe-Datum hinzufügen
        });
        return;
      }
    }

    res.json({
      ...customer,
      vehicles,
      account_id: accountInfo,
      access_grant_status: accessGrantStatus
    });
  } catch (error: any) {
    console.error('Fehler beim Abrufen des Kunden:', error);
    res.status(500).json({ error: 'Fehler beim Abrufen des Kunden' });
  }
});

// POST neuen Kunden erstellen
router.post('/', async (req: Request, res: Response) => {
  try {
    const { customer, vehicle } = req.body;

    // Neuen Kunden erstellen
    const newCustomer = new Customer({
      first_name: customer.first_name,
      last_name: customer.last_name,
      email: customer.email || undefined,
      phone: customer.phone,
      address: customer.address,
      city: customer.city,
      zip_code: customer.zip_code
    });

    const savedCustomer = await newCustomer.save();

    // Fahrzeug erstellen, falls vorhanden
    if (vehicle) {
      const newVehicle = new Vehicle({
        customer_id: savedCustomer._id,
        license_plate: vehicle.license_plate,
        make: vehicle.make,
        vehicleModel: vehicle.model,
        year: vehicle.year,
        vin: vehicle.vin || undefined,
        color: vehicle.color || undefined,
        mileage: vehicle.mileage || 0
      });

      await newVehicle.save();
    }

    res.status(201).json(savedCustomer);
  } catch (error: any) {
    console.error('Fehler beim Erstellen des Kunden:', error);
    res.status(500).json({ error: 'Fehler beim Erstellen des Kunden' });
  }
});

// PUT Kunden aktualisieren
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { customer } = req.body;

    const updatedCustomer = await Customer.findByIdAndUpdate(
      req.params.id,
      {
        first_name: customer.first_name,
        last_name: customer.last_name,
        email: customer.email || undefined,
        phone: customer.phone,
        address: customer.address,
        city: customer.city,
        zip_code: customer.zip_code
      },
      { new: true, runValidators: true }
    );

    if (!updatedCustomer) {
      return res.status(404).json({ error: 'Kunde nicht gefunden' });
    }

    res.json(updatedCustomer);
  } catch (error: any) {
    console.error('Fehler beim Aktualisieren des Kunden:', error);
    res.status(500).json({ error: 'Fehler beim Aktualisieren des Kunden' });
  }
});

// DELETE Kunden löschen
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    // Zuerst alle Fahrzeuge des Kunden löschen
    await Vehicle.deleteMany({ customer_id: req.params.id });

    // Dann den Kunden löschen
    const deletedCustomer = await Customer.findByIdAndDelete(req.params.id);

    if (!deletedCustomer) {
      return res.status(404).json({ error: 'Kunde nicht gefunden' });
    }

    res.json({ message: 'Kunde erfolgreich gelöscht' });
  } catch (error: any) {
    console.error('Fehler beim Löschen des Kunden:', error);
    res.status(500).json({ error: 'Fehler beim Löschen des Kunden' });
  }
});

// POST Kunden mit Account erstellen (für Werkstatt)
router.post('/create-with-account', async (req: Request, res: Response) => {
  try {
    const { customer, vehicle, workshop_id } = req.body;

    // Prüfe ob E-Mail bereits existiert
    if (customer.email) {
      const existingAccount = await CustomerAccount.findOne({ email: customer.email });
      if (existingAccount) {
        return res.status(400).json({
          error: 'E-Mail-Adresse wird bereits verwendet',
          existing_account: true
        });
      }
    }

    // 1. Customer in Datenbank erstellen
    const newCustomer = new Customer({
      first_name: customer.first_name,
      last_name: customer.last_name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      city: customer.city,
      zip_code: customer.zip_code,
      primary_workshop_id: workshop_id,
      has_account: true,
      pending_verification: true,
      created_by_workshop: true // Markiere als von Werkstatt erstellt
    });

    const savedCustomer = await newCustomer.save();
    console.log('✅ Customer created in MongoDB:', savedCustomer._id);

    // 2. CustomerAccount in Datenbank erstellen
    const verification_token = crypto.randomBytes(32).toString('hex');
    const verification_token_expires = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48h

    const newAccount = new CustomerAccount({
      customer_id: savedCustomer._id,
      email: customer.email,
      role: 'customer',
      is_verified: false,
      password_set: false,
      verification_token,
      verification_token_expires,
      preferences: {
        language: 'de',
        notifications_email: true,
        notifications_sms: false
      }
    });

    const savedAccount = await newAccount.save();
    console.log('✅ CustomerAccount created in MongoDB:', savedAccount._id);

    // 3. Customer mit account_id aktualisieren
    savedCustomer.account_id = savedAccount._id as any;
    await savedCustomer.save();
    console.log('✅ Customer updated with account_id');

    // 4. Fahrzeug erstellen, falls vorhanden
    if (vehicle) {
      const newVehicle = new Vehicle({
        customer_id: savedCustomer._id,
        license_plate: vehicle.license_plate,
        make: vehicle.make,
        vehicleModel: vehicle.model,
        year: vehicle.year,
        vin: vehicle.vin || undefined,
        color: vehicle.color || undefined,
        mileage: vehicle.mileage || 0
      });

      await newVehicle.save();
      console.log('✅ Vehicle created in MongoDB');
    }

    // 5. Verifizierungs-E-Mail senden
    try {
      const emailResult = await emailService.sendWorkshopCreatedAccountEmail(
        customer.email,
        `${customer.first_name} ${customer.last_name}`,
        'XWerkstatt', // TODO: Aus Workshop-Daten holen
        verification_token
      );
      
      if (emailResult.success) {
        console.log('✅ Verification email sent to:', customer.email);
      } else {
        console.error('❌ Verification email failed:', emailResult.error);
        console.error('   Kunde wurde erstellt, aber E-Mail konnte nicht gesendet werden!');
      }
    } catch (emailError: any) {
      console.error('❌ Exception beim Senden der Verifizierungs-E-Mail:', emailError);
      console.error('   Error:', emailError.message);
      // E-Mail-Fehler soll Erstellung nicht blockieren
    }

    res.status(201).json({
      customer: savedCustomer,
      account: {
        id: savedAccount._id,
        email: savedAccount.email,
        is_verified: savedAccount.is_verified,
        pending_verification: true
      },
      message: 'Kunde und Account erfolgreich erstellt. Verifizierungs-E-Mail wurde gesendet.'
    });
  } catch (error: any) {
    console.error('Fehler beim Erstellen des Kunden mit Account:', error);
    res.status(500).json({ error: 'Fehler beim Erstellen des Kunden mit Account' });
  }
});

// GET Check if customer account exists by email
router.get('/account/check', async (req: Request, res: Response) => {
  try {
    const { email } = req.query;
    
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'E-Mail-Adresse erforderlich' });
    }

    const account = await CustomerAccount.findOne({ email: email.toLowerCase() });
    
    if (account) {
      const customer = await Customer.findOne({ account_id: account._id });
      
      return res.json({
        exists: true,
        is_verified: account.is_verified,
        customerName: customer ? `${customer.first_name} ${customer.last_name}` : 'Unbekannt'
      });
    }
    
    res.json({ exists: false });
  } catch (error: any) {
    console.error('Fehler beim Prüfen des Accounts:', error);
    res.status(500).json({ error: 'Fehler beim Prüfen des Accounts' });
  }
});

export default router;