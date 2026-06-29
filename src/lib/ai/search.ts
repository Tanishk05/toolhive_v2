import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from 'process';

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY || '');

/**
 * Generates embeddings for semantic search using Google's text-embedding model.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  if (!env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY not set. Returning empty embedding.');
    return [];
  }

  const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });
  const result = await model.embedContent(text);
  return result.embedding.values;
}

/**
 * Perform a semantic search by generating the query embedding and comparing it
 * against a vector store (e.g., MongoDB Atlas Vector Search or Pinecone).
 */
export async function semanticSearch(query: string) {
  const queryEmbedding = await generateEmbedding(query);

  // Implementation note:
  // In production, query the MongoDB Atlas Vector Search index here:
  // db.collection.aggregate([
  //   { $vectorSearch: { queryVector: queryEmbedding, path: "embedding", numCandidates: 100, limit: 5 } }
  // ])

  console.log(
    `[Semantic Search] Generated embedding for query: "${query}" (length: ${queryEmbedding.length})`
  );
  return [];
}
