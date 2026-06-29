import mongoose from 'mongoose';
import { User, Tool, Workflow, Collection, Category, Tag } from '../models';
import dotenv from 'dotenv';
import path from 'path';

// Load .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function seed() {
  console.log('Connecting to MongoDB...', process.env.DATABASE_URL);
  await mongoose.connect(process.env.DATABASE_URL as string);
  console.log('Connected.');

  console.log('Clearing database...');
  await Promise.all([
    User.deleteMany({}),
    Tool.deleteMany({}),
    Workflow.deleteMany({}),
    Collection.deleteMany({}),
    Category.deleteMany({}),
    Tag.deleteMany({}),
  ]);

  console.log('Seeding Data...');

  // Create User
  const admin = await User.create({
    email: 'admin@toolhive.com',
    name: 'ToolHive Admin',
    role: 'SUPER_ADMIN',
    onboardingStatus: 'COMPLETED',
  });

  // Create Categories
  const catMarketing = await Category.create({
    name: 'Marketing',
    slug: 'marketing',
    description: 'Tools for marketers',
  });
  const catDev = await Category.create({
    name: 'Development',
    slug: 'development',
    description: 'Tools for developers',
  });

  // Create Tools
  const tool1 = await Tool.create({
    name: 'Copy.ai',
    slug: 'copy-ai',
    description: 'AI copywriting tool that generates high-quality copy for your business.',
    shortDescription: 'AI copywriter for marketing',
    website: 'https://copy.ai',
    pricing: 'FREEMIUM',
    categories: [catMarketing._id],
    tags: ['writing', 'marketing', 'ai'],
    features: ['Blog Posts', 'Social Media', 'Email Copy'],
    integrations: ['Wordpress'],
    platforms: ['Web'],
    industries: ['Marketing'],
    aiModels: ['GPT-4'],
    status: 'PUBLISHED',
    isFeatured: true,
    createdBy: admin._id,
    bookmarkCount: 152,
    popularityScore: 95,
  });

  const tool2 = await Tool.create({
    name: 'Vercel v0',
    slug: 'vercel-v0',
    description:
      'Generative UI system by Vercel. Generate UI components using React and Tailwind CSS.',
    shortDescription: 'Generative UI by Vercel',
    website: 'https://v0.dev',
    pricing: 'FREEMIUM',
    categories: [catDev._id],
    tags: ['ui', 'react', 'tailwind'],
    features: ['Component Generation', 'Code Export'],
    integrations: ['Next.js', 'React'],
    platforms: ['Web'],
    industries: ['Development'],
    aiModels: ['Custom'],
    status: 'PUBLISHED',
    isFeatured: true,
    createdBy: admin._id,
    bookmarkCount: 420,
    popularityScore: 99,
  });

  // Create Workflow
  const workflow = await Workflow.create({
    title: 'Automated SEO Blog Pipeline',
    slug: 'automated-seo-blog-pipeline',
    description: 'Create, optimize, and publish SEO blogs automatically.',
    steps: [
      { title: 'Research', description: 'Find keywords', toolsUsed: [] },
      { title: 'Write', description: 'Generate draft', toolsUsed: [tool1._id] },
    ],
    difficulty: 'INTERMEDIATE',
    timeSaved: '10 hours/week',
    authorId: admin._id,
    status: 'PUBLISHED',
    bookmarkCount: 45,
  });

  // Create Collection
  await Collection.create({
    name: 'Ultimate Founder Stack',
    slug: 'ultimate-founder-stack',
    description: 'Everything you need to launch a startup.',
    tools: [tool1._id, tool2._id],
    workflows: [workflow._id],
    ownerId: admin._id,
    visibility: 'PUBLIC',
    likeCount: 120,
  });

  console.log('Seed Complete!');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
