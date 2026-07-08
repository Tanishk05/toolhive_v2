import mongoose from 'mongoose';
import { Tool } from '../src/models/Tool';
import { EntityIndex } from '../src/models/EntityIndex';
import dotenv from 'dotenv';
dotenv.config();

async function seed() {
  const uri =
    process.env.DATABASE_URL ||
    'mongodb://admin:password@localhost:27017/toolhive?authSource=admin';
  await mongoose.connect(uri);
  console.log('Connected to DB');

  // Check if it already exists and remove to recreate cleanly
  const existingTool = await Tool.findOne({ slug: 'toolhive-ai-stack-builder' });
  if (existingTool) {
    await Tool.deleteOne({ _id: existingTool._id });
    await EntityIndex.deleteOne({ entityId: existingTool._id });
    console.log('Removed existing AI Stack Builder. Re-creating...');
  }

  // Create the Tool
  const stackBuilder = new Tool({
    name: 'ToolHive AI Stack Builder',
    slug: 'toolhive-ai-stack-builder',
    tagline: 'Generate a complete, production-ready AI software architecture.',
    shortDescription: 'Generate a custom AI architecture.',
    description:
      'Answer a few questions about your business, and our Copilot will design a custom, production-ready AI software architecture just for you.',
    website: 'https://toolhive.app/originals/stack-builder',
    categoryId: new mongoose.Types.ObjectId(), // Mock category ID
    createdBy: new mongoose.Types.ObjectId(), // Mock user ID
    pricing: 'FREE',
    status: 'PUBLISHED',
    isToolHiveOriginal: true,
    tags: ['Architecture', 'AI', 'System Design'],
    developerInfo: {
      name: 'ToolHive Originals',
      website: 'https://toolhive.app',
      isVerified: true,
    },
    popularityScore: 100,
  });

  await stackBuilder.save();
  console.log('Created Tool Document.');

  // Create EntityIndex entry
  const entityIndex = new EntityIndex({
    entityId: stackBuilder._id,
    type: 'TOOL',
    slug: stackBuilder.slug,
    title: stackBuilder.name,
    description: stackBuilder.description,
    tags: stackBuilder.tags,
    category: 'Architecture',
    pricing: 'FREE',
    qualityScore: 100,
    popularity: 100,
    verified: true,
    isNative: true,
  });

  await entityIndex.save();
  console.log('Created EntityIndex Document.');

  console.log('Seeding complete!');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
