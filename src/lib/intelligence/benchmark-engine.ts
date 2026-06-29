export interface BenchmarkResult {
  metric: string;
  value: number;
  context?: string;
}

export class BenchmarkEngine {
  /**
   * A reusable system to aggregate, normalize, and score benchmarks
   * for Models and APIs.
   */
  static normalizeScores(rawBenchmarks: BenchmarkResult[]): {
    normalizedScore: number;
    categories: Record<string, number>;
  } {
    // In reality, this would map raw scores (e.g. MMLU 88.5) to a 0-100 normalized platform score.
    const categories: Record<string, number> = {};
    let total = 0;

    rawBenchmarks.forEach((b) => {
      categories[b.metric] = b.value;
      total += b.value;
    });

    return {
      normalizedScore: rawBenchmarks.length > 0 ? Math.round(total / rawBenchmarks.length) : 0,
      categories,
    };
  }
}
