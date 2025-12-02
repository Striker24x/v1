import mongoose, { Schema, Document } from 'mongoose';

export interface INote extends Document {
  customer_id: mongoose.Types.ObjectId;
  vehicle_id?: mongoose.Types.ObjectId;
  type: 'general' | 'behavior' | 'preference' | 'special_requirement' | 'warning' | 'reminder';
  title: string;
  content: string;
  visibility: 'internal' | 'all_staff' | 'customer';
  priority: 'low' | 'normal' | 'high' | 'critical';
  tags: string[];
  pinned: boolean;
  relevant_for: string[]; // e.g., ['service', 'sales', 'communication']
  created_by: mongoose.Types.ObjectId;
  last_modified_by?: mongoose.Types.ObjectId;
  expires_at?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const NoteSchema: Schema = new Schema(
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
    type: {
      type: String,
      enum: ['general', 'behavior', 'preference', 'special_requirement', 'warning', 'reminder'],
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    content: {
      type: String,
      required: true,
      trim: true
    },
    visibility: {
      type: String,
      enum: ['internal', 'all_staff', 'customer'],
      default: 'all_staff',
      index: true
    },
    priority: {
      type: String,
      enum: ['low', 'normal', 'high', 'critical'],
      default: 'normal',
      index: true
    },
    tags: [{
      type: String,
      trim: true,
      lowercase: true
    }],
    pinned: {
      type: Boolean,
      default: false,
      index: true
    },
    relevant_for: [{
      type: String,
      trim: true
    }],
    created_by: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    last_modified_by: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    expires_at: {
      type: Date,
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Indexes
NoteSchema.index({ customer_id: 1, pinned: -1, priority: -1 });
NoteSchema.index({ customer_id: 1, type: 1 });
NoteSchema.index({ tags: 1 });
NoteSchema.index({ expires_at: 1 });
NoteSchema.index({ createdAt: -1 });

export default mongoose.model<INote>('Note', NoteSchema);