import { auth } from '@/auth';
import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Organization } from '@/models/Organization';
import { Team } from '@/models/Team';
import { GraphBuilder } from '@/lib/intelligence/graph-builder';
import { slugify } from '@/utils';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET(request: Request, props: { params: Promise<{ slug: string }> }) {
  try {
    const params = await props.params;
    await connectToDatabase();

    const org = await Organization.findOne({ slug: params.slug });
    if (!org) return errorResponse('Organization not found', null, 404);

    const teams = await Team.find({ organizationId: org._id });
    return successResponse(teams);
  } catch (error) {
    return errorResponse('Failed to fetch teams', error);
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

    const newTeam = new Team({
      organizationId: org._id,
      name: body.name,
      slug,
      description: body.description,
      members: [
        {
          user: dummyUserId,
          role: 'ADMIN',
        },
      ],
    });

    await newTeam.save();

    // Add team to Organization
    org.teams.push(newTeam._id);
    await org.save();

    // Index to Knowledge Graph
    GraphBuilder.indexTeam(newTeam).catch(console.error);

    return successResponse(newTeam, 201);
  } catch (error) {
    return errorResponse('Failed to create team', error);
  }
}
