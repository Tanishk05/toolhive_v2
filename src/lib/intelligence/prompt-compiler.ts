import { IPromptManifest } from '@/models/PromptRelease';

/**
 * Phase 13.4.1 Preparation
 * The PromptCompiler takes the generic, polymorphic IPromptManifest and compiles it
 * into a standard Execution Graph.
 * A simple Text prompt becomes a 1-node graph. A complex Workflow remains a multi-node graph.
 */
export class PromptCompiler {
  static compileToExecutionManifest(manifest: Partial<IPromptManifest>): Record<string, any> {
    const executionGraph = {
      nodes: [] as any[],
      edges: [] as any[],
      runtimeRequirements: {
        models: manifest.modelCompatibility || [],
        mcps: manifest.mcpDependencies || [],
        apis: manifest.apiDependencies || [],
      },
      inputVariables: manifest.variables || [],
      outputFormat: manifest.outputFormat || 'Text',
      jsonSchema: manifest.jsonSchema,
      hyperparameters: manifest.hyperparameters || {},
    };

    if (manifest.type === 'PROMPT' || manifest.type === 'TEMPLATE') {
      // Compile a simple prompt into a standard execution node
      executionGraph.nodes.push({
        id: 'node_1_llm',
        type: 'LLM',
        data: {
          system: manifest.system,
          user: manifest.user,
        },
      });
    } else if (manifest.type === 'WORKFLOW') {
      // Just pass through the workflow nodes and edges
      executionGraph.nodes = manifest.nodes || [];
      executionGraph.edges = manifest.edges || [];
    } else if (manifest.type === 'PACK') {
      // A pack is a collection. Execution manifest might be an array of graphs or empty if not executable directly.
      executionGraph.nodes.push({
        id: 'node_1_pack',
        type: 'PACK_CONTAINER',
        data: { notice: 'Prompt Packs are collections, not directly executable nodes.' },
      });
    }

    return executionGraph;
  }
}
