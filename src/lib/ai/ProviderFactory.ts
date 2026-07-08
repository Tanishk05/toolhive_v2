/**
 * Interface defining the standard contract for an LLM Provider in ToolHive.
 * This ensures we can swap between OpenAI, Anthropic, or local open-weight models without refactoring the Copilot architecture.
 */
export interface ModelProvider {
  /**
   * Generates a text response based on a system prompt and user query.
   * Can be configured to stream or return a single string.
   */
  generateResponse(
    systemPrompt: string,
    userQuery: string,
    options?: { stream?: boolean }
  ): Promise<any>;
}

export type ProviderCapabilities = 'REASONING' | 'FAST_STREAMING' | 'CHEAP';

/**
 * Factory class to instantiate and orchestrate multiple model providers.
 */
export class ProviderFactory {
  /**
   * Returns the best model provider based on the required capability.
   * In a real implementation, this would instantiate actual SDK clients (e.g. OpenAI).
   * For this architectural phase, we return a mock provider that adheres to the contract.
   */
  static getProvider(capability: ProviderCapabilities): ModelProvider {
    // Determine which model to use based on configuration or capability
    // e.g., if (capability === 'REASONING') return new AnthropicProvider();

    // Mock Provider Implementation for architectural validation
    return new MockProvider();
  }
}

/**
 * Mock implementation of a ModelProvider for architectural testing.
 */
class MockProvider implements ModelProvider {
  async generateResponse(
    systemPrompt: string,
    userQuery: string,
    options?: { stream?: boolean }
  ): Promise<any> {
    if (options?.stream) {
      // Return a mock readable stream
      return new ReadableStream({
        start(controller) {
          controller.enqueue(
            new TextEncoder().encode('This is a streamed response from the Copilot.')
          );
          controller.close();
        },
      });
    }
    return JSON.stringify({
      title: 'ToolHive Pro Architecture',
      recommendedStack: [
        {
          role: 'Frontend',
          toolName: 'Next.js',
          reasoning: 'Best in class React framework.',
          alternatives: ['Remix'],
        },
        {
          role: 'Backend',
          toolName: 'Node.js',
          reasoning: 'High performance and matches frontend language.',
          alternatives: ['Go'],
        },
        {
          role: 'Database',
          toolName: 'PostgreSQL',
          reasoning: 'Reliable relational database.',
          alternatives: ['MySQL'],
        },
      ],
      estimatedMonthlyCost: {
        min: 50,
        max: 200,
        currency: 'USD',
        notes: 'Based on standard managed services.',
      },
      pros: ['High developer velocity', 'Excellent community support'],
      cons: ['Can be complex to scale initially'],
      tradeOffs: ['Sacrificing some control for speed of development'],
      migrationDifficulty: 'MEDIUM',
      implementationRoadmap: [
        { phase: 'Setup', description: 'Initialize repository and CI/CD', estimatedWeeks: 1 },
        { phase: 'Development', description: 'Build core features', estimatedWeeks: 4 },
      ],
    });
  }
}
