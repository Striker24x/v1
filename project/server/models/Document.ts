import mongoose, { Schema, Document } from 'mongoose';

export interface IDocument extends Document {
  customer_id: mongoose.Types.ObjectId;
  vehicle_id?: mongoose.Types.ObjectId;
  repair_order_id?: mongoose.Types.ObjectId;
  category: 'vehicle_papers' | 'damage_photo' | 'quote' | 'contract' | 'other';
  title: string;
  description?: string;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  visibility: 'internal' | 'customer';
  tags: string[];
  uploaded_by: mongoose.Types.ObjectId;
  metadata?: {
    damage_location?: string;
    photo_date?: Date;
    document_date?: Date;
    [key: string]: any;
  };
  createdAt: Date;
  updatedAt: Date;
}

const DocumentSchema: Schema = new Schema(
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
    category: {
      type: String,
      enum: ['vehicle_papers', 'damage_photo', 'quote', 'contract', 'other'],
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
    file_name: {
      type: String,
      required: true
    },
    file_path: {
      type: String,
      required: true
    },
    file_type: {
      type: String,
      required: true
    },
    file_size: {
      type: Number,
      required: true,
      min: 0
    },
    visibility: {
      type: String,
      enum: ['internal', 'customer'],
      default: 'internal',
      index: true
    },
    tags: [{
      type: String,
      trim: true
    }],
    uploaded_by: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    metadata: {
      type: Schema.Types.Mixed
    }
  },
  {
    timestamps: true
  }
);

// Indexes
DocumentSchema.index({ customer_id: 1, category: 1 });
DocumentSchema.index({ vehicle_id: 1, category: 1 });
DocumentSchema.index({ tags: 1 });
DocumentSchema.index({ createdAt: -1 });

export default mongoose.model<IDocument>('Document', DocumentSchema);