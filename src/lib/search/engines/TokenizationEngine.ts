/**
 * Normalizes and tokenizes strings for search indexing and querying.
 */
export class TokenizationEngine {
  /**
   * Generates a flat array of search tokens from a text block.
   */
  static tokenize(text: string): string[] {
    if (!text) return [];

    let processedText = text;

    // 1. Convert to lowercase
    processedText = processedText.toLowerCase();

    // 2. Remove accents/diacritics
    processedText = processedText.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    // 3. Split camelCase (e.g., ChatGPT -> chat, gpt, chatgpt)
    // We add a space before uppercase letters, then lowercase the result to capture parts,
    // but we also keep the original compound word.
    const splitCamelCase = text.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();

    // Combine original modified text and split camelCase text
    const combinedText = `${processedText} ${splitCamelCase}`;

    // 4. Split by non-alphanumeric characters (spaces, punctuation)
    const rawTokens = combinedText.split(/[^a-z0-9]+/);

    // 5. Filter out empty tokens and single character tokens (unless it's a number or specific letter like 'C' in C++)
    const validTokens = rawTokens.filter((token) => token.length > 1 || /^[0-9cxr]$/i.test(token));

    // 6. Deduplicate
    return [...new Set(validTokens)];
  }

  /**
   * Generates tokens specifically for autocomplete (prefix matching).
   * Generates progressive prefixes of words. e.g. "chat" -> "c", "ch", "cha", "chat"
   */
  static generateAutocompleteTokens(text: string): string[] {
    if (!text) return [];

    const words = this.tokenize(text);
    const prefixes = new Set<string>();

    for (const word of words) {
      let prefix = '';
      for (const char of word) {
        prefix += char;
        if (prefix.length >= 2) {
          // Only index prefixes of length 2 or more
          prefixes.add(prefix);
        }
      }
    }

    return Array.from(prefixes);
  }
}
