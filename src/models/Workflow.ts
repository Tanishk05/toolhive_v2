import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IWorkflowNode {
  id: string;
  type: string; // 'trigger', 'action', 'condition'
  label: string;
  toolName?: string;
  description: string;
  config?: any;
}

export interface IWorkflowEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface IAutomationWorkflow extends Document {
  userId?: string;
  title: string;
  description: string;
  isPublic: boolean;

  inputs: {
    goal: string;
    trigger: string;
    complexity: string;
  };

  nodes: IWorkflowNode[];
  edges: IWorkflowEdge[];

  summary: string;
  yamlExport?: string;

  createdAt: Date;
  updatedAt: Date;
}

const WorkflowNodeSchema = new Schema<IWorkflowNode>({
  id: { type: String, required: true },
  type: { type: String, required: true },
  label: { type: String, required: true },
  toolName: { type: String },
  description: { type: String },
  config: { type: Schema.Types.Mixed },
});

const WorkflowEdgeSchema = new Schema<IWorkflowEdge>({
  id: { type: String, required: true },
  source: { type: String, required: true },
  target: { type: String, required: true },
  label: { type: String },
});

const AutomationWorkflowSchema = new Schema<IAutomationWorkflow>(
  {
    userId: { type: String, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    isPublic: { type: Boolean, default: false },

    inputs: {
      goal: String,
      trigger: String,
      complexity: String,
    },

    nodes: [WorkflowNodeSchema],
    edges: [WorkflowEdgeSchema],

    summary: String,
    yamlExport: String,
  },
  { timestamps: true }
);

export const AutomationWorkflow: Model<IAutomationWorkflow> =
  mongoose.models.AutomationWorkflow ||
  mongoose.model<IAutomationWorkflow>('AutomationWorkflow', AutomationWorkflowSchema);
