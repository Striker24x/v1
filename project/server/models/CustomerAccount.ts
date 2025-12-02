import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomerAccount extends Document {
  customer_id: mongoose.Types.ObjectId;
  email: string;
  password_hash?: string;
  password_set: boolean;
  role: 'customer';
  is_verified: boolean;
  verification_token?: string;
  verification_token_expires?: Date;
  reset_token?: string;
  reset_token_expires?: Date;
  last_login?: Date;
  preferences: {
    language: string;
    notifications_email: boolean;
    notifications_sms: boolean;
  };
  created_at: Date;
  updated_at: Date;
}

const CustomerAccountSchema = new Schema<ICustomerAccount>(
  {
    customer_id: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      unique: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Bitte geben Sie eine gültige E-Mail-Adresse ein']
    },
    password_hash: {
      type: String
    },
    password_set: {
      type: Boolean,
      default: false
    },
    role: {
      type: String,
      enum: ['customer'],
      default: 'customer'
    },
    is_verified: {
      type: Boolean,
      default: false
    },
    verification_token: {
      type: String,
      sparse: true
    },
    verification_token_expires: {
      type: Date
    },
    reset_token: {
      type: String,
      sparse: true
    },
    reset_token_expires: {
      type: Date
    },
    last_login: {
      type: Date
    },
    preferences: {
      language: {
        type: String,
        default: 'de'
      },
      notifications_email: {
        type: Boolean,
        default: true
      },
      notifications_sms: {
        type: Boolean,
        default: false
      }
    }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
  }
);

// Indexes
CustomerAccountSchema.index({ email: 1 });
CustomerAccountSchema.index({ customer_id: 1 });
CustomerAccountSchema.index({ verification_token: 1 });
CustomerAccountSchema.index({ reset_token: 1 });

// Methods
CustomerAccountSchema.methods.updateLastLogin = function() {
  this.last_login = new Date();
  return this.save();
};

const CustomerAccount = mongoose.model<ICustomerAccount>('CustomerAccount', CustomerAccountSchema);

export default CustomerAccount;