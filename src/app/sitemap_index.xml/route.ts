import { NextResponse } from 'next/server';
import { INITIAL_VACANCIES } from '@/data/mockVacancies';
import { filterActivePostsWithinDays, toIso8601DateString } from '@/utils/dateUtils';
import { DEFAULT_PRODUCTION_ORIGIN } from '@/utils/seoCanonical';

const FALLBACK_STABLE_DATE = '2026-11-28';

export async function GET() {
  const baseUrl = DEFAULT_PRODUCTION_ORIGIN;
  const activeVacancies = filterActivePostsWithinDays(INITIAL_VACANCIES);
  let latestMod = FALLBACK_STABLE_DATE;
  for (const item of activeVacancies) {
    const d = toIso8601DateString(item.updatedAt || item.createdAt || FALLBACK_STABLE_DATE, FALLBACK_STABLE_DATE).split('T')[0];
    if (d > latestMod) latestMod = d;
  }
  const indexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap>\n    <loc>${baseUrl}/sitemap.xml</loc>\n    <lastmod>${latestMod}</lastmod>\n  </sitemap>\n</sitemapindex>`;

  return new NextResponse(indexXml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
