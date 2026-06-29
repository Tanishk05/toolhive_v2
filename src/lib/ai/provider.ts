// src/lib/ai/provider.ts

import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Generic interface for LLM providers.
 */
export interface LLMProvider {
  /**
   * Human readable name of the provider (e.g., "Gemini").
   */
  name: string;
  /**
   * Generate a response from the LLM given a prompt.
   */
  generate(prompt: string): Promise<string>;
}

/**
 * Gemini implementation using @google/generative-ai.
 * Uses the model "gemini-1.5-pro" by default.
 */
export class GeminiProvider implements LLMProvider {
  public name = 'Gemini';
  private genAI: GoogleGenerativeAI;
  private model: any; // type from library

  constructor(apiKey: string, modelName = 'gemini-1.5-pro') {
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is required for GeminiProvider');
    }
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: modelName });
  }

  async generate(prompt: string): Promise<string> {
    const result = await this.model.generateContent(prompt);
    // The response object shape may vary; we safely extract text.
    const response = await result.response;
    return response?.text?.() ?? '';
  }
}
