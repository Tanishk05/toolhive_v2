import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IStackTool {
  role: string; // e.g., 'LLM', 'Vector DB', 'Frontend'
  toolName: string;
  entityId?: mongoose.Types.ObjectId; // Link to EntityIndex if it exists
  reasoning: string;
  alternatives: string[];
}

export interface IAIStack extends Document {
  userId?: string;
  title: string;
  isPublic: boolean;

  // Inputs
  inputs: {
    businessType: string;
    industry: string;
    budget: string;
    teamSize: string;
    techExpertise: string;
    deploymentPreference: string;
    cloudPreference: string;
    complianceRequirements: string[];
    expectedUsers: string;
    preferredLanguages: string[];
    currentStack: string[];
    expectedTraffic: string;
    expectedAiWorkload: string;
    desiredAiCapabilities: string[];
  };

  // Generated Outputs
  recommendedStack: IStackTool[];

  estimatedMonthlyCost: {
    min: number;
    max: number;
    currency: string;
    notes: string;
  };

  pros: string[];
  cons: string[];
  tradeOffs: string[];
  migrationDifficulty: 'EASY' | 'MEDIUM' | 'HARD';

  implementationRoadmap: {
    phase: string;
    description: string;
    estimatedWeeks: number;
  }[];

  createdAt: Date;
  updatedAt: Date;
}

const StackToolSchema = new Schema<IStackTool>({
  role: { type: String, required: true },
  toolName: { type: String, required: true },
  entityId: { type: Schema.Types.ObjectId, ref: 'EntityIndex' },
  reasoning: { type: String, required: true },
  alternatives: [{ type: String }],
});

const AIStackSchema = new Schema<IAIStack>(
  {
    userId: { type: String, index: true },
    title: { type: String, required: true },
    isPublic: { type: Boolean, default: false },

    inputs: {
      businessType: String,
      industry: String,
      budget: String,
      teamSize: String,
      techExpertise: String,
      deploymentPreference: String,
      cloudPreference: String,
      complianceRequirements: [String],
      expectedUsers: String,
      preferredLanguages: [String],
      currentStack: [String],
      expectedTraffic: String,
      expectedAiWorkload: String,
      desiredAiCapabilities: [String],
    },

    recommendedStack: [StackToolSchema],

    estimatedMonthlyCost: {
      min: Number,
      max: Number,
      currency: { type: String, default: 'USD' },
      notes: String,
    },

    pros: [String],
    cons: [String],
    tradeOffs: [String],
    migrationDifficulty: { type: String, enum: ['EASY', 'MEDIUM', 'HARD'] },

    implementationRoadmap: [
      {
        phase: String,
        description: String,
        estimatedWeeks: Number,
      },
    ],
  },
  { timestamps: true }
);

export const AIStack: Model<IAIStack> =
  mongoose.models.AIStack || mongoose.model<IAIStack>('AIStack', AIStackSchema);
