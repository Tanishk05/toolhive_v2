import { NextRequest } from 'next/server';
import { auth } from '@/auth';
import { aj } from '@/lib/security/arcjet';
import { apiResponse } from '@/lib/errors';
import { connectToDatabase } from '@/lib/db/mongoose';
import { ToolService } from '@/services/tool.service';
import { createToolSchema } from '@/schemas';
import { sanitizePayload } from '@/lib/security/xss';
import { auditLogger } from '@/lib/security/audit';

const toolService = new ToolService();

export async function GET(request: NextRequest) {
  try {
    // 1. Security & Bot Protection
    const decision = await aj.protect(request);
    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) return apiResponse.tooManyRequests();
      if (decision.reason.isBot()) return apiResponse.forbidden('Bot detected');
      return apiResponse.forbidden();
    }

    // 2. Database Connection
    await connectToDatabase();

    // 3. Service Layer call
    const trendingTools = await toolService.getTrendingTools();

    // 4. Standardized Response
    return apiResponse.success(trendingTools, 'Fetched trending tools successfully');
  } catch (error) {
    return apiResponse.serverError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiResponse.unauthorized();
    const userId = session.user.id;
    // 1. Security
    const decision = await aj.protect(request);
    if (decision.isDenied()) return apiResponse.tooManyRequests();

    // 3. Validation
    const body = await request.json();
    const { _id, createdBy, status, role, ...unsafeData } = body;

    // XSS Sanitization
    const safeData = sanitizePayload(unsafeData, ['description', 'shortDescription']);
    const validatedData = createToolSchema.parse(safeData);

    // 4. Database Connection
    await connectToDatabase();

    // 5. Service Layer call
    const newTool = await toolService.createTool(validatedData, userId);

    await auditLogger.log({
      actorId: userId,
      action: 'CREATED',
      targetEntityId: newTool._id.toString(), // assuming Tool returns _id
      targetEntityType: 'USER', // Just as a placeholder if Tool doesn't exist in enum
      ipAddress: request.headers.get('x-forwarded-for') ?? '127.0.0.1',
    });

    // 6. Response
    return apiResponse.created(newTool, 'Tool created successfully');
  } catch (error) {
    return apiResponse.serverError(error);
  }
}
