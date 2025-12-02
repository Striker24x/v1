import mongoose, { Schema, Document } from 'mongoose';

export interface IWorkshop extends Document {
  workshop_code: string; // 12-stelliger Code für Werkstatt-Identifikation
  name: string;
  owner_name: string; // Name des Inhabers
  company_name?: string; // Legacy-Feld, wird zu owner_name migriert
  tax_id?: string;
  address: {
    street: string;
    city: string;
    zip_code: string;
    country: string;
  };
  contact: {
    phone: string;
    email: string;
    website?: string;
  };
  owner_email: string;
  admins: mongoose.Types.ObjectId[];
  is_verified: boolean;
  logo_url?: string;
  created_at: Date;
  updated_at: Date;
}

const WorkshopSchema = new Schema<IWorkshop>(
  {
    workshop_code: {
      type: String,
      unique: true,
      length: 12,
      required: false, // Wird im Pre-Save Hook generiert, daher nicht required im Schema
      immutable: true // Kann nach Erstellung nicht geändert werden
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    owner_name: {
      type: String,
      required: true,
      trim: true
    },
    company_name: {
      type: String,
      required: false, // Legacy-Feld, optional für Rückwärtskompatibilität
      trim: true
    },
    tax_id: {
      type: String,
      trim: true
    },
    address: {
      street: {
        type: String,
        required: true
      },
      city: {
        type: String,
        required: true
      },
      zip_code: {
        type: String,
        required: true
      },
      country: {
        type: String,
        default: 'Deutschland'
      }
    },
    contact: {
      phone: {
        type: String,
        required: true
      },
      email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
      },
      website: {
        type: String,
        trim: true
      }
    },
    owner_email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    admins: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    is_verified: {
      type: Boolean,
      default: false
    },
    logo_url: {
      type: String
    }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
  }
);

// Pre-save Hook: Generiere workshop_code nur bei neuen Dokumenten
WorkshopSchema.pre('save', async function(next) {
  try {
    // Nur wenn workshop_code noch nicht gesetzt ist UND es ein neues Dokument ist
    if (this.isNew && !this.workshop_code) {
      console.log('Pre-save Hook: Generating workshop_code for new workshop...');
      
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let code = '';
      
      // Generiere einen 12-stelligen Code
      for (let i = 0; i < 12; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      
      this.workshop_code = code;
      console.log('Pre-save Hook: Generated workshop_code:', code);
    } else {
      console.log('Pre-save Hook: Skipping code generation. isNew:', this.isNew, 'workshop_code:', this.workshop_code);
    }
    
    next();
  } catch (error: any) {
    console.error('Pre-save Hook error:', error);
    next(error);
  }
});

// Post-save Hook entfernt - wird stattdessen in der Route gehandhabt
// um Endlosschleifen und Timing-Probleme zu vermeiden

// Indexes
WorkshopSchema.index({ owner_email: 1 });
WorkshopSchema.index({ 'contact.email': 1 });
WorkshopSchema.index({ workshop_code: 1 }, { unique: true });

const Workshop = mongoose.model<IWorkshop>('Workshop', WorkshopSchema);

export default Workshop;