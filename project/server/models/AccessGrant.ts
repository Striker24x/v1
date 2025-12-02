import mongoose, { Schema, Document } from 'mongoose';

export interface IAccessGrant extends Document {
  customer_account_id: mongoose.Types.ObjectId;
  workshop_id: mongoose.Types.ObjectId;
  status: 'pending' | 'approved' | 'rejected' | 'revoked';
  requested_by: mongoose.Types.ObjectId;
  request_message?: string;
  requested_at: Date; // Wann die Anfrage gestellt wurde (manuell aktualisierbar)
  approved_at?: Date;
  rejected_at?: Date;
  rejected_reason?: string;
  revoked_at?: Date;
  revoked_reason?: string;
  permissions: {
    view_quotes: boolean;
    view_invoices: boolean;
    view_appointments: boolean;
    view_repair_orders: boolean;
    view_vehicles: boolean;
    create_quotes: boolean;
    create_invoices: boolean;
    create_appointments: boolean;
  };
  created_at: Date;
  updated_at: Date;
}

const AccessGrantSchema = new Schema<IAccessGrant>(
  {
    customer_account_id: {
      type: Schema.Types.ObjectId,
      ref: 'CustomerAccount',
      required: true,
      index: true
    },
    workshop_id: {
      type: Schema.Types.ObjectId,
      ref: 'Workshop',
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'revoked'],
      default: 'pending',
      index: true
    },
    requested_by: {
      type: Schema.Types.ObjectId,
      ref: 'CustomerAccount',
      required: false // Optional, da wir nicht immer einen User haben
    },
    request_message: {
      type: String,
      trim: true
    },
    requested_at: {
      type: Date,
      default: Date.now
    },
    approved_at: {
      type: Date
    },
    rejected_at: {
      type: Date
    },
    rejected_reason: {
      type: String,
      trim: true
    },
    revoked_at: {
      type: Date
    },
    revoked_reason: {
      type: String,
      trim: true
    },
    permissions: {
      view_quotes: {
        type: Boolean,
        default: true
      },
      view_invoices: {
        type: Boolean,
        default: true
      },
      view_appointments: {
        type: Boolean,
        default: true
      },
      view_repair_orders: {
        type: Boolean,
        default: true
      },
      view_vehicles: {
        type: Boolean,
        default: true
      },
      create_quotes: {
        type: Boolean,
        default: true
      },
      create_invoices: {
        type: Boolean,
        default: true
      },
      create_appointments: {
        type: Boolean,
        default: true
      }
    }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
  }
);

// Indexes
AccessGrantSchema.index({ customer_account_id: 1, workshop_id: 1 }, { unique: true });
AccessGrantSchema.index({ workshop_id: 1, status: 1 });
AccessGrantSchema.index({ customer_account_id: 1, status: 1 });

// Methods
AccessGrantSchema.methods.approve = function() {
  this.status = 'approved';
  this.approved_at = new Date();
  return this.save();
};

AccessGrantSchema.methods.reject = function(reason?: string) {
  this.status = 'rejected';
  this.rejected_at = new Date();
  this.rejected_reason = reason;
  return this.save();
};

AccessGrantSchema.methods.revoke = function(reason?: string) {
  this.status = 'revoked';
  this.revoked_at = new Date();
  this.revoked_reason = reason;
  return this.save();
};

const AccessGrant = mongoose.model<IAccessGrant>('AccessGrant', AccessGrantSchema);

export default AccessGrant;