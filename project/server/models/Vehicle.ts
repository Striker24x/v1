import mongoose, { Schema, Document } from 'mongoose';

export interface IVehicle extends Document {
  customer_id: mongoose.Types.ObjectId;
  license_plate: string;
  make: string;
  vehicleModel: string;
  year: number;
  vin?: string;
  color?: string;
  mileage: number;
  createdAt: Date;
  updatedAt: Date;
}

const VehicleSchema: Schema = new Schema(
  {
    customer_id: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true
    },
    license_plate: {
      type: String,
      required: true,
      trim: true,
      uppercase: true
    },
    make: {
      type: String,
      required: true,
      trim: true
    },
    vehicleModel: {
      type: String,
      required: true,
      trim: true
    },
    year: {
      type: Number,
      required: true
    },
    vin: {
      type: String,
      trim: true,
      uppercase: true
    },
    color: {
      type: String,
      trim: true
    },
    mileage: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<IVehicle>('Vehicle', VehicleSchema);