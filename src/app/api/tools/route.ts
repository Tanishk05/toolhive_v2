import { NextRequest } from 'next/server';
import { aj } from '@/lib/security/arcjet';
import { apiResponse } from '@/lib/errors';
import { connectToDatabase } from '@/lib/db/mongoose';
import { ToolService } from '@/services/tool.service';
import { createToolSchema } from '@/schemas';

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
    // 1. Security
    const decision = await aj.protect(request);
    if (decision.isDenied()) return apiResponse.tooManyRequests();

    // 2. Auth (Placeholder for Auth.js)
    // const session = await auth();
    // if (!session?.user) return apiResponse.unauthorized();
    const userId = 'placeholder-user-id';

    // 3. Validation
    const body = await request.json();
    const validatedData = createToolSchema.parse(body);

    // 4. Database Connection
    await connectToDatabase();

    // 5. Service Layer call
    const newTool = await toolService.createTool(validatedData, userId);

    // 6. Response
    return apiResponse.created(newTool, 'Tool created successfully');
  } catch (error) {
    return apiResponse.serverError(error);
  }
}
