import mongoose, { Schema, Document } from 'mongoose';

export interface IDeviceSession extends Document {
  userId: mongoose.Types.ObjectId;
  deviceId: string;
  clientType: 'WEB' | 'DESKTOP' | 'MOBILE' | 'EXTENSION' | 'CLI';

  deviceName: string;
  osName?: string;
  appVersion: string;

  lastSyncToken: string; // Used for Delta Sync
  ipAddress?: string;

  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';

  // Future-ready: Public key for end-to-end encrypted sync
  publicKey?: string;

  lastSeenAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DeviceSessionSchema = new Schema<IDeviceSession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    deviceId: { type: String, required: true, unique: true, index: true },

    clientType: {
      type: String,
      enum: ['WEB', 'DESKTOP', 'MOBILE', 'EXTENSION', 'CLI'],
      required: true,
    },

    deviceName: { type: String, required: true },
    osName: String,
    appVersion: { type: String, required: true },

    lastSyncToken: { type: String, default: '' },
    ipAddress: String,

    status: { type: String, enum: ['ACTIVE', 'REVOKED', 'EXPIRED'], default: 'ACTIVE' },

    publicKey: String,

    lastSeenAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

export const DeviceSession =
  mongoose.models.DeviceSession ||
  mongoose.model<IDeviceSession>('DeviceSession', DeviceSessionSchema);
