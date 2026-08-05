import { connectToDatabase } from '@/lib/db/mongoose';
import { StudioUsage } from '@/models/StudioUsage';
import { StructuredLogger } from '@/lib/observability/logger';

const logger = new StructuredLogger('StudioUsage');

export interface UsageStatus {
  used: number;
  limit: number;
  remaining: number;
  hasRemaining: boolean;
}

const DEFAULT_LIMIT = 3;

/**
 * Gets the current usage for a user and tool.
 * Creates a record with default limit if it doesn't exist.
 */
export async function getUsage(userId: string, toolId: string): Promise<UsageStatus> {
  await connectToDatabase();

  try {
    const usage = await StudioUsage.findOneAndUpdate(
      { userId, toolId },
      {
        $setOnInsert: {
          userId,
          toolId,
          used: 0,
          limit: DEFAULT_LIMIT,
        },
      },
      {
        new: true,
        upsert: true,
      }
    ).lean();

    const remaining = Math.max(0, usage.limit - usage.used);

    return {
      used: usage.used,
      limit: usage.limit,
      remaining,
      hasRemaining: remaining > 0,
    };
  } catch (error) {
    logger.error('Failed to get usage', error);
    // Fail closed: assume no usage if DB fails, but return defaults to prevent crashing
    return {
      used: 0,
      limit: DEFAULT_LIMIT,
      remaining: 0,
      hasRemaining: false,
    };
  }
}

/**
 * Atomically consumes 1 usage for a user and tool.
 * @returns boolean indicating success. Returns false if no remaining usage or DB error.
 */
export async function consumeUsage(userId: string, toolId: string): Promise<boolean> {
  await connectToDatabase();

  try {
    // We only want to increment if used is less than limit
    // We also want to upsert if it doesn't exist (assuming default limit of 3)
    // Unfortunately, we can't do a conditional update AND upsert easily in one go
    // if the condition depends on the upserted fields.
    // However, since we guarantee getUsage runs first in our flows,
    // we can do a conditional update.

    const usage = await StudioUsage.findOneAndUpdate(
      {
        userId,
        toolId,
        $expr: { $lt: ['$used', '$limit'] },
      },
      {
        $inc: { used: 1 },
        $set: { lastUsedAt: new Date() },
      },
      { new: true }
    );

    if (!usage) {
      // It either didn't exist or used >= limit
      // Let's check if it exists
      const exists = await StudioUsage.exists({ userId, toolId });
      if (!exists) {
        // It didn't exist, create it with used = 1
        await StudioUsage.create({
          userId,
          toolId,
          used: 1,
          limit: DEFAULT_LIMIT,
          lastUsedAt: new Date(),
        });
        return true;
      }
      return false; // Used >= limit
    }

    return true;
  } catch (error) {
    logger.error('Failed to consume usage', error);
    return false;
  }
}
