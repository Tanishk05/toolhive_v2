import { IModelManifest } from '@/models/ModelRelease';

export interface ModelValidationResult {
  isValid: boolean;
  documentationScore: number;
  compatibilityScore: number;
  overallScore: number;
  errors: string[];
  warnings: string[];
}

export class ModelValidator {
  /**
   * Analyzes a model manifest for completeness and capabilities.
   */
  static validateManifest(
    manifest: Partial<IModelManifest>,
    readmeLength: number = 0
  ): ModelValidationResult {
    const result: ModelValidationResult = {
      isValid: true,
      documentationScore: 100,
      compatibilityScore: 100,
      overallScore: 100,
      errors: [],
      warnings: [],
    };

    if (!manifest.contextWindow) {
      result.warnings.push(
        'Context window size is not defined. This is a critical metric for developers.'
      );
      result.overallScore -= 10;
    }

    if (!manifest.pricing) {
      result.warnings.push('Pricing metadata is missing.');
      result.overallScore -= 5;
    }

    if (manifest.features && !manifest.features.streaming) {
      result.warnings.push(
        'Model does not declare streaming support. Most modern agents expect streaming.'
      );
      result.compatibilityScore -= 20;
    }

    if (manifest.features && !manifest.features.functionCalling) {
      result.warnings.push(
        'Model does not support function calling. It cannot be easily used with MCP or Agents.'
      );
      result.compatibilityScore -= 30;
    }

    if (readmeLength < 300) {
      result.warnings.push('Documentation is too sparse.');
      result.documentationScore -= 40;
    }

    result.compatibilityScore = Math.max(0, result.compatibilityScore);
    result.documentationScore = Math.max(0, result.documentationScore);
    result.overallScore = Math.round(
      (result.compatibilityScore + result.documentationScore + result.overallScore) / 3
    );

    return result;
  }
}
