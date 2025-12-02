import mongoose, { Schema, Document } from 'mongoose';

export interface IChat extends Document {
  customerId: mongoose.Types.ObjectId;
  workshopId: mongoose.Types.ObjectId;
  title: string;
  isGeneralChat: boolean;
  status: 'OPEN' | 'CLOSED' | 'ARCHIVED';
  createdAt: Date;
  updatedAt: Date;
  closedAt?: Date;
  reopenUntil?: Date;
  closedBy?: 'CUSTOMER' | 'WORKSHOP';
  previousChatId?: mongoose.Types.ObjectId;
  nextChatId?: mongoose.Types.ObjectId;
  meta: {
    vehicleData?: {
      make?: string;
      model?: string;
      year?: string;
      vin?: string;
      licensePlate?: string;
    };
    category?: string;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
    tags?: string[];
  };
}

const ChatSchema = new Schema<IChat>(
  {
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      index: true
    },
    workshopId: {
      type: Schema.Types.ObjectId,
      ref: 'Workshop',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    isGeneralChat: {
      type: Boolean,
      default: false,
      index: true
    },
    status: {
      type: String,
      enum: ['OPEN', 'CLOSED', 'ARCHIVED'],
      default: 'OPEN',
      index: true
    },
    closedAt: {
      type: Date
    },
    reopenUntil: {
      type: Date
    },
    closedBy: {
      type: String,
      enum: ['CUSTOMER', 'WORKSHOP']
    },
    previousChatId: {
      type: Schema.Types.ObjectId,
      ref: 'Chat'
    },
    nextChatId: {
      type: Schema.Types.ObjectId,
      ref: 'Chat'
    },
    meta: {
      vehicleData: {
        make: String,
        model: String,
        year: String,
        vin: String,
        licensePlate: String
      },
      category: String,
      priority: {
        type: String,
        enum: ['LOW', 'MEDIUM', 'HIGH'],
        default: 'MEDIUM'
      },
      tags: [String]
    }
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }
  }
);

// Indexes
ChatSchema.index({ customerId: 1, isGeneralChat: 1 }, { unique: true });
ChatSchema.index({ customerId: 1, status: 1 });
ChatSchema.index({ workshopId: 1, status: 1 });
ChatSchema.index({ previousChatId: 1 });
ChatSchema.index({ nextChatId: 1 });

// Methods
ChatSchema.methods.close = function(closedBy: 'CUSTOMER' | 'WORKSHOP') {
  this.status = 'CLOSED';
  this.closedAt = new Date();
  this.reopenUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
  this.closedBy = closedBy;
  return this.save();
};

ChatSchema.methods.reopen = function() {
  if (this.reopenUntil && new Date() <= this.reopenUntil) {
    this.status = 'OPEN';
    this.closedAt = undefined;
    this.reopenUntil = undefined;
    this.closedBy = undefined;
    return this.save();
  }
  throw new Error('Chat cannot be reopened - time limit exceeded');
};

ChatSchema.methods.archive = function() {
  this.status = 'ARCHIVED';
  return this.save();
};

ChatSchema.methods.linkToPrevious = function(previousChatId: string) {
  this.previousChatId = previousChatId as any;
  return this.save();
};

const Chat = mongoose.model<IChat>('Chat', ChatSchema);

export default Chat;