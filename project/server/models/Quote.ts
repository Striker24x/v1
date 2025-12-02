import mongoose, { Schema, Document } from 'mongoose';

export interface IQuote extends Document {
  quote_number: string;
  customer_id: mongoose.Types.ObjectId;
  customer_name?: string; // NEU: Direkter Kundennamen im Quote
  vehicle_id?: mongoose.Types.ObjectId;
  status: 'draft' | 'sent' | 'accepted' | 'declined' | 'expired' | 'signed'; // NEU: signed Status
  quote_type: 'fixed_price' | 'time_based' | 'framework_agreement';
  title: string;
  description?: string;
  items: {
    type: 'labor' | 'part' | 'service';
    description: string;
    quantity: number;
    unit_price: number;
    tax_rate: number;
    total: number;
  }[];
  subtotal: number;
  tax_total: number;
  total: number;
  valid_until: Date;
  notes?: string;
  terms_conditions?: string;
  created_by: mongoose.Types.ObjectId;
  accepted_date?: Date;
  declined_date?: Date;
  declined_reason?: string;
  
  // NEU: Typspezifische Felder
  fixed_price_details?: {
    scope_of_work: string; // Leistungsumfang
    inclusions: string[]; // Inklusive Leistungen
    exclusions: string[]; // Exklusive Leistungen
    warranty_months?: number; // Garantie in Monaten
  };
  
  time_based_details?: {
    hourly_rate?: number; // Stundensatz
    daily_rate?: number; // Tagessatz
    estimated_hours?: number; // Geschätzte Stunden
    estimated_days?: number; // Geschätzte Tage
    overtime_rate?: number; // Überstundensatz
    travel_expenses?: number; // Fahrtkosten
    material_markup?: number; // Materialaufschlag in %
    warranty_months?: number; // Garantie in Monaten
  };
  
  framework_agreement_details?: {
    contract_duration_months?: number; // Vertragslaufzeit in Monaten
    billing_cycle: 'monthly' | 'quarterly' | 'yearly'; // Abrechnungszyklus
    discount_tiers?: {
      min_amount: number;
      discount_percentage: number;
    }[];
    service_catalog?: {
      service_name: string;
      base_rate: number;
      unit: 'hour' | 'day' | 'piece';
    }[];
    auto_apply_discounts: boolean; // Automatische Rabattanwendung
  };
  
  // NEU: Digitale Unterschrift
  signature?: {
    image: string; // Base64-encoded signature image
    signer_name: string; // Name der unterschreibenden Person
    signed_at: Date; // Datum und Uhrzeit der Unterschrift
    ip_address?: string; // IP-Adresse des Unterzeichners
    user_agent?: string; // Browser-Informationen
    signature_text?: string; // Zusätzlicher Text bei Unterschrift
  };
  
  // 🚀 NEU: Auftrags-Verknüpfung
  order_id?: mongoose.Types.ObjectId; // Verweis auf erstellten Auftrag
  
  createdAt: Date;
  updatedAt: Date;
}

