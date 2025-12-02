import mongoose, { Schema, Document } from 'mongoose';

export interface IInvoice extends Document {
  invoice_number: string;
  customer_id: mongoose.Types.ObjectId;
  vehicle_id?: mongoose.Types.ObjectId;
  repair_order_id?: mongoose.Types.ObjectId;
  quote_id?: mongoose.Types.ObjectId;
  status: 'draft' | 'sent' | 'paid' | 'partial' | 'overdue' | 'cancelled';
  issue_date: Date;
  due_date: Date;
  items: {
    type: 'labor' | 'part' | 'service' | 'other';
    description: string;
    quantity: number;
    unit_price: number;
    tax_rate: number;
    total: number;
  }[];
  subtotal: number;
  tax_total: number;
  total: number;
  paid_amount: number;
  remaining_amount: number;
  payments: {
    amount: number;
    method: 'cash' | 'card' | 'transfer' | 'direct_debit';
    date: Date;
    reference?: string;
    notes?: string;
  }[];
  payment_terms?: string;
  notes?: string;
  created_by: mongoose.Types.ObjectId;
  sent_date?: Date;
  paid_date?: Date;
  reminder_sent?: Date;
  reminder_count: number;
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceSchema: Schema = new Schema(
  {
    invoice_number: {
      type: String,
      unique: true,
      default: () => {
        const timestamp = Date.now().toString().slice(-8);
        const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
        return `RE${timestamp}${random}`;
      }
    },
    customer_id: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      index: true
    },
    vehicle_id: {
      type: Schema.Types.ObjectId,
      ref: 'Vehicle'
    },
    repair_order_id: {
      type: Schema.Types.ObjectId,
      ref: 'RepairOrder'
    },
    quote_id: {
      type: Schema.Types.ObjectId,
      ref: 'Quote'
    },
    status: {
      type: String,
      enum: ['draft', 'sent', 'paid', 'partial', 'overdue', 'cancelled'],
      default: 'draft',
      index: true
    },
    issue_date: {
      type: Date,
      required: true,
      default: Date.now
    },
    due_date: {
      type: Date,
      required: true,
      index: true
    },
    items: [{
      type: {
        type: String,
        enum: ['labor', 'part', 'service', 'other'],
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
    paid_amount: {
      type: Number,
      default: 0,
      min: 0
    },
    remaining_amount: {
      type: Number,
      required: true,
      min: 0
    },
    payments: [{
      amount: {
        type: Number,
        required: true,
        min: 0
      },
      method: {
        type: String,
        enum: ['cash', 'card', 'transfer', 'direct_debit'],
        required: true
      },
      date: {
        type: Date,
        required: true
      },
      reference: String,
      notes: String
    }],
    payment_terms: {
      type: String,
      default: 'Zahlbar innerhalb von 14 Tagen'
    },
    notes: {
      type: String
    },
    created_by: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    sent_date: {
      type: Date
    },
    paid_date: {
      type: Date
    },
    reminder_sent: {
      type: Date
    },
    reminder_count: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Indexes
InvoiceSchema.index({ customer_id: 1, status: 1 });
InvoiceSchema.index({ status: 1, due_date: 1 });
InvoiceSchema.index({ repair_order_id: 1 });
InvoiceSchema.index({ createdAt: -1 });

export default mongoose.model<IInvoice>('Invoice', InvoiceSchema);