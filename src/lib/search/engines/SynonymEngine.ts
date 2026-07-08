/**
 * Manages synonym expansion for search queries and indexing.
 */
export class SynonymEngine {
  // Simple in-memory dictionary. In production, this would be backed by a DB or Cache.
  private static dictionary: Map<string, string[]> = new Map([
    ['ai', ['artificial intelligence', 'machine learning', 'ml']],
    ['llm', ['large language model', 'gpt', 'generative ai']],
    ['js', ['javascript', 'ecmascript']],
    ['ts', ['typescript']],
    ['chat gpt', ['chatgpt', 'openai chatgpt', 'gpt']],
    ['nlp', ['natural language processing']],
    ['genai', ['generative ai', 'gen-ai']],
    ['ui', ['user interface', 'frontend']],
    ['ux', ['user experience']],
  ]);

  /**
   * Expands an array of tokens to include their synonyms.
   */
  static expandTokens(tokens: string[]): string[] {
    const expanded = new Set<string>(tokens);

    for (const token of tokens) {
      const synonyms = this.dictionary.get(token);
      if (synonyms) {
        synonyms.forEach((syn) => {
          // Tokenize the synonym itself just in case it's a multi-word phrase
          const synTokens = syn.split(' ');
          synTokens.forEach((t) => expanded.add(t));
          expanded.add(syn); // Also add the full phrase
        });
      }
    }

    return Array.from(expanded);
  }

  /**
   * Replaces known variations with a canonical token.
   * e.g. "artificial intelligence" -> "ai"
   * (Simplified implementation, usually requires NLP or robust dictionary)
   */
  static applyCanonical(text: string): string {
    let canonicalText = text.toLowerCase();

    // Reverse lookup (inefficient for large dicts, but fine for proof of concept)
    for (const [canonical, synonyms] of this.dictionary.entries()) {
      for (const syn of synonyms) {
        if (canonicalText.includes(syn)) {
          // Replace synonym with canonical term, but keep synonym for searchability
          canonicalText = canonicalText.replace(
            new RegExp(`\\b${syn}\\b`, 'g'),
            `${canonical} ${syn}`
          );
        }
      }
    }

    return canonicalText;
  }
}
