import { auth } from '@/auth';
import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Organization } from '@/models/Organization';
import { Project } from '@/models/Project';
import { GraphBuilder } from '@/lib/intelligence/graph-builder';
import { slugify } from '@/utils';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET(request: Request, props: { params: Promise<{ slug: string }> }) {
  try {
    const params = await props.params;
    await connectToDatabase();

    const org = await Organization.findOne({ slug: params.slug });
    if (!org) return errorResponse('Organization not found', null, 404);

    const projects = await Project.find({ organizationId: org._id });
    return successResponse(projects);
  } catch (error) {
    return errorResponse('Failed to fetch projects', error);
  }
}

export async function POST(request: Request, props: { params: Promise<{ slug: string }> }) {
  try {
    const params = await props.params;
    await connectToDatabase();
    const body = await request.json();

    const org = await Organization.findOne({ slug: params.slug });
    if (!org) return errorResponse('Organization not found', null, 404);

    const slug = slugify(body.name) + '-' + Math.random().toString(36).substring(2, 6);
    const session = await auth();
    if (!session?.user?.id) return errorResponse('Unauthorized', null, 401);
    const dummyUserId = session.user.id; // Renamed for compatibility with existing code

    const newProject = new Project({
      organizationId: org._id,
      teamId: body.teamId, // Optional
      name: body.name,
      slug,
      description: body.description,
      visibility: body.visibility || 'PRIVATE',
      members: [
        {
          user: dummyUserId,
          role: 'ADMIN',
        },
      ],
    });

    await newProject.save();

    // Add project to Organization
    org.projects.push(newProject._id);
    await org.save();

    // Index to Knowledge Graph
    GraphBuilder.indexProject(newProject).catch(console.error);

    return successResponse(newProject, 201);
  } catch (error) {
    return errorResponse('Failed to create project', error);
  }
}
