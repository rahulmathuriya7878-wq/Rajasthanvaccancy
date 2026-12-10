import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { PortalHomeClient } from '@/components/PortalHomeClient';
import { INITIAL_VACANCIES } from '@/data/mockVacancies';
import { filterActivePostsWithinDays } from '@/utils/dateUtils';
import { DEFAULT_PRODUCTION_ORIGIN as CANONICAL_ORIGIN } from '@/utils/seoCanonical';
import {
  buildPortalSsrSchemas,
  buildVacancyMetadata,
  getActiveVacancyBySlug,
  INDEXABLE_ROBOTS,
  REMOVED_STATIC_VACANCY_IDS,
} from '@/lib/portalSsr';

export const dynamic = 'force-dynamic';

interface SlugPageProps {
  params: Promise<{ slug: string[] }>;
}

export async function generateMetadata({ params }: SlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!Array.isArray(slug) || slug.length !== 1) {
    return {
      title: 'sarkarivacancynews.com - Latest Govt Jobs, RPSC, RSMSSB & Sarkari Result Portal',
      alternates: { canonical: `${CANONICAL_ORIGIN}/` },
    };
  }

  let rawSlug = '';
  try {
    rawSlug = decodeURIComponent(slug[0] || '').trim();
  } catch {
    rawSlug = (slug[0] || '').trim();
  }

  if (!rawSlug || REMOVED_STATIC_VACANCY_IDS.has(rawSlug.toLowerCase())) {
    return {
      title: 'sarkarivacancynews.com - Latest Govt Jobs, RPSC, RSMSSB & Sarkari Result Portal',
      alternates: { canonical: `${CANONICAL_ORIGIN}/?category=latest_job` },
    };
  }

  const matched = getActiveVacancyBySlug(rawSlug);
  if (matched) {
    return buildVacancyMetadata(matched);
  }

  return {
    title: 'sarkarivacancynews.com - Latest Govt Jobs, RPSC, RSMSSB & Sarkari Result Portal',
    alternates: { canonical: `${CANONICAL_ORIGIN}/${encodeURIComponent(rawSlug)}` },
    robots: INDEXABLE_ROBOTS,
  };
}

export default async function VacancySlugPage({ params }: SlugPageProps) {
  const { slug } = await params;
  if (!Array.isArray(slug) || slug.length !== 1) {
    permanentRedirect('/');
  }

  let rawSlug = '';
  try {
    rawSlug = decodeURIComponent(slug[0] || '').trim();
  } catch {
    rawSlug = (slug[0] || '').trim();
  }

  if (!rawSlug) {
    permanentRedirect('/');
  }

  if (REMOVED_STATIC_VACANCY_IDS.has(rawSlug.toLowerCase())) {
    permanentRedirect('/?category=latest_job');
  }

  const activeVacancies = filterActivePostsWithinDays(INITIAL_VACANCIES);
  const matchedVacancy =
    activeVacancies.find((v) => v.id.toLowerCase() === rawSlug.toLowerCase()) || null;

  if (matchedVacancy && matchedVacancy.id !== rawSlug) {
    permanentRedirect(`/${encodeURIComponent(matchedVacancy.id)}`);
  }

  const { ssrBreadcrumbJson, ssrFaqJson, ssrPageEntityJson } = buildPortalSsrSchemas({
    activeVacancies,
    matchedVacancy,
    normalizedCat: matchedVacancy ? matchedVacancy.category : null,
    policyParam: null,
    categoryParam: null,
  });

  return (
    <>
      {ssrBreadcrumbJson && (
        <script
          id="dynamic-breadcrumb-schema-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ssrBreadcrumbJson }}
        />
      )}
      {ssrPageEntityJson && (
        <script
          id="ssr-page-entity-schema-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ssrPageEntityJson }}
        />
      )}
      {ssrFaqJson && (
        <script
          id="dynamic-faq-schema-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ssrFaqJson }}
        />
      )}
      <PortalHomeClient
        initialVacancyId={matchedVacancy ? matchedVacancy.id : rawSlug}
        initialCategory={null}
        initialPolicy={null}
        initialSearch={null}
      />
    </>
  );
}
