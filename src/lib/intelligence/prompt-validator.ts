import { IPromptManifest } from '@/models/PromptRelease';

export interface PromptValidationResult {
  isValid: boolean;
  qualityScore: number;
  optimizationScore: number;
  suggestions: string[];
  errors: string[];
  warnings: string[];
}

export class PromptValidator {
  /**
   * Analyzes a prompt manifest for quality, logic flaws, and missing variables.
   */
  static validateManifest(manifest: Partial<IPromptManifest>): PromptValidationResult {
    const result: PromptValidationResult = {
      isValid: true,
      qualityScore: 100,
      optimizationScore: 100,
      suggestions: [],
      errors: [],
      warnings: [],
    };

    // 1. Basic Type Checking
    if (manifest.type === 'PROMPT') {
      if (!manifest.user && !manifest.system) {
        result.errors.push('Prompt must contain at least a system or user string.');
        result.isValid = false;
        result.qualityScore -= 50;
      }

      // Check for variables declared but not used
      const combinedText = `${manifest.system || ''} ${manifest.user || ''}`;
      manifest.variables?.forEach((v) => {
        if (!combinedText.includes(`{{${v.name}}}`)) {
          result.warnings.push(
            `Variable '{{${v.name}}}' is declared but not used in the prompt text.`
          );
          result.optimizationScore -= 5;
        }
      });

      // Check for missing variables
      const regex = /{{(.*?)}}/g;
      let match;
      while ((match = regex.exec(combinedText)) !== null) {
        const varName = match[1].trim();
        if (!manifest.variables?.find((v) => v.name === varName)) {
          result.errors.push(
            `Variable '{{${varName}}}' is used in the prompt but not declared in the variables array.`
          );
          result.isValid = false;
          result.qualityScore -= 20;
        }
      }
    }

    // 2. Workflow Validation
    if (manifest.type === 'WORKFLOW') {
      if (!manifest.nodes || manifest.nodes.length === 0) {
        result.errors.push('Workflow must contain at least one node.');
        result.isValid = false;
        result.qualityScore -= 50;
      }

      // Check for cycle/infinite loop risk (mock)
      const hasCondition = manifest.nodes?.some((n) => n.type === 'CONDITION');
      if (hasCondition) {
        result.suggestions.push(
          'Workflow contains condition nodes. Ensure you have defined a strict max-iteration limit to prevent infinite loops.'
        );
      }
    }

    // 3. Optimization Rules
    if (manifest.hyperparameters?.temperature !== undefined) {
      if (manifest.hyperparameters.temperature > 1.5) {
        result.warnings.push('Temperature is very high. This increases hallucination risk.');
        result.optimizationScore -= 10;
        result.qualityScore -= 5;
      }
    }

    if (!manifest.outputFormat || manifest.outputFormat === 'Text') {
      result.suggestions.push(
        'Consider defining a JSON Schema output format for more predictable and programmable results.'
      );
      result.optimizationScore -= 10;
    }

    // Cap scores
    result.qualityScore = Math.max(0, result.qualityScore);
    result.optimizationScore = Math.max(0, result.optimizationScore);

    return result;
  }
}
