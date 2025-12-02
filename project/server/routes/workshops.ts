import { Router, Request, Response } from 'express';
import Workshop from '../models/Workshop';

const router = Router();

// Get all workshops
router.get('/', async (req: Request, res: Response) => {
  try {
    const workshops = await Workshop.find()
      .sort({ created_at: -1 })
      .lean(); // Verwende lean() für bessere Performance und um Mongoose-Dokument-Probleme zu vermeiden
    
    // Stelle sicher, dass workshop_code in allen Workshops vorhanden ist
    const workshopsWithCode = workshops.map((w: any) => {
      if (!w.workshop_code) {
        console.warn(`Workshop ${w._id} hat keinen workshop_code`);
      }
      return w;
    });
    
    res.json(workshopsWithCode);
  } catch (error: any) {
    console.error('Error fetching workshops:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ error: error.message });
  }
});

// Get workshop by code (12-stelliger Code)
router.get('/code/:code', async (req: Request, res: Response) => {
  try {
    const workshop = await Workshop.findOne({ workshop_code: req.params.code });
    
    if (!workshop) {
      return res.status(404).json({ error: 'Workshop nicht gefunden' });
    }
    
    res.json(workshop);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get workshop by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const workshop = await Workshop.findById(req.params.id);
    
    if (!workshop) {
      return res.status(404).json({ error: 'Workshop not found' });
    }
    
    res.json(workshop);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Hilfsfunktion zur Generierung einer eindeutigen workshop_code
async function generateUniqueWorkshopCode(): Promise<string> {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  let isUnique = false;
  let attempts = 0;
  const maxAttempts = 100;
  
  while (!isUnique && attempts < maxAttempts) {
    code = '';
    for (let i = 0; i < 12; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    try {
      const existing = await Workshop.findOne({ workshop_code: code });
      if (!existing) {
        isUnique = true;
      }
    } catch (err) {
      console.error('Error checking for existing code:', err);
      isUnique = true; // Bei Fehler nehmen wir an, dass der Code eindeutig ist
    }
    attempts++;
  }
  
  if (!isUnique) {
    throw new Error('Konnte keine eindeutige workshop_code generieren');
  }
  
  return code;
}

// Create workshop
router.post('/', async (req: Request, res: Response) => {
  try {
    console.log('Creating workshop with data:', JSON.stringify(req.body, null, 2));
    
    // Generiere workshop_code vor dem Speichern
    const workshopCode = await generateUniqueWorkshopCode();
    console.log('Generated workshop_code:', workshopCode);
    
    // Erstelle Workshop mit workshop_code
    const workshopData = {
      ...req.body,
      workshop_code: workshopCode
    };
    
    const workshop = new Workshop(workshopData);
    await workshop.save();
    
    console.log('Workshop saved successfully:', workshop._id, workshop.workshop_code);
    
    // Lade das gespeicherte Dokument erneut
    let savedWorkshop = await Workshop.findById(workshop._id);
    
    if (!savedWorkshop) {
      throw new Error('Workshop konnte nicht gespeichert werden');
    }
    
    console.log('Final workshop data:', {
      _id: savedWorkshop._id,
      workshop_code: savedWorkshop.workshop_code,
      name: savedWorkshop.name
    });
    
    // Konvertiere zu Plain Object für JSON-Response
    const workshopObj = savedWorkshop.toObject();
    res.status(201).json(workshopObj);
  } catch (error: any) {
    console.error('Error creating workshop:', error);
    console.error('Error details:', error.name, error.message);
    if (error.errors) {
      console.error('Validation errors:', JSON.stringify(error.errors, null, 2));
    }
    res.status(500).json({
      error: error.message,
      details: error.errors ? Object.keys(error.errors).map(key => ({
        field: key,
        message: error.errors[key].message
      })) : undefined
    });
  }
});

// Update workshop
router.put('/:id', async (req: Request, res: Response) => {
  try {
    // Entferne workshop_code aus req.body, da es nicht geändert werden darf
    const { workshop_code, ...updateData } = req.body;
    
    console.log('Updating workshop:', req.params.id);
    console.log('Update data:', JSON.stringify(updateData, null, 2));
    
    const workshop = await Workshop.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!workshop) {
      return res.status(404).json({ error: 'Workshop not found' });
    }
    
    console.log('Workshop updated successfully:', workshop._id);
    res.json(workshop);
  } catch (error: any) {
    console.error('Error updating workshop:', error);
    console.error('Error details:', error.name, error.message);
    if (error.errors) {
      console.error('Validation errors:', JSON.stringify(error.errors, null, 2));
    }
    res.status(500).json({
      error: error.message,
      details: error.errors ? Object.keys(error.errors).map(key => ({
        field: key,
        message: error.errors[key].message
      })) : undefined
    });
  }
});

// Delete workshop
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const workshop = await Workshop.findByIdAndDelete(req.params.id);
    
    if (!workshop) {
      return res.status(404).json({ error: 'Workshop not found' });
    }
    
    res.json({ message: 'Workshop deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;