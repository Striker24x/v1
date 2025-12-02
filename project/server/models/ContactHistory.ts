import mongoose, { Schema, Document } from 'mongoose';

export interface IContactHistory extends Document {
  customer_id: mongoose.Types.ObjectId;
  staff_id?: mongoose.Types.ObjectId;
  contact_type: 'phone_call' | 'sms' | 'email' | 'whatsapp' | 'in_person' | 'in_app_chat';
  direction: 'incoming' | 'outgoing';
  status: 'completed' | 'missed' | 'failed' | 'scheduled';
  subject?: string;
  notes?: string;
  duration?: number; // in seconds for phone calls
  contact_details?: {
    phone_number?: string;
    email?: string;
    whatsapp_number?: string;
  };
  conversation_id?: mongoose.Types.ObjectId;
  scheduled_for?: Date;
  completed_at?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ContactHistorySchema: Schema = new Schema(
  {
    customer_id: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      index: true
    },
    staff_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true
    },
    contact_type: {
      type: String,
      enum: ['phone_call', 'sms', 'email', 'whatsapp', 'in_person', 'in_app_chat'],
      required: true,
      index: true
    },
    direction: {
      type: String,
      enum: ['incoming', 'outgoing'],
      required: true
    },
    status: {
      type: String,
      enum: ['completed', 'missed', 'failed', 'scheduled'],
      default: 'completed',
      index: true
    },
    subject: {
      type: String,
      trim: true
    },
    notes: {
      type: String,
      trim: true
    },
    duration: {
      type: Number, // in seconds
      min: 0
    },
    contact_details: {
      phone_number: String,
      email: String,
      whatsapp_number: String
    },
    conversation_id: {
      type: Schema.Types.ObjectId,
      ref: 'Conversation'
    },
    scheduled_for: {
      type: Date
    },
    completed_at: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

// Compound indexes for efficient queries
ContactHistorySchema.index({ customer_id: 1, createdAt: -1 });
ContactHistorySchema.index({ customer_id: 1, contact_type: 1 });
ContactHistorySchema.index({ staff_id: 1, createdAt: -1 });
ContactHistorySchema.index({ status: 1, scheduled_for: 1 });

export default mongoose.model<IContactHistory>('ContactHistory', ContactHistorySchema);