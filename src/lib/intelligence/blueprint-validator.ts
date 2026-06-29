import { IBlueprintRelease } from '@/models/BlueprintRelease';

export interface ValidationResult {
  isValid: boolean;
  score: number;
  dependencies: string[];
  compatibility: string[];
  errors: string[];
  warnings: string[];
}

export class BlueprintValidator {
  /**
   * Parses the blueprint graph to extract dependencies, validate logic, and score execution readiness.
   */
  static validateRelease(release: Partial<IBlueprintRelease>): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      score: 100,
      dependencies: [],
      compatibility: [],
      errors: [],
      warnings: [],
    };

    if (!release.nodes || release.nodes.length === 0) {
      result.isValid = false;
      result.score = 0;
      result.errors.push('Blueprint contains no nodes.');
      return result;
    }

    const nodeTypes = new Set(release.nodes.map((n) => n.type));

    // 1. Dependency Extraction
    release.nodes.forEach((node) => {
      if (node.type === 'LLM' && node.data?.model) {
        result.dependencies.push(`MODEL:${node.data.model}`);
      }
      if (node.type === 'MCP_SERVER' && node.data?.serverName) {
        result.dependencies.push(`MCP:${node.data.serverName}`);
      }
      if (node.type === 'API' && node.data?.endpoint) {
        result.dependencies.push(`API:${node.data.endpoint}`);
      }
    });

    // Deduplicate
    result.dependencies = Array.from(new Set(result.dependencies));

    // 2. Compatibility Matrix detection
    // E.g., if there's no complex looping, it's easily compatible with simpler frameworks.
    result.compatibility.push('Custom'); // Always compatible with custom runners

    if (nodeTypes.has('MCP_SERVER')) {
      result.compatibility.push('LangGraph');
      result.compatibility.push('CrewAI');
      // OpenHands supports MCP heavily
      result.compatibility.push('OpenHands');
    } else {
      // Basic LLM + Tool flow is compatible with almost everything
      result.compatibility.push('AutoGen');
      result.compatibility.push('Mastra');
      result.compatibility.push('PydanticAI');
    }

    // Deduplicate
    result.compatibility = Array.from(new Set(result.compatibility));

    // 3. Structural Validation
    // Check for unconnected target handles
    const edgeTargets = new Set(release.edges?.map((e) => e.target) || []);

    release.nodes.forEach((node) => {
      // If it's not a trigger, it should probably be the target of an edge
      if (node.type !== 'TRIGGER' && !edgeTargets.has(node.id)) {
        result.warnings.push(`Node ${node.id} (${node.type}) is unreachable (no incoming edges).`);
        result.score -= 5;
      }

      // Check for missing configs
      if (node.type === 'LLM' && !node.data?.model) {
        result.errors.push(`LLM Node ${node.id} is missing a model configuration.`);
        result.isValid = false;
        result.score -= 20;
      }
    });

    // Cap score
    result.score = Math.max(0, result.score);

    return result;
  }
}
