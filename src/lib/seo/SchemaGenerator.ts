/**
 * Utility class to generate structured JSON-LD data for Google Search.
 */
export class SchemaGenerator {
  /**
   * Generates a SoftwareApplication schema for a Tool Profile Page.
   */
  static generateSoftwareApplication(tool: any): Record<string, any> {
    return {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: tool.title,
      description: tool.description,
      applicationCategory: tool.type,
      url: tool.url,
      image: tool.image,
      offers: {
        '@type': 'Offer',
        price: tool.pricing === 'Free' ? '0' : undefined,
        priceCurrency: 'USD',
      },
      aggregateRating: tool.qualityScore
        ? {
            '@type': 'AggregateRating',
            ratingValue: (tool.qualityScore / 20).toFixed(1), // Normalize 100 to 5.0
            reviewCount: tool.popularity || 1, // Fallback to popularity as a proxy if review count is missing
          }
        : undefined,
    };
  }

  /**
   * Generates a BreadcrumbList schema.
   */
  static generateBreadcrumbs(paths: { name: string; url: string }[]): Record<string, any> {
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: paths.map((path, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: path.name,
        item: `https://toolhive.com${path.url}`,
      })),
    };
  }

  /**
   * Generates FAQPage schema from discussion Q&A or static FAQs.
   */
  static generateFAQ(qnas: { question: string; answer: string }[]): Record<string, any> {
    if (!qnas || qnas.length === 0) return {};

    return {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: qnas.map((qna) => ({
        '@type': 'Question',
        name: qna.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: qna.answer,
        },
      })),
    };
  }
}
