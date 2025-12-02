import mongoose, { Schema, Document } from 'mongoose';

export interface IConversation extends Document {
  customer_id: mongoose.Types.ObjectId;
  staff_id?: mongoose.Types.ObjectId;
  channel: 'in_app' | 'whatsapp' | 'sms' | 'email' | 'phone';
  status: 'active' | 'archived' | 'closed';
  last_message?: {
    content: string;
    sender_type: 'customer' | 'staff';
    timestamp: Date;
  };
  unread_count_customer: number;
  unread_count_staff: number;
  metadata?: {
    phone_number?: string;
    email?: string;
    whatsapp_number?: string;
    subject?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ConversationSchema: Schema = new Schema(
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
    channel: {
      type: String,
      enum: ['in_app', 'whatsapp', 'sms', 'email', 'phone'],
      required: true,
      default: 'in_app'
    },
    status: {
      type: String,
      enum: ['active', 'archived', 'closed'],
      default: 'active',
      index: true
    },
    last_message: {
      content: {
        type: String
      },
      sender_type: {
        type: String,
        enum: ['customer', 'staff']
      },
      timestamp: {
        type: Date
      }
    },
    unread_count_customer: {
      type: Number,
      default: 0
    },
    unread_count_staff: {
      type: Number,
      default: 0
    },
    metadata: {
      phone_number: String,
      email: String,
      whatsapp_number: String,
      subject: String
    }
  },
  {
    timestamps: true
  }
);

// Compound indexes for efficient queries
ConversationSchema.index({ customer_id: 1, status: 1 });
ConversationSchema.index({ staff_id: 1, status: 1 });
ConversationSchema.index({ channel: 1, status: 1 });
ConversationSchema.index({ updatedAt: -1 });

export default mongoose.model<IConversation>('Conversation', ConversationSchema);