const QuoteSchema: Schema = new Schema(
  {
    quote_number: {
      type: String,
      unique: true,
      default: () => {
        const timestamp = Date.now().toString().slice(-8);
        const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
        return `KV${timestamp}${random}`;
      }
    },
    customer_id: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      index: true
    },
    customer_name: {
      type: String, // NEU: Direkter Kundennamen im Quote
      required: false,
      trim: true,
      index: true
    },
    vehicle_id: {
      type: Schema.Types.ObjectId,
      ref: 'Vehicle'
    },
    status: {
      type: String,
      enum: ['draft', 'sent', 'accepted', 'declined', 'expired', 'signed'], // NEU: signed Status
      default: 'draft',
      index: true
    },
    quote_type: {
      type: String,
      enum: ['fixed_price', 'time_based', 'framework_agreement'],
      default: 'fixed_price',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    items: [{
      type: {
        type: String,
        enum: ['labor', 'part', 'service'],
        required: true
      },
      description: {
        type: String,
        required: true
      },
      quantity: {
        type: Number,
        required: true,
        min: 0
      },
      unit_price: {
        type: Number,
        required: true,
        min: 0
      },
      tax_rate: {
        type: Number,
        default: 19,
        min: 0,
        max: 100
      },
      total: {
        type: Number,
        required: true
      }
    }],
    subtotal: {
      type: Number,
      required: true,
      min: 0
    },
    tax_total: {
      type: Number,
      required: true,
      min: 0
    },
    total: {
      type: Number,
      required: true,
      min: 0
    },
    valid_until: {
      type: Date,
      required: true,
      index: true
    },
    notes: {
      type: String
    },
    terms_conditions: {
      type: String
    },
    created_by: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    accepted_date: {
      type: Date
    },
    declined_date: {
      type: Date
    },
    declined_reason: {
      type: String
    },
    
    // NEU: Typspezifische Felder
    fixed_price_details: {
      scope_of_work: {
        type: String,
        trim: true
      },
      inclusions: [{
        type: String,
        trim: true
      }],
      exclusions: [{
        type: String,
        trim: true
      }],
      warranty_months: {
        type: Number,
        min: 0,
        max: 120
      }
    },
    
    time_based_details: {
      hourly_rate: {
        type: Number,
        min: 0
      },
      daily_rate: {
        type: Number,
        min: 0
      },
      estimated_hours: {
        type: Number,
        min: 0
      },
      estimated_days: {
        type: Number,
        min: 0
      },
      overtime_rate: {
        type: Number,
        min: 0
      },
      travel_expenses: {
        type: Number,
        min: 0
      },
      material_markup: {
        type: Number,
        min: 0,
        max: 100
      },
      warranty_months: {
        type: Number,
        min: 0,
        max: 120
      }
    },
    
    framework_agreement_details: {
      contract_duration_months: {
        type: Number,
        min: 1,
        max: 120
      },
      billing_cycle: {
        type: String,
        enum: ['monthly', 'quarterly', 'yearly'],
        default: 'monthly'
      },
      discount_tiers: [{
        min_amount: {
          type: Number,
          min: 0
        },
        discount_percentage: {
          type: Number,
          min: 0,
          max: 100
        }
      }],
      service_catalog: [{
        service_name: {
          type: String,
          required: true,
          trim: true
        },
        base_rate: {
          type: Number,
          required: true,
          min: 0
        },
        unit: {
          type: String,
          enum: ['hour', 'day', 'piece'],
          required: true
        }
      }],
      auto_apply_discounts: {
        type: Boolean,
        default: true
      }
    },
    
    // NEU: Digitale Unterschrift
    signature: {
      image: {
        type: String, // Base64-encoded signature image
        required: false
      },
      signer_name: {
        type: String,
        required: false,
        trim: true
      },
      signed_at: {
        type: Date,
        required: false
      },
      ip_address: {
        type: String,
        required: false
      },
      user_agent: {
        type: String,
        required: false
      },
      signature_text: {
        type: String,
        required: false,
        trim: true
      }
    },
    
    // 🚀 NEU: Auftrags-Verknüpfung
    order_id: {
      type: Schema.Types.ObjectId,
      ref: 'RepairOrder',
      required: false
    }
  },
  {
    timestamps: true
  }
);

// 🚀 AUTO-UPDATE HOOK: Immer aktuellen Kundennamen sicherstellen
QuoteSchema.pre('save', async function(next) {
  const quote = this as any; // TypeScript-Kompatibilität
  
  if (quote.isModified('customer_id') || !quote.customer_name) {
    try {
      // Kundendaten laden um aktuellen Namen zu bekommen
      const Customer = mongoose.model('Customer');
      const customer = await Customer.findById(quote.customer_id);
      
      if (customer) {
        const customerName = `${customer.first_name} ${customer.last_name}`;
        quote.customer_name = customerName;
        
        // Auch den Titel aktualisieren falls er noch ObjectId enthält
        if (quote.title && typeof quote.title === 'string' &&
            quote.title.includes('Angebot für Kunde ') &&
            quote.title.match(/[a-f0-9]{24}/)) {
          quote.title = `Angebot für ${customerName}`;
        }
        
        console.log(`🔄 Auto-updated customer name for quote ${quote.quote_number}: ${customerName}`);
      }
    } catch (error) {
      console.error('❌ Error in auto-update customer name hook:', error);
    }
  }
  next();
});

// 📝 INDEXES
QuoteSchema.index({ customer_id: 1, status: 1 });
QuoteSchema.index({ customer_name: 1 }); // NEU: Index für customer_name
QuoteSchema.index({ vehicle_id: 1 });
QuoteSchema.index({ createdAt: -1 });

export default mongoose.model<IQuote>('Quote', QuoteSchema);