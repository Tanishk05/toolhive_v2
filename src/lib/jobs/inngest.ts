import { Inngest } from 'inngest';

// Create a client to send and receive events
export const inngest = new Inngest({ id: 'toolhive-backend' });

// Inngest Event Types (for type safety across the app)
export type Events = {
  'tool.created': {
    data: {
      toolId: string;
      userId: string;
    };
  };
  'workflow.created': {
    data: {
      workflowId: string;
      userId: string;
    };
  };
  'analytics.aggregate': {
    data: {};
  };
  'email.send_welcome': {
    data: {
      email: string;
      name: string;
    };
  };
};
