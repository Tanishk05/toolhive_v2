import { ProviderFactory } from '@/lib/ai/ProviderFactory';
import { MigrationPlan } from '@/models/MigrationPlan';
import { StructuredLogger } from '@/lib/observability/logger';

export class MigrationEngine {
  private logger = new StructuredLogger('MigrationEngine');

  async generateMigrationPlan(inputs: any, userId?: string): Promise<string> {
    const startTime = Date.now();

    const systemPrompt = `
      You are an Enterprise Cloud Architect specializing in system migrations.
      Your goal is to generate a comprehensive, zero-downtime migration roadmap from the source tech to the destination tech.
      
      You must return your response as a STRICT JSON object that matches the following interface:
      {
        "title": "Migration: Source to Destination",
        "executiveSummary": "High level strategic summary",
        "phases": [
          {
            "phase": 1,
            "title": "Assessment & Audit",
            "description": "What to do in this phase",
            "duration": "2 weeks",
            "tasks": ["Task 1", "Task 2"],
            "risks": ["Risk 1"]
          }
        ],
        "estimatedTotalTime": "3 months",
        "criticalRisks": ["Data loss", "Downtime"]
      }
    `;

    const userPrompt = `
      Generate a migration plan with the following constraints:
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

      const newPlan = new MigrationPlan({
        userId,
        title: parsedJson.title,
        inputs,
        executiveSummary: parsedJson.executiveSummary,
        phases: parsedJson.phases,
        estimatedTotalTime: parsedJson.estimatedTotalTime,
        criticalRisks: parsedJson.criticalRisks,
      });

      await newPlan.save();
      this.logger.info(`Generated Migration Plan ${newPlan._id} in ${Date.now() - startTime}ms`);

      return newPlan._id.toString();
    } catch (error) {
      this.logger.error('Failed to generate Migration Plan', error);
      throw error;
    }
  }
}
