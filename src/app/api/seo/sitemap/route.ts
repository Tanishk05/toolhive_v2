import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { EntityIndex } from '@/models/EntityIndex';

/**
 * Dynamically generates a standard XML Sitemap.
 * In a real production scale (100k+ pages), this would be split into sitemap indexes (e.g. sitemap-tools.xml, sitemap-categories.xml).
 */
export async function GET() {
  try {
    await connectToDatabase();

    // Fetch all tools that have a slug and at least basic metadata
    // This acts as a basic quality gate directly at the query level
    const tools = await EntityIndex.find({
      slug: { $exists: true, $ne: '' },
      description: { $exists: true },
    })
      .select('slug updatedAt')
      .lean()
      .exec();

    // Generate standard XML
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

    // Static Routes
    xml += `
      <url>
        <loc>https://toolhive.com/</loc>
        <changefreq>daily</changefreq>
        <priority>1.0</priority>
      </url>
      <url>
        <loc>https://toolhive.com/explore</loc>
        <changefreq>hourly</changefreq>
        <priority>0.9</priority>
      </url>
    `;

    // Dynamic Tool Profile Routes
    tools.forEach((tool) => {
      xml += `
        <url>
          <loc>https://toolhive.com/tools/${tool.slug}</loc>
          <lastmod>${new Date(tool.updatedAt as Date).toISOString()}</lastmod>
          <changefreq>weekly</changefreq>
          <priority>0.8</priority>
        </url>
      `;
    });

    xml += `</urlset>`;

    return new NextResponse(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 's-maxage=86400, stale-while-revalidate', // Cache heavily at edge
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to generate sitemap' }, { status: 500 });
  }
}
