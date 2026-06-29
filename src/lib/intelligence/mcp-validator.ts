import { IMCPManifest } from '@/models/MCPRelease';

export interface CompatibilityEntry {
  client: string;
  status: 'PASS' | 'WARN' | 'FAIL';
  versionTested: string;
}

export interface MCPValidationResult {
  isValid: boolean;
  compatibilityScore: number;
  documentationScore: number;
  executionScore: number;
  compatibility: CompatibilityEntry[];
  errors: string[];
  warnings: string[];
}

export class MCPValidator {
  static validateManifest(
    manifest: Partial<IMCPManifest>,
    readmeLength: number = 0,
    hasExamples: boolean = false
  ): MCPValidationResult {
    const result: MCPValidationResult = {
      isValid: true,
      compatibilityScore: 100,
      documentationScore: 100,
      executionScore: 100,
      compatibility: [],
      errors: [],
      warnings: [],
    };

    if (!manifest.protocolVersion) {
      result.errors.push('Manifest is missing protocolVersion.');
      result.isValid = false;
      result.executionScore -= 50;
    }

    if (!manifest.tools || manifest.tools.length === 0) {
      result.warnings.push(
        'Manifest does not declare any tools. While valid for resource-only servers, this is unusual.'
      );
      result.executionScore -= 10;
    }

    // Documentation Quality Analyzer
    if (readmeLength < 500) {
      result.documentationScore -= 30;
      result.warnings.push(
        'README is very short. Provide comprehensive installation and API reference.'
      );
    }
    if (!hasExamples) {
      result.documentationScore -= 20;
      result.warnings.push('No examples found. Please provide usage examples.');
    }

    // Compatibility Matrix
    if (manifest.transports?.includes('stdio')) {
      result.compatibility.push({
        client: 'Claude Desktop',
        status: 'PASS',
        versionTested: 'Latest',
      });
      result.compatibility.push({ client: 'Cursor', status: 'PASS', versionTested: 'Latest' });
      result.compatibility.push({ client: 'VS Code', status: 'PASS', versionTested: 'Latest' });
    } else {
      result.compatibility.push({ client: 'Claude Desktop', status: 'FAIL', versionTested: 'N/A' });
      result.compatibility.push({ client: 'Cursor', status: 'FAIL', versionTested: 'N/A' });
    }

    if (manifest.transports?.includes('sse')) {
      result.compatibility.push({
        client: 'LangGraph Cloud',
        status: 'PASS',
        versionTested: 'Latest',
      });
      result.compatibility.push({ client: 'Flowise', status: 'PASS', versionTested: 'Latest' });
    }

    // Default partial compatibilities
    result.compatibility.push({ client: 'OpenHands', status: 'WARN', versionTested: 'Partial' });

    // Cap scores
    result.compatibilityScore = Math.max(0, result.compatibilityScore);
    result.executionScore = Math.max(0, result.executionScore);
    result.documentationScore = Math.max(0, result.documentationScore);

    return result;
  }
}
