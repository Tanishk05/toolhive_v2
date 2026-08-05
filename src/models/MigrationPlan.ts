import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMigrationPhase {
  phase: number;
  title: string;
  description: string;
  duration: string;
  tasks: string[];
  risks: string[];
}

export interface IMigrationPlan extends Document {
  userId?: string;
  title: string;
  isPublic: boolean;

  inputs: {
    sourceTech: string;
    destinationTech: string;
    dataVolume: string;
    downtimeTolerance: string;
    teamSize: string;
  };

  executiveSummary: string;
  phases: IMigrationPhase[];

  estimatedTotalTime: string;
  criticalRisks: string[];

  createdAt: Date;
  updatedAt: Date;
}

const MigrationPhaseSchema = new Schema<IMigrationPhase>({
  phase: { type: Number, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  duration: { type: String, required: true },
  tasks: [{ type: String }],
  risks: [{ type: String }],
});

const MigrationPlanSchema = new Schema<IMigrationPlan>(
  {
    userId: { type: String, index: true },
    title: { type: String, required: true },
    isPublic: { type: Boolean, default: false },

    inputs: {
      sourceTech: String,
      destinationTech: String,
      dataVolume: String,
      downtimeTolerance: String,
      teamSize: String,
    },

    executiveSummary: { type: String, required: true },
    phases: [MigrationPhaseSchema],

    estimatedTotalTime: { type: String, required: true },
    criticalRisks: [{ type: String }],
  },
  { timestamps: true }
);

export const MigrationPlan: Model<IMigrationPlan> =
  mongoose.models.MigrationPlan ||
  mongoose.model<IMigrationPlan>('MigrationPlan', MigrationPlanSchema);
