import { IMCPManifest } from '@/models/MCPRelease';

export interface SecurityScanResult {
  securityScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  vulnerabilities: string[];
  warnings: string[];
}

export class SecurityScanner {
  static scanManifest(manifest: Partial<IMCPManifest>): SecurityScanResult {
    const result: SecurityScanResult = {
      securityScore: 100,
      riskLevel: 'LOW',
      vulnerabilities: [],
      warnings: [],
    };

    if (!manifest.permissions) {
      return result;
    }

    // Check for dangerous permissions
    const elevatedPermissions = ['write:file', 'email', 'github:push'];
    const criticalPermissions = ['execute:shell', 'browser:automation', 'network:admin'];

    let isCritical = false;
    let isElevated = false;

    manifest.permissions.forEach((perm) => {
      if (elevatedPermissions.includes(perm)) {
        result.warnings.push(`Server requests elevated permission: ${perm}`);
        result.securityScore -= 15;
        isElevated = true;
      } else if (criticalPermissions.includes(perm)) {
        result.vulnerabilities.push(
          `Server requests CRITICAL permission: ${perm}. This is highly dangerous.`
        );
        result.securityScore -= 30;
        isCritical = true;
      }
    });

    // Check auth
    if (manifest.authentication === 'None' && manifest.transports?.includes('http')) {
      result.vulnerabilities.push(
        'Server uses HTTP transport without Authentication. This exposes it to the public internet.'
      );
      result.securityScore -= 40;
      isCritical = true;
    }

    result.securityScore = Math.max(0, result.securityScore);

    if (isCritical || result.securityScore < 50) {
      result.riskLevel = 'CRITICAL';
    } else if (isElevated || result.securityScore < 80) {
      result.riskLevel = 'HIGH';
    } else if (result.securityScore < 95) {
      result.riskLevel = 'MEDIUM';
    } else {
      result.riskLevel = 'LOW';
    }

    return result;
  }
}
