import mongoose, { Schema, Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface ICustomer extends Document {
  customer_number: string;
  nfc_id: string;
  access_code: string; // 12-stelliger Code für Freigaben
  first_name: string;
  last_name: string;
  email?: string;
  phone: string;
  address: string;
  city: string;
  zip_code: string;
  account_id?: mongoose.Types.ObjectId;
  primary_workshop_id?: mongoose.Types.ObjectId;
  has_account: boolean;
  pending_verification: boolean;
  created_by_workshop: boolean; // true wenn von Werkstatt erstellt, false wenn selbstregistriert
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema: Schema = new Schema(
  {
    customer_number: {
      type: String,
      unique: true,
      default: () => {
        const timestamp = Date.now().toString().slice(-6);
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `K${timestamp}${random}`;
      }
    },
    nfc_id: {
      type: String,
      unique: true,
      default: () => uuidv4()
    },
    access_code: {
      type: String,
      unique: true,
      length: 12,
      default: () => {
        // Generiere 12-stelligen alphanumerischen Code
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let code = '';
        for (let i = 0; i < 12; i++) {
          code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
      }
    },
    first_name: {
      type: String,
      required: true,
      trim: true
    },
    last_name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    address: {
      type: String,
      required: false, // Optional für Selbstregistrierung, kann später ergänzt werden
      trim: true,
      default: ''
    },
    city: {
      type: String,
      required: false, // Optional für Selbstregistrierung, kann später ergänzt werden
      trim: true,
      default: ''
    },
    zip_code: {
      type: String,
      required: false, // Optional für Selbstregistrierung, kann später ergänzt werden
      trim: true,
      default: ''
    },
    account_id: {
      type: Schema.Types.ObjectId,
      ref: 'CustomerAccount',
      sparse: true
    },
    primary_workshop_id: {
      type: Schema.Types.ObjectId,
      ref: 'Workshop',
      sparse: true
    },
    has_account: {
      type: Boolean,
      default: false
    },
    pending_verification: {
      type: Boolean,
      default: false
    },
    created_by_workshop: {
      type: Boolean,
      default: false // false = selbstregistriert, true = von Werkstatt erstellt
    }
  },
  {
    timestamps: true
  }
);

// Indexes
CustomerSchema.index({ email: 1 }, { sparse: true });
CustomerSchema.index({ account_id: 1 }, { sparse: true });
CustomerSchema.index({ primary_workshop_id: 1 });
CustomerSchema.index({ access_code: 1 }, { unique: true });

export default mongoose.model<ICustomer>('Customer', CustomerSchema);