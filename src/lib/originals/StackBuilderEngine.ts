import { ProviderFactory } from '@/lib/ai/ProviderFactory';
import { EntityIndex } from '@/models/EntityIndex';
import { AIStack, IAIStack } from '@/models/AIStack';
import { StructuredLogger } from '@/lib/observability/logger';

export class StackBuilderEngine {
  private logger = new StructuredLogger('StackBuilderEngine');

  /**
   * Generates a comprehensive AI Stack based on user inputs.
   */
  async generateStack(inputs: any, userId?: string): Promise<string> {
    const startTime = Date.now();

    // 1. Context Retrieval (Fetching known tools from EntityIndex for grounding)
    // We fetch top tools in major categories to ground the LLM
    const topTools = await EntityIndex.find({
      type: { $in: ['LLM', 'VECTOR_DB', 'FRAMEWORK', 'CLOUD_PROVIDER'] },
    })
      .select('title type description tags pricing popularity')
      .limit(50)
      .lean()
      .exec();

    // 2. Prompt Orchestration
    const systemPrompt = `
      You are the ToolHive AI Stack Architect. Your goal is to design a complete, production-ready AI technology stack based on the user's requirements.
      
      You must return your response as a STRICT JSON object that matches the following interface:
      {
        "title": "A catchy name for this stack",
        "recommendedStack": [
          { "role": "LLM", "toolName": "Name", "reasoning": "Why?", "alternatives": ["Alt1"] }
        ],
        "estimatedMonthlyCost": { "min": 0, "max": 100, "currency": "USD", "notes": "Explanation" },
        "pros": ["Pro 1"],
        "cons": ["Con 1"],
        "tradeOffs": ["Trade-off 1"],
        "migrationDifficulty": "EASY" | "MEDIUM" | "HARD",
        "implementationRoadmap": [
          { "phase": "Phase 1", "description": "Do this", "estimatedWeeks": 2 }
        ]
      }
      
      Base your recommendations on the following ToolHive Context Data when possible:
      ${JSON.stringify(topTools)}
    `;

    const userPrompt = `
      Design an AI Stack with the following requirements:
      ${JSON.stringify(inputs, null, 2)}
    `;

    try {
      // 3. Execution
      const provider = ProviderFactory.getProvider('REASONING');
      const response = await provider.generateResponse(systemPrompt, userPrompt);

      let parsedJson: any;
      try {
        const startIndex = response.indexOf('{');
        const endIndex = response.lastIndexOf('}');

        if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
          throw new Error('No JSON object found in response');
        }

        const cleanJsonStr = response.substring(startIndex, endIndex + 1);
        parsedJson = JSON.parse(cleanJsonStr);
      } catch (parseError) {
        this.logger.error('Failed to parse LLM JSON response', parseError);
        throw new Error('LLM failed to return valid JSON');
      }

      // 4. Graph Mapping
      // Attempt to map recommended tools back to their actual EntityIndex IDs
      for (const item of parsedJson.recommendedStack) {
        const entity = await EntityIndex.findOne({ title: new RegExp(`^${item.toolName}$`, 'i') })
          .select('_id')
          .lean()
          .exec();
        if (entity) {
          item.entityId = entity._id;
        }
      }

      // 5. Persistence
      const newStack = new AIStack({
        userId,
        title: parsedJson.title,
        inputs,
        recommendedStack: parsedJson.recommendedStack,
        estimatedMonthlyCost: parsedJson.estimatedMonthlyCost,
        pros: parsedJson.pros,
        cons: parsedJson.cons,
        tradeOffs: parsedJson.tradeOffs,
        migrationDifficulty: parsedJson.migrationDifficulty,
        implementationRoadmap: parsedJson.implementationRoadmap,
      });

      await newStack.save();

      this.logger.info(`Generated AI Stack ${newStack._id} in ${Date.now() - startTime}ms`);

      return newStack._id.toString();
    } catch (error) {
      this.logger.error('Failed to generate AI Stack', error);
      throw error;
    }
  }
}
