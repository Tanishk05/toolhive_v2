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

// --- Company Schemas ---
export const createCompanySchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  logo: z.string().url().optional(),
  website: z.string().url().optional(),
  founder: z.string().optional(),
  headquarters: z.string().optional(),
  country: z.string().optional(),
  establishedYear: z.number().int().min(1900).max(new Date().getFullYear()).optional(),
  description: z.string().optional(),
  supportEmail: z.string().email().optional(),
  supportUrl: z.string().url().optional(),
  socialLinks: z
    .object({
      twitter: z.string().optional(),
      github: z.string().optional(),
      linkedin: z.string().optional(),
      discord: z.string().optional(),
    })
    .optional(),
  organizationId: objectIdSchema.optional(),
});
export const updateCompanySchema = createCompanySchema.partial();

// --- Tool Schemas ---
export const createToolSchema = z.object({
  // Basic Info
  name: z.string().min(2).max(100),
  slug: z
    .string()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/),
  tagline: z.string().max(150).optional(),
  description: z.string().min(10),
  shortDescription: z.string().max(250),
  longDescription: z.string().optional(),
  logo: z.string().url().optional(),
  images: z.array(z.string().url()).optional().default([]),
  banner: z.string().url().optional(),
  website: z.string().url(),
  documentation: z.string().url().optional(),
  github: z.string().url().optional(),
  apiDocumentation: z.string().url().optional(),
  demoUrl: z.string().url().optional(),
  videoUrl: z.string().url().optional(),

  // Status & Visibility
  status: z
    .enum(['DRAFT', 'PUBLISHED', 'ARCHIVED', 'REJECTED', 'PENDING'])
    .optional()
    .default('DRAFT'),
  visibility: z.enum(['PUBLIC', 'PRIVATE', 'UNLISTED']).optional().default('PUBLIC'),
  publishStatus: z.string().optional(),
  isFeatured: z.boolean().optional().default(false),
  trending: z.boolean().optional().default(false),
  editorsChoice: z.boolean().optional().default(false),
  openSource: z.boolean().optional().default(false),
  sponsored: z.boolean().optional().default(false),
  launchDate: z.date().optional(),

  // Relations
  companyId: objectIdSchema.optional(),
  primaryCategory: objectIdSchema.optional(),
  secondaryCategory: objectIdSchema.optional(),
  categories: z.array(objectIdSchema).min(1),
  tags: z.array(z.string()).optional().default([]),
  industries: z.array(z.string()).optional().default([]),
  useCases: z.array(z.string()).optional().default([]),
  userPersonas: z.array(z.string()).optional().default([]),

  // Pricing
  pricing: z.enum(['FREE', 'FREEMIUM', 'PAID', 'ENTERPRISE', 'OPEN_SOURCE', 'CUSTOM']),
  pricingDetails: z
    .object({
      plans: z
        .array(
          z.object({
            name: z.string(),
            monthlyPrice: z.number().optional(),
            yearlyPrice: z.number().optional(),
            currency: z.string().default('USD'),
          })
        )
        .optional()
        .default([]),
      freeTrial: z.boolean().optional().default(false),
      moneyBack: z.boolean().optional().default(false),
    })
    .optional(),

  // Platforms & Features
  platforms: z.array(z.string()).optional().default([]),
  features: z.array(z.string()).optional().default([]),
  integrations: z.array(z.string()).optional().default([]),

  // AI Details
  ai: z
    .object({
      provider: z.string().optional(),
      supportsLlm: z.boolean().optional().default(false),
      supportsGpt: z.boolean().optional().default(false),
      supportsClaude: z.boolean().optional().default(false),
      supportsGemini: z.boolean().optional().default(false),
      supportsLocalModels: z.boolean().optional().default(false),
      supportsMcp: z.boolean().optional().default(false),
      supportsAiAgents: z.boolean().optional().default(false),
      supportsAutomation: z.boolean().optional().default(false),
      promptLibrary: z.boolean().optional().default(false),
      workflows: z.boolean().optional().default(false),
    })
    .optional(),

  // Technical
  technical: z
    .object({
      apiAvailable: z.boolean().optional().default(false),
      webhook: z.boolean().optional().default(false),
      sdk: z.boolean().optional().default(false),
      rateLimits: z.string().optional(),
      authenticationType: z.string().optional(),
      programmingLanguages: z.array(z.string()).optional().default([]),
      frameworkSupport: z.array(z.string()).optional().default([]),
    })
    .optional(),

  // SEO
  seo: z
    .object({
      title: z.string().max(70).optional(),
      description: z.string().max(160).optional(),
      keywords: z.array(z.string()).optional(),
      canonical: z.string().url().optional(),
      openGraph: z.record(z.string(), z.any()).optional(),
      twitterCard: z.record(z.string(), z.any()).optional(),
      structuredData: z.record(z.string(), z.any()).optional(),
      faq: z
        .array(
          z.object({
            question: z.string(),
            answer: z.string(),
          })
        )
        .optional(),
      metaImage: z.string().url().optional(),
    })
    .optional(),

  // Provenance & Source Tracking
  providerName: z.string().optional(),
  providerId: z.string().optional(),
  originalDataset: z.string().optional(),
  importVersion: z.string().optional(),
  lastSyncDate: z.date().optional(),
  fingerprint: z.string().optional(),

  completenessScore: z.number().min(0).max(100).optional(),
  aiEnrichmentStatus: z.enum(['PENDING', 'QUEUED', 'PROCESSING', 'COMPLETED', 'FAILED']).optional(),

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
