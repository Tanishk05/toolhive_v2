import { z } from 'zod';

// --- Shared Base Schemas ---
export const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID');

export const metadataSchema = z.record(z.string(), z.any()).optional();

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.string().optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

// --- User Schemas ---
export const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(100),
  image: z.string().url().optional(),
  role: z
    .enum([
      'GUEST',
      'USER',
      'PREMIUM_USER',
      'VERIFIED_CREATOR',
      'AUTHOR',
      'SUPPORT',
      'ANALYTICS_VIEWER',
      'MODERATOR',
      'EDITOR',
      'PLATFORM_ADMIN',
      'SUPER_ADMIN',
    ])
    .optional()
    .default('USER'),
  preferences: z
    .object({
      theme: z.enum(['light', 'dark', 'system']).optional(),
      emailNotifications: z.boolean().optional(),
    })
    .optional(),
});

export const updateUserSchema = createUserSchema.partial();

// --- Tool Schemas ---
export const createToolSchema = z.object({
  name: z.string().min(2).max(100),
  slug: z
    .string()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/),
  description: z.string().min(10),
  shortDescription: z.string().max(200),
  logo: z.string().url().optional(),
  website: z.string().url(),
  pricing: z.enum(['FREE', 'FREEMIUM', 'PAID', 'ENTERPRISE', 'OPEN_SOURCE']),
  categories: z.array(objectIdSchema).min(1),
  tags: z.array(z.string()).optional(),
  features: z.array(z.string()).optional(),
  isFeatured: z.boolean().optional().default(false),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional().default('DRAFT'),
  metadata: metadataSchema,
});

export const updateToolSchema = createToolSchema.partial();

// --- Workflow Schemas ---
export const createWorkflowSchema = z.object({
  title: z.string().min(5).max(150),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  description: z.string().min(20),
  steps: z
    .array(
      z.object({
        title: z.string(),
        description: z.string(),
        toolsUsed: z.array(objectIdSchema).optional(),
      })
    )
    .min(1),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  timeSaved: z.string().optional(),
  estimatedROI: z.string().optional(),
  authorId: objectIdSchema,
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional().default('DRAFT'),
  metadata: metadataSchema,
});

export const updateWorkflowSchema = createWorkflowSchema.partial();

// --- Collection Schemas ---
export const createCollectionSchema = z.object({
  name: z.string().min(3).max(100),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  description: z.string().optional(),
  coverImage: z.string().url().optional(),
  visibility: z.enum(['PUBLIC', 'PRIVATE', 'TEAM']).optional().default('PRIVATE'),
  tools: z.array(objectIdSchema).optional(),
  workflows: z.array(objectIdSchema).optional(),
  ownerId: objectIdSchema,
});

export const updateCollectionSchema = createCollectionSchema.partial();

// --- Blog Schemas ---
export const createBlogSchema = z.object({
  title: z.string().min(5).max(150),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  content: z.string().min(50),
  excerpt: z.string().max(300).optional(),
  featuredImage: z.string().url().optional(),
  authorId: objectIdSchema,
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional().default('DRAFT'),
  publishedAt: z.date().optional(),
  categories: z.array(objectIdSchema).optional(),
  tags: z.array(z.string()).optional(),
});

export const updateBlogSchema = createBlogSchema.partial();
