import { connectToDatabase } from './mongoose';
import { ClientSession } from 'mongoose';

/**
 * Reusable utility for managing MongoDB transactions.
 * Handles graceful commit, rollback, and session cleanup automatically.
 */
export async function withTransaction<T>(
  operation: (session: ClientSession) => Promise<T>,
  options?: { maxRetries?: number }
): Promise<T> {
  const mongoose = await connectToDatabase();
  const maxRetries = options?.maxRetries || 3;
  let retries = 0;

  while (true) {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const result = await operation(session);
      await session.commitTransaction();
      return result;
    } catch (error: any) {
      await session.abortTransaction();

      // Retry logic for TransientTransactionError
      if (
        error.hasErrorLabel &&
        error.hasErrorLabel('TransientTransactionError') &&
        retries < maxRetries
      ) {
        retries++;
        console.warn(`[Transaction] Retrying transaction (Attempt ${retries}/${maxRetries})`);
        continue;
      }

      throw error;
    } finally {
      await session.endSession();
    }
  }
}
