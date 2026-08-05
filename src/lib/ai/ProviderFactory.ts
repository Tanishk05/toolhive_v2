import { google } from '@ai-sdk/google';
import { streamText, generateText } from 'ai';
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

export class ProviderFactory {
  static getProvider(capability: ProviderCapabilities): ModelProvider {
    return new GeminiAiProvider();
  }
}

class GeminiAiProvider implements ModelProvider {
  async generateResponse(
    systemPrompt: string,
    userQuery: string,
    options?: { stream?: boolean }
  ): Promise<any> {
    const model = google('gemini-1.5-pro');

    if (options?.stream) {
      const result = await streamText({
        model,
        system: systemPrompt,
        prompt: userQuery,
      });
      return result.textStream;
    }

    const result = await generateText({
      model,
      system: systemPrompt,
      prompt: userQuery,
    });

    return result.text;
  }
}
