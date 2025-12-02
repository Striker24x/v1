import mongoose, { Schema, Document } from 'mongoose';

export interface IAppointment extends Document {
  customer_id: mongoose.Types.ObjectId;
  vehicle_id?: mongoose.Types.ObjectId;
  repair_order_id?: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  type: 'service' | 'repair' | 'inspection' | 'tuv' | 'consultation' | 'other';
  status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';
  start_time: Date;
  end_time: Date;
  duration: number; // in minutes
  assigned_to?: mongoose.Types.ObjectId;
  reminder_sent: boolean;
  reminder_date?: Date;
  notes?: string;
  completed_work?: string;
  cancellation_reason?: string;
  created_by: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema: Schema = new Schema(
  {
    customer_id: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      index: true
    },
    vehicle_id: {
      type: Schema.Types.ObjectId,
      ref: 'Vehicle',
      index: true
    },
    repair_order_id: {
      type: Schema.Types.ObjectId,
      ref: 'RepairOrder'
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
    type: {
      type: String,
      enum: ['service', 'repair', 'inspection', 'tuv', 'consultation', 'other'],
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'],
      default: 'scheduled',
      index: true
    },
    start_time: {
      type: Date,
      required: true,
      index: true
    },
    end_time: {
      type: Date,
      required: true
    },
    duration: {
      type: Number,
      required: true,
      min: 15
    },
    assigned_to: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true
    },
    reminder_sent: {
      type: Boolean,
      default: false
    },
    reminder_date: {
      type: Date
    },
    notes: {
      type: String
    },
    completed_work: {
      type: String
    },
    cancellation_reason: {
      type: String
    },
    created_by: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Indexes
AppointmentSchema.index({ customer_id: 1, start_time: 1 });
AppointmentSchema.index({ vehicle_id: 1, start_time: 1 });
AppointmentSchema.index({ status: 1, start_time: 1 });
AppointmentSchema.index({ assigned_to: 1, start_time: 1 });
AppointmentSchema.index({ start_time: 1 });

export default mongoose.model<IAppointment>('Appointment', AppointmentSchema);