import { User } from '@/models';
import { connectToDatabase } from '@/lib/db/mongoose';
import { APIError } from '@/lib/errors';
import { redis } from '@/lib/redis/client';

export class UserService {
  async getUserProfile(userId: string) {
    await connectToDatabase();
    const cacheKey = `user:${userId}:profile`;
    const cached = await redis.get(cacheKey);
    if (cached) return JSON.parse(cached as string);

    const user = await User.findById(userId).select('-password');
    if (!user) throw new APIError(404, 'User not found');

    await redis.setex(cacheKey, 3600, JSON.stringify(user));
    return user;
  }

  async updatePreferences(userId: string, preferences: any) {
    await connectToDatabase();
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { preferences } },
      { new: true }
    ).select('-password');

    if (!user) throw new APIError(404, 'User not found');

    // Invalidate cache
    await redis.del(`user:${userId}:profile`);
    return user;
  }

  async updateOnboardingStatus(userId: string, status: 'COMPLETED') {
    await connectToDatabase();
    await User.findByIdAndUpdate(userId, { $set: { onboardingStatus: status } });
    await redis.del(`user:${userId}:profile`);
  }
}
