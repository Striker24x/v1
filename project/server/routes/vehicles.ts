import express, { Request, Response } from 'express';
import Vehicle from '../models/Vehicle';
import Customer from '../models/Customer';

const router = express.Router();

// GET alle Fahrzeuge mit Kundeninformationen
router.get('/', async (req: Request, res: Response) => {
  try {
    console.log('🚗 Fetching vehicles...');
    const vehicles = await Vehicle.find()
      .populate('customer_id')
      .sort({ createdAt: -1 })
      .lean();
    
    console.log(`✅ Found ${vehicles.length} vehicles`);
    res.json(vehicles);
  } catch (error: any) {
    console.error('❌ Fehler beim Abrufen der Fahrzeuge:', error);
    res.status(500).json({ error: error.message || 'Fehler beim Abrufen der Fahrzeuge' });
  }
});

// GET Fahrzeuge eines bestimmten Kunden
router.get('/customer/:customerId', async (req: Request, res: Response) => {
  try {
    const { customerId } = req.params;
    
    // Validiere, dass customerId ein gültiger MongoDB ObjectId ist
    if (!customerId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Ungültige Kunden-ID' });
    }
    
    console.log(`🚗 Fetching vehicles for customer: ${customerId}`);
    
    const vehicles = await Vehicle.find({ customer_id: customerId })
      .populate('customer_id', 'first_name last_name customer_number')
      .sort({ createdAt: -1 })
      .lean();
    
    console.log(`✅ Found ${vehicles.length} vehicles for customer ${customerId}`);
    res.json(vehicles);
  } catch (error: any) {
    console.error('❌ Fehler beim Abrufen der Fahrzeuge für Kunden:', error);
    res.status(500).json({ error: error.message || 'Fehler beim Abrufen der Fahrzeuge' });
  }
});

// GET einzelnes Fahrzeug mit vollständigen Kundeninformationen
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id)
      .populate('customer_id')
      .lean();

    if (!vehicle) {
      return res.status(404).json({ error: 'Fahrzeug nicht gefunden' });
    }

    res.json(vehicle);
  } catch (error: any) {
    console.error('Fehler beim Abrufen des Fahrzeugs:', error);
    res.status(500).json({ error: error.message || 'Fehler beim Abrufen des Fahrzeugs' });
  }
});

// PUT Fahrzeug aktualisieren
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { license_plate, make, vehicleModel, year, vin, color, mileage } = req.body;

    const updatedVehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      {
        license_plate,
        make,
        vehicleModel,
        year,
        vin: vin || undefined,
        color: color || undefined,
        mileage: mileage || 0
      },
      { new: true, runValidators: true }
    ).populate('customer_id').lean();

    if (!updatedVehicle) {
      return res.status(404).json({ error: 'Fahrzeug nicht gefunden' });
    }

    res.json(updatedVehicle);
  } catch (error: any) {
    console.error('Fehler beim Aktualisieren des Fahrzeugs:', error);
    res.status(500).json({ error: error.message || 'Fehler beim Aktualisieren des Fahrzeugs' });
  }
});

// DELETE Fahrzeug löschen
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const deletedVehicle = await Vehicle.findByIdAndDelete(req.params.id);

    if (!deletedVehicle) {
      return res.status(404).json({ error: 'Fahrzeug nicht gefunden' });
    }

    res.json({ message: 'Fahrzeug erfolgreich gelöscht' });
  } catch (error: any) {
    console.error('Fehler beim Löschen des Fahrzeugs:', error);
    res.status(500).json({ error: error.message || 'Fehler beim Löschen des Fahrzeugs' });
  }
});

export default router;