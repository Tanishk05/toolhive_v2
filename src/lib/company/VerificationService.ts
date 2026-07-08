import { CompanyProfile, CompanyRole } from '@/models/CompanyProfile';
import crypto from 'crypto';
import dns from 'dns';
import { promisify } from 'util';
import { StructuredLogger } from '../observability/logger';

const resolveTxt = promisify(dns.resolveTxt);

export class VerificationService {
  private logger = new StructuredLogger('VerificationService');

  /**
   * Initiates the verification process by generating a unique token for DNS TXT records.
   */
  async initiateDomainVerification(
    companyId: string,
    domain: string,
    requestorUserId: string
  ): Promise<string> {
    const token = `toolhive-verify-${crypto.randomBytes(16).toString('hex')}`;

    // In production, we'd verify the requestor has the right to initiate this (e.g. they own the email domain)
    // Here we assume basic identity validation has passed in the API layer.

    await CompanyProfile.findOneAndUpdate(
      { entityId: companyId },
      {
        $set: {
          domain: domain.toLowerCase(),
          verificationMethod: 'DNS',
          verificationToken: token,
          isVerified: false,
        },
        // If it doesn't exist, create it and make requestor the OWNER
        $setOnInsert: {
          team: [{ userId: requestorUserId, role: 'OWNER', joinedAt: new Date() }],
          auditLogs: [
            { userId: requestorUserId, action: 'INITIATED_VERIFICATION', timestamp: new Date() },
          ],
        },
      },
      { upsert: true, new: true }
    ).exec();

    return token;
  }

  /**
   * Polls the domain's DNS records to verify ownership.
   */
  async checkDomainVerification(companyId: string): Promise<boolean> {
    try {
      const profile = await CompanyProfile.findOne({ entityId: companyId }).exec();

      if (!profile || !profile.verificationToken || !profile.domain) {
        throw new Error('Verification not initiated properly.');
      }

      if (profile.isVerified) return true; // Already verified

      const records = await resolveTxt(profile.domain);
      // dns.resolveTxt returns an array of arrays (chunked strings)
      const txtStrings = records.map((chunk) => chunk.join(''));

      if (txtStrings.includes(profile.verificationToken)) {
        profile.isVerified = true;
        profile.verifiedAt = new Date();
        profile.auditLogs.push({
          userId: 'SYSTEM',
          action: 'DOMAIN_VERIFIED',
          timestamp: new Date(),
        });
        await profile.save();

        this.logger.info(`Company ${companyId} domain ${profile.domain} successfully verified.`);
        return true;
      }

      return false;
    } catch (error) {
      this.logger.error(`DNS verification failed for company ${companyId}`, error);
      return false;
    }
  }

  /**
   * Checks if a user has the required permission level for a company action.
   */
  async hasPermission(
    companyId: string,
    userId: string,
    requiredRole: CompanyRole
  ): Promise<boolean> {
    const profile = await CompanyProfile.findOne({ entityId: companyId, isVerified: true })
      .lean()
      .exec();
    if (!profile) return false;

    const member = profile.team.find((t) => t.userId === userId);
    if (!member) return false;

    const roleHierarchy = ['SUPPORT', 'EDITOR', 'ADMIN', 'OWNER'];
    const memberRoleLevel = roleHierarchy.indexOf(member.role);
    const requiredRoleLevel = roleHierarchy.indexOf(requiredRole);

    return memberRoleLevel >= requiredRoleLevel;
  }
}
