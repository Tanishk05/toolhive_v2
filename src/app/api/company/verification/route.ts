import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { VerificationService } from '@/lib/company/VerificationService';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { action, companyId, domain, userId } = body;

    const verificationService = new VerificationService();

    if (action === 'INITIATE') {
      if (!companyId || !domain || !userId) {
        return NextResponse.json(
          { success: false, error: 'Missing required fields' },
          { status: 400 }
        );
      }
      const token = await verificationService.initiateDomainVerification(companyId, domain, userId);
      return successResponse({
        token,
        instructions: `Add a TXT record to ${domain} with the value: ${token}`,
      });
    }

    if (action === 'VERIFY') {
      if (!companyId) {
        return NextResponse.json({ success: false, error: 'Missing companyId' }, { status: 400 });
      }
      const isVerified = await verificationService.checkDomainVerification(companyId);
      if (isVerified) {
        return successResponse({
          verified: true,
          message: 'Domain successfully verified. You now have access to the Vendor Portal.',
        });
      } else {
        return NextResponse.json(
          {
            success: false,
            error: 'Verification failed. DNS records may take up to 24 hours to propagate.',
          },
          { status: 400 }
        );
      }
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return errorResponse('Verification process failed', error);
  }
}
