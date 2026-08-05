import { ProviderFactory } from '@/lib/ai/ProviderFactory';
import { AutomationWorkflow } from '@/models/Workflow';
import { StructuredLogger } from '@/lib/observability/logger';

export class WorkflowEngine {
  private logger = new StructuredLogger('WorkflowEngine');

  async generateWorkflow(inputs: any, userId?: string): Promise<string> {
    const startTime = Date.now();

    const systemPrompt = `
      You are an expert Automation & Workflow Architect (similar to an n8n or Zapier engineer). 
      Your goal is to design an automated workflow based on the user's prompt.
      
      You must return your response as a STRICT JSON object representing nodes and edges for a visual graph (like React Flow), matching this interface:
      {
        "title": "A catchy name for this workflow",
        "description": "High level summary",
        "nodes": [
          { "id": "node-1", "type": "trigger", "label": "On Webhook", "toolName": "Stripe", "description": "Payment Received" },
          { "id": "node-2", "type": "action", "label": "Send Email", "toolName": "Resend", "description": "Send receipt" }
        ],
        "edges": [
          { "id": "edge-1", "source": "node-1", "target": "node-2", "label": "Success" }
        ],
        "summary": "Step by step execution summary",
        "yamlExport": "# Pseudo code YAML representing this automation..."
      }
      
      Guidelines:
      - 'type' must be one of: 'trigger', 'action', 'condition'
      - Make sure 'source' and 'target' in edges match the 'id's of the nodes.
    `;

    const userPrompt = `
      Design an automated workflow for the following scenario:
      ${JSON.stringify(inputs, null, 2)}
    `;

    try {
      const provider = ProviderFactory.getProvider('REASONING');
      const response = await provider.generateResponse(systemPrompt, userPrompt);

      let parsedJson: any;
      try {
        const startIndex = response.indexOf('{');
        const endIndex = response.lastIndexOf('}');
        if (startIndex === -1 || endIndex === -1) throw new Error('No JSON object found');
        const cleanJsonStr = response.substring(startIndex, endIndex + 1);
        parsedJson = JSON.parse(cleanJsonStr);
      } catch (e) {
        throw new Error('LLM failed to return valid JSON');
      }

      const newWorkflow = new AutomationWorkflow({
        userId,
        title: parsedJson.title,
        description: parsedJson.description,
        inputs,
        nodes: parsedJson.nodes,
        edges: parsedJson.edges,
        summary: parsedJson.summary,
        yamlExport: parsedJson.yamlExport,
      });

      await newWorkflow.save();
      this.logger.info(`Generated Workflow ${newWorkflow._id} in ${Date.now() - startTime}ms`);

      return newWorkflow._id.toString();
    } catch (error) {
      this.logger.error('Failed to generate Workflow', error);
      throw error;
    }
  }
}
