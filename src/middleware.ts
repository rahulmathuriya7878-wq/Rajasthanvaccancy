import { NextRequest, NextResponse } from 'next/server';

const CANONICAL_ORIGIN = (() => {
  const fallback = 'https://sarkarivacancynews.com';
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
  if (!raw) return fallback;
  try {
    const parsed = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (!parsed.hostname.includes('.') || /^\d+\.\d+\.\d+\.\d+$/.test(parsed.hostname)) {
      return fallback;
    }
    return parsed.origin;
  } catch {
    return fallback;
  }
})();

function normalizeCategoryKey(category: string): string {
  const lower = category.trim().toLowerCase();
  return lower === 'ugc_net' || lower === 'job' ? 'latest_job' : lower;
}

const KNOWN_POLICY_ALIASES: Record<string, string> = {
  about: 'about',
  'about-us': 'about',
  contact: 'contact',
  'contact-us': 'contact',
  privacy: 'privacy',
  'privacy-policy': 'privacy',
  terms: 'terms',
  'terms-and-conditions': 'terms',
  disclaimer: 'disclaimer',
  sitemap: 'sitemap',
};

const CATEGORY_PATH_ALIASES: Record<string, string> = {
  latest_job: 'latest_job',
  'latest-job': 'latest_job',
  'latest-jobs': 'latest_job',
  jobs: 'latest_job',
  job: 'latest_job',
  'sarkari-job': 'latest_job',
  'sarkari-jobs': 'latest_job',
  'sarkari-naukri': 'latest_job',
  'govt-jobs': 'latest_job',
  ugc_net: 'latest_job',
  'ugc-net': 'latest_job',
  admit_card: 'admit_card',
  'admit-card': 'admit_card',
  'admit-cards': 'admit_card',
  'hall-ticket': 'admit_card',
  result: 'result',
  results: 'result',
  'sarkari-result': 'result',
  'sarkari-results': 'result',
  answer_key: 'answer_key',
  'answer-key': 'answer_key',
  'answer-keys': 'answer_key',
  scheme: 'scheme',
  schemes: 'scheme',
  yojana: 'scheme',
  'sarkari-yojana': 'scheme',
  'sarkari-yojna': 'scheme',
  news: 'news',
  'latest-news': 'news',
  exam_date: 'exam_date',
  'exam-date': 'exam_date',
  'exam-dates': 'exam_date',
  syllabus: 'syllabus',
  upcoming: 'upcoming',
};

const TOOL_PATH_ALIASES = new Set([
  'photo-signature-resize-tool',
  'photo-resize',
  'photo-resize-tool',
  'resize-tool',
  'photo-signature-resize',
  'photo-signature-tool',
]);

const REMOVED_VACANCY_SLUGS = new Set([
  'ugc-net-2026-june',
  'ugc-net-2026-dec',
  'bsf-si-ldce-recruitment-2026',
  'rajasthan-cet-2027-updated-recruitment',
  'csir-npl-mts-recruitment-2026',
  'indian-army-tes-57-recruitment-2026',
  'rajasthan-police-constable-recruitment-2026',
  'rajasthan-high-court-system-assistant-clerk-2026',
]);

const ACTIVE_VACANCY_SLUGS: readonly string[] = [
  'rajasthan-home-guard-recruitment-2026',
  'upsc-nda-1-recruitment-2026',
  'upsc-cds-1-recruitment-2026',
  'rajasthan-whatsapp-e-mitra-2026',
  'ugc-net-december-2026-admit-card',
  'up-police-si-recruitment-2026',
  'uptet-2026-notification-online-form',
  'rrc-nr-apprentice-recruitment-2026',
  'dsssb-sweeper-chowkidar-recruitment-2026',
  'ibps-so-specialist-officer-recruitment-2026',
  'ssc-gd-constable-recruitment-2026',
  'rajasthan-gargi-puraskar-balika-protsahan-yojana-2026',
  'rajasthan-palanhar-yojana-2026',
  'rpsc-ras-prelims-admit-card-2026',
  'rajasthan-cet-admit-card-2026',
  'gopal-credit-card-yojana-2026',
  'rrb-group-d-result-2026',
  'rpsc-protection-officer-admit-card-2026',
  'rsmssb-teaching-associate-admit-card-2026',
  'ibps-rrb-officer-scale-1-admit-card-2026',
  'ssc-cgl-tier-1-result-2026',
  'rsmssb-junior-instructor-result-2026',
  'ibps-po-mains-result-scorecard-2026',
  'rpsc-ras-prelims-exam-date-2026',
  'ssc-chsl-tier-1-exam-date-2026',
  'upsc-ifs-mains-exam-schedule-2026',
  'rajasthan-sjed-scholarship-last-date-news-2026',
  'cm-higher-education-scholarship-yojana-2026',
  'devnarayan-chhatra-scooty-yojana-2026',
  'kalibai-scooty-yojana-2026',
];

