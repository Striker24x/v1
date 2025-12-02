import mongoose, { Schema, Document } from 'mongoose';

export interface IRepairOrder extends Document {
  order_number: string;
  customer_id: mongoose.Types.ObjectId;
  vehicle_id: mongoose.Types.ObjectId;
  quote_id?: mongoose.Types.ObjectId;
  status: 'pending' | 'in_progress' | 'waiting_parts' | 'waiting_approval' | 'completed' | 'cancelled';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  title: string;
  description?: string;
  diagnosis?: string;
  work_performed?: string;
  defects_found?: string[];
  labor_hours: {
    employee_id?: mongoose.Types.ObjectId;
    employee_name: string;
    hours: number;
    hourly_rate: number;
    total: number;
    date: Date;
    description?: string;
  }[];
  parts_used: {
    part_number?: string;
    description: string;
    quantity: number;
    unit_price: number;
    total: number;
    supplier?: string;
  }[];
  mileage_in?: number;
  mileage_out?: number;
  estimated_completion?: Date;
  actual_completion?: Date;
  total_labor_cost: number;
  total_parts_cost: number;
  subtotal: number;
  tax_total: number;
  total: number;
  assigned_to?: mongoose.Types.ObjectId;
  notes?: string;
  internal_notes?: string;
  customer_approved: boolean;
  approval_date?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const RepairOrderSchema: Schema = new Schema(
  {
    order_number: {
      type: String,
      unique: true,
      default: () => {
        const timestamp = Date.now().toString().slice(-8);
        const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
        return `AO${timestamp}${random}`;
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
      ref: 'Vehicle',
      required: true,
      index: true
    },
    quote_id: {
      type: Schema.Types.ObjectId,
      ref: 'Quote'
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'waiting_parts', 'waiting_approval', 'completed', 'cancelled'],
      default: 'pending',
      index: true
    },
    priority: {
      type: String,
      enum: ['low', 'normal', 'high', 'urgent'],
      default: 'normal'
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
    diagnosis: {
      type: String,
      trim: true
    },
    work_performed: {
      type: String,
      trim: true
    },
    defects_found: [{
      type: String
    }],
    labor_hours: [{
      employee_id: {
        type: Schema.Types.ObjectId,
        ref: 'User'
      },
      employee_name: {
        type: String,
        required: true
      },
      hours: {
        type: Number,
        required: true,
        min: 0
      },
      hourly_rate: {
        type: Number,
        required: true,
        min: 0
      },
      total: {
        type: Number,
        required: true
      },
      date: {
        type: Date,
        required: true
      },
      description: String
    }],
    parts_used: [{
      part_number: String,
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
      total: {
        type: Number,
        required: true
      },
      supplier: String
    }],
    mileage_in: {
      type: Number,
      min: 0
    },
    mileage_out: {
      type: Number,
      min: 0
    },
    estimated_completion: {
      type: Date
    },
    actual_completion: {
      type: Date
    },
    total_labor_cost: {
      type: Number,
      default: 0,
      min: 0
    },
    total_parts_cost: {
      type: Number,
      default: 0,
      min: 0
    },
    subtotal: {
      type: Number,
      default: 0,
      min: 0
    },
    tax_total: {
      type: Number,
      default: 0,
      min: 0
    },
    total: {
      type: Number,
      default: 0,
      min: 0
    },
    assigned_to: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    notes: {
      type: String
    },
    internal_notes: {
      type: String
    },
    customer_approved: {
      type: Boolean,
      default: false
    },
    approval_date: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

// Indexes
RepairOrderSchema.index({ customer_id: 1, status: 1 });
RepairOrderSchema.index({ vehicle_id: 1, status: 1 });
RepairOrderSchema.index({ status: 1, priority: 1 });
RepairOrderSchema.index({ assigned_to: 1, status: 1 });
RepairOrderSchema.index({ createdAt: -1 });

export default mongoose.model<IRepairOrder>('RepairOrder', RepairOrderSchema);