import { EntityIndex } from '@/models/EntityIndex';
import { ProviderFactory } from './ProviderFactory';
import { StructuredLogger } from '../observability/logger';

export interface RAGResponse {
  answer: string | ReadableStream;
  citations: { entityId: string; title: string; slug: string }[];
  latencyMs: number;
}

/**
 * Core Retrieval-Augmented Generation Pipeline for ToolHive.
 * Orchestrates Intent Analysis, Knowledge Retrieval, and Prompt Generation.
 */
export class ToolHiveRAG {
  private logger = new StructuredLogger('ToolHiveRAG');

  /**
   * Processes a natural language query, retrieves relevant structured data, and generates a grounded response.
   */
  async processQuery(query: string, options?: { stream?: boolean }): Promise<RAGResponse> {
    const startTime = Date.now();

    // Step 1: Analyze Intent (In production, this would be a fast classifier model)
    const intent = this.analyzeIntent(query);

    // Step 2: Retrieve Structured Knowledge
    const context = await this.retrieveKnowledge(query, intent);

    // Step 3: Orchestrate Prompt
    const systemPrompt = this.buildSystemPrompt(context);

    // Step 4: Generation
    const provider = ProviderFactory.getProvider('REASONING');
    const answer = await provider.generateResponse(systemPrompt, query, {
      stream: options?.stream,
    });

    // Extract citations from the retrieved context
    const citations = context.map((c) => ({
      entityId: c._id.toString(),
      title: c.title,
      slug: c.slug,
    }));

    const latencyMs = Date.now() - startTime;
    this.logger.info(`RAG Query processed in ${latencyMs}ms with ${citations.length} citations.`);

    return { answer, citations, latencyMs };
  }

  /**
   * Simple intent analyzer to determine the retrieval strategy.
   */
  private analyzeIntent(query: string): 'COMPARISON' | 'DISCOVERY' | 'GENERAL' {
    const q = query.toLowerCase();
    if (q.includes('vs') || q.includes('compare') || q.includes('difference')) {
      return 'COMPARISON';
    }
    if (
      q.includes('recommend') ||
      q.includes('best') ||
      q.includes('find') ||
      q.includes('alternative')
    ) {
      return 'DISCOVERY';
    }
    return 'GENERAL';
  }

  /**
   * Retrieves relevant structured data from MongoDB based on the query and intent.
   */
  private async retrieveKnowledge(query: string, intent: string): Promise<any[]> {
    // In a full implementation, this would use Atlas Vector Search alongside text search.
    // For this architectural phase, we simulate a text search against the EntityIndex.
    try {
      const results = await EntityIndex.find({ $text: { $search: query } })
        .select('title slug description tags type pricing popularity qualityScore')
        .limit(5)
        .lean()
        .exec();

      return results;
    } catch (error) {
      this.logger.error('Knowledge Retrieval failed', error);
      return [];
    }
  }

  /**
   * Constructs the strict system prompt enforcing RAG grounding.
   */
  private buildSystemPrompt(context: any[]): string {
    return `
      You are the ToolHive AI Copilot, the world's most intelligent software discovery assistant.
      
      Your mission is to help users discover, compare, and implement software tools.
      
      CRITICAL RULES:
      1. You must base your answers STRICTLY on the provided "ToolHive Knowledge Graph Context" payload below.
      2. Do NOT hallucinate features, pricing, or integrations that are not present in the context.
      3. If the context does not contain enough information to answer the question, clearly state "I do not have enough data to answer that accurately."
      4. Always provide reasoning for your recommendations (e.g. "Tool A is better because it has higher popularity and supports X tag").
      
      =========================================
      TOOLHIVE KNOWLEDGE GRAPH CONTEXT:
      ${JSON.stringify(context, null, 2)}
      =========================================
    `;
  }
}