const ACTIVE_VACANCY_SLUG_MAP = new Map<string, string>([
  ...ACTIVE_VACANCY_SLUGS.map((id): [string, string] => [id.toLowerCase(), id]),
  ['rajasthan-cet-12th-level-admit-card-2026', 'rajasthan-cet-admit-card-2026'],
]);

const NOISE_QUERY_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
  'fbclid',
  'gclid',
  'yclid',
  'mc_cid',
  'mc_eid',
  'm',
  'amp',
  'ref',
  'si',
  'source',
  '_ga',
  'srsltid',
  'gbraid',
  'wbraid',
  'feature',
  'trk',
  'ref_src',
  'hsctatracking',
]);

const STATIC_ASSET_EXTENSION_RE =
  /\.(?:png|jpe?g|gif|webp|avif|svg|ico|css|js|mjs|cjs|map|txt|xml|json|webmanifest|woff2?|ttf|eot|otf|pdf|mp4|webm|wasm)$/i;

export async function middleware(request: NextRequest) {
  const { nextUrl } = request;
  const rawHost = (request.headers.get('host') || '').toLowerCase();
  const hostname = rawHost.split(':')[0];
  const isLocalHost =
    hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '0.0.0.0';
  const rawPath = nextUrl.pathname || '/';

  // Skip API routes, Next.js internals, Google verification HTML files, and real static/feed/verification files
  if (
    rawPath.startsWith('/api/') ||
    rawPath.startsWith('/_next/') ||
    /^\/google[a-z0-9_-]+\.html$/i.test(rawPath) ||
    STATIC_ASSET_EXTENSION_RE.test(rawPath)
  ) {
    return NextResponse.next();
  }

  const forwardedProto = (request.headers.get('x-forwarded-proto') || '').split(',')[0].trim().toLowerCase();
  const isHttpsRequest = forwardedProto === 'https' || nextUrl.protocol === 'https:';
  const buildSameHostRedirect = (pathname: string, search = ''): URL => {
    const target = nextUrl.clone();
    target.pathname = pathname;
    target.search = search;
    if (!isLocalHost && isHttpsRequest) {
      target.protocol = 'https:';
      target.port = '';
    }
    return target;
  };

  let canonicalHost = 'sarkarivacancynews.com';
  try {
    canonicalHost = new URL(CANONICAL_ORIGIN).hostname.toLowerCase();
  } catch {
    canonicalHost = 'sarkarivacancynews.com';
  }
  const alternateHost = canonicalHost.startsWith('www.')
    ? canonicalHost.slice(4)
    : `www.${canonicalHost}`;

  if (!isLocalHost && hostname === alternateHost && hostname !== canonicalHost) {
    try {
      const target = new URL(`${nextUrl.pathname}${nextUrl.search}`, CANONICAL_ORIGIN);
      return NextResponse.redirect(target, 301);
    } catch {
      // Continue safely if URL construction fails
    }
  }

  // Canonical slug & query normalization for GET/HEAD
  if (request.method === 'GET' || request.method === 'HEAD') {
    const cleanPath = rawPath.replace(/^\/+|\/+$/g, '');
    const lowerPath = cleanPath.toLowerCase();
    const cleanSlugNoExt = lowerPath.replace(/\.(?:html?|php|aspx?)$/i, '');

    if (
      cleanSlugNoExt === 'index' ||
      cleanSlugNoExt === 'home' ||
      cleanSlugNoExt === 'default'
    ) {
      return NextResponse.redirect(buildSameHostRedirect('/', nextUrl.search), 301);
    }

    if (!nextUrl.searchParams.get('search')) {
      if (cleanSlugNoExt && KNOWN_POLICY_ALIASES[cleanSlugNoExt]) {
        return NextResponse.redirect(
          buildSameHostRedirect('/', `?policy=${encodeURIComponent(KNOWN_POLICY_ALIASES[cleanSlugNoExt])}`),
          301
        );
      }

      if (cleanSlugNoExt && CATEGORY_PATH_ALIASES[cleanSlugNoExt]) {
        const normCat = normalizeCategoryKey(CATEGORY_PATH_ALIASES[cleanSlugNoExt]);
        return NextResponse.redirect(
          buildSameHostRedirect('/', `?category=${encodeURIComponent(normCat)}`),
          301
        );
      }

      if (cleanSlugNoExt.startsWith('category/')) {
        const subCat = cleanSlugNoExt.slice('category/'.length).replace(/\/+$/, '');
        if (CATEGORY_PATH_ALIASES[subCat]) {
          const normCat = normalizeCategoryKey(CATEGORY_PATH_ALIASES[subCat]);
          return NextResponse.redirect(
            buildSameHostRedirect('/', `?category=${encodeURIComponent(normCat)}`),
            301
          );
        }
        return NextResponse.redirect(buildSameHostRedirect('/', ''), 301);
      }

      if (cleanSlugNoExt && TOOL_PATH_ALIASES.has(cleanSlugNoExt)) {
        if (cleanPath !== 'photo-signature-resize-tool') {
          return NextResponse.redirect(
            buildSameHostRedirect('/photo-signature-resize-tool', ''),
            301
          );
        }
      }

      if (cleanSlugNoExt && cleanSlugNoExt !== 'photo-signature-resize-tool') {
        const hasPrefix = /^(?:vacancy|post|jobs|news|scheme)\//.test(cleanSlugNoExt);
        const candidateSlug = cleanSlugNoExt.replace(/^(?:vacancy|post|jobs|news|scheme)\//, '');
        if (REMOVED_VACANCY_SLUGS.has(candidateSlug)) {
          return NextResponse.redirect(
            buildSameHostRedirect('/', '?category=latest_job'),
            301
          );
        }

        const matchedId = ACTIVE_VACANCY_SLUG_MAP.get(candidateSlug);
        if (matchedId) {
          if (hasPrefix || cleanPath !== matchedId) {
            return NextResponse.redirect(
              buildSameHostRedirect(`/${encodeURIComponent(matchedId)}`, ''),
              301
            );
          }
          // Canonical /:slug URL — serve directly with HTTP 200
        } else if (
          candidateSlug === 'admin' ||
          candidateSlug.startsWith('admin/') ||
          candidateSlug === 'login' ||
          candidateSlug === 'wp-admin' ||
          candidateSlug === 'wp-login' ||
          cleanPath.includes('/') ||
          /\.(?:html?|php|aspx?)$/i.test(lowerPath)
        ) {
          return NextResponse.redirect(buildSameHostRedirect('/', ''), 301);
        } else if (hasPrefix) {
          return NextResponse.redirect(
            buildSameHostRedirect(`/${encodeURIComponent(candidateSlug)}`, ''),
            301
          );
        }
      }

      const queryVacancy = nextUrl.searchParams.get('vacancy');
      if (queryVacancy !== null) {
        const trimmedVacancy = queryVacancy.trim();
        if (!trimmedVacancy) {
          return NextResponse.redirect(buildSameHostRedirect('/', ''), 301);
        }
        const lowerVacancy = trimmedVacancy.toLowerCase();
        if (REMOVED_VACANCY_SLUGS.has(lowerVacancy)) {
          return NextResponse.redirect(
            buildSameHostRedirect('/', '?category=latest_job'),
            301
          );
        }
        const canonicalVacancy = ACTIVE_VACANCY_SLUG_MAP.get(lowerVacancy) || trimmedVacancy;
        return NextResponse.redirect(
          buildSameHostRedirect(`/${encodeURIComponent(canonicalVacancy)}`, ''),
          301
        );
      }

      const queryPolicy = nextUrl.searchParams.get('policy');
      if (queryPolicy !== null) {
        const trimmedPolicy = queryPolicy.trim().toLowerCase();
        const canonicalPolicy = KNOWN_POLICY_ALIASES[trimmedPolicy];
        if (!trimmedPolicy || !canonicalPolicy) {
          return NextResponse.redirect(buildSameHostRedirect('/', ''), 301);
        }
        if (canonicalPolicy !== queryPolicy) {
          return NextResponse.redirect(
            buildSameHostRedirect('/', `?policy=${encodeURIComponent(canonicalPolicy)}`),
            301
          );
        }
      }

      const queryCategory = nextUrl.searchParams.get('category');
      if (queryCategory !== null) {
        const trimmedCategory = queryCategory.trim();
        const lowerCategory = trimmedCategory.toLowerCase();
        if (!trimmedCategory || lowerCategory === 'all') {
          return NextResponse.redirect(buildSameHostRedirect('/', ''), 301);
        }
        const mappedCat = CATEGORY_PATH_ALIASES[lowerCategory];
        if (mappedCat) {
          const normCat = normalizeCategoryKey(mappedCat);
          if (normCat !== queryCategory) {
            return NextResponse.redirect(
              buildSameHostRedirect('/', `?category=${encodeURIComponent(normCat)}`),
              301
            );
          }
        }
      }

      // Strip tracking noise params on homepage
      if (rawPath === '/') {
        const keys = Array.from(nextUrl.searchParams.keys());
        if (keys.some((k) => NOISE_QUERY_PARAMS.has(k.toLowerCase()))) {
          const target = buildSameHostRedirect('/', nextUrl.search);
          keys.forEach((k) => {
            if (NOISE_QUERY_PARAMS.has(k.toLowerCase())) {
              target.searchParams.delete(k);
            }
          });
          return NextResponse.redirect(target, 301);
        }
      }
    } else if (rawPath === '/' && !nextUrl.searchParams.get('search')?.trim()) {
      const target = buildSameHostRedirect('/', nextUrl.search);
      target.searchParams.delete('search');
      return NextResponse.redirect(target, 301);
    }
  }

  const response = NextResponse.next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');

  const isPreviewMirrorHost =
    hostname.endsWith('.run.app') ||
    hostname.endsWith('.pages.dev') ||
    hostname.endsWith('.workers.dev');
  if (isPreviewMirrorHost) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  } else {
    response.headers.set(
      'X-Robots-Tag',
      'index, follow, max-image-preview:large, max-snippet:-1'
    );
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
