import mongoose, { Schema, Document } from 'mongoose';

export interface IMessage extends Document {
  chatId: mongoose.Types.ObjectId;
  senderType: 'CUSTOMER' | 'WORKSHOP' | 'SYSTEM';
  senderId?: mongoose.Types.ObjectId;
  type: 'text' | 'system' | 'document' | 'signature';
  content: string;
  payload?: {
    documentId?: string;
    quoteId?: string;
    orderId?: string;
    invoiceId?: string;
    appointmentId?: string;
    repairOrderId?: string;
    [key: string]: any;
  };
  createdAt: Date;
  updatedAt: Date;
  isRead: boolean;
  readAt?: Date;
  attachments?: {
    filename: string;
    url: string;
    type: string;
    size: number;
  }[];
}

const MessageSchema = new Schema<IMessage>(
  {
    chatId: {
      type: Schema.Types.ObjectId,
      ref: 'Chat',
      required: true,
      index: true
    },
    senderType: {
      type: String,
      enum: ['CUSTOMER', 'WORKSHOP', 'SYSTEM'],
      required: true,
      index: true
    },
    senderId: {
      type: Schema.Types.ObjectId,
      refPath: 'senderType'
    },
    type: {
      type: String,
      enum: ['text', 'system', 'document', 'signature'],
      default: 'text',
      index: true
    },
    content: {
      type: String,
      required: true,
      trim: true
    },
    payload: {
      type: Schema.Types.Mixed
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true
    },
    readAt: {
      type: Date
    },
    attachments: [{
      filename: String,
      url: String,
      type: String,
      size: Number
    }]
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }
  }
);

// Indexes
MessageSchema.index({ chatId: 1, createdAt: -1 });
MessageSchema.index({ senderType: 1, createdAt: -1 });
MessageSchema.index({ isRead: 1, createdAt: -1 });

// Methods
MessageSchema.methods.markAsRead = function() {
  this.isRead = true;
  this.readAt = new Date();
  return this.save();
};

MessageSchema.methods.createSystemMessage = function(content: string, payload?: any) {
  this.senderType = 'SYSTEM';
  this.type = 'system';
  this.content = content;
  this.payload = payload;
  return this.save();
};

const Message = mongoose.model<IMessage>('Message', MessageSchema);

export default Message;