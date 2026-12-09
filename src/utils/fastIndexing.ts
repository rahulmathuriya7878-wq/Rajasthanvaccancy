import { INITIAL_VACANCIES } from '@/data/mockVacancies';
import { filterActivePostsWithinDays } from '@/utils/dateUtils';
import { DEFAULT_PRODUCTION_ORIGIN } from '@/utils/seoCanonical';

export const INDEXNOW_KEY = '8f2c3a1e4d9b7e05a6c8b1d4e2f3a5b7';
export const INDEXNOW_KEY_LOCATION = `${DEFAULT_PRODUCTION_ORIGIN}/${INDEXNOW_KEY}.txt`;

export const IMPORTANT_CATEGORIES = [
  'latest_job',
  'admit_card',
  'result',
  'exam_date',
  'news',
  'scheme',
  'answer_key',
  'syllabus',
] as const;

export interface FastIndexResult {
  ok: boolean;
  totalUrls: number;
  submittedUrls: string[];
  indexNowStatus: number;
  indexNowMessage: string;
  bingStatus: number;
  sitemapPingStatus: string;
  timestamp: string;
}

/**
 * Normalizes a path or URL into a full canonical URL string based on DEFAULT_PRODUCTION_ORIGIN.
 */
export function toCanonicalUrl(pathOrUrl: string, origin: string = DEFAULT_PRODUCTION_ORIGIN): string {
  const trimmed = pathOrUrl.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${origin}${cleanPath}`;
}

/**
 * Returns a list of all primary indexable URLs on the portal:
 * - Homepage
 * - Primary category archives
 * - All currently active recruitment and news posts
 * - Useful candidate utilities (Photo signature tool)
 * - XML Sitemaps and RSS Feed
 */
export function getIndexableSiteUrls(origin: string = DEFAULT_PRODUCTION_ORIGIN): string[] {
  const urls: string[] = [];

  // 1. Homepage
  urls.push(`${origin}/`);

  // 2. Category Archives
  for (const cat of IMPORTANT_CATEGORIES) {
    urls.push(`${origin}/?category=${cat}`);
  }

  // 3. Free Utilities
  urls.push(`${origin}/photo-signature-resize-tool`);

  // 4. Active Job & News Posts
  const activeVacancies = filterActivePostsWithinDays(INITIAL_VACANCIES);
  for (const v of activeVacancies) {
    urls.push(`${origin}/?vacancy=${encodeURIComponent(v.id)}`);
  }

  // 5. XML Sitemaps & Feeds
  urls.push(`${origin}/sitemap_index.xml`);
  urls.push(`${origin}/sitemap.xml`);
  urls.push(`${origin}/post-sitemap.xml`);
  urls.push(`${origin}/news-sitemap.xml`);
  urls.push(`${origin}/rss.xml`);

  return Array.from(new Set(urls));
}

/**
 * Submits URL list to the IndexNow protocol (supported by Bing, Yandex, Seznam, Naver,
 * and search crawlers) and pings search engine sitemap notification endpoints.
 */
export async function submitFastIndex(
  requestedUrls?: string[],
  origin: string = DEFAULT_PRODUCTION_ORIGIN
): Promise<FastIndexResult> {
  const timestamp = new Date().toISOString();
  const host = new URL(origin).host;

  // Prepare URLs
  let urlList: string[] = [];
  if (requestedUrls && requestedUrls.length > 0) {
    urlList = requestedUrls.map((u) => toCanonicalUrl(u, origin));
  } else {
    urlList = getIndexableSiteUrls(origin);
  }

  // Deduplicate and cap to 10,000 URLs per IndexNow specification
  urlList = Array.from(new Set(urlList)).slice(0, 10000);

  const payload = {
    host,
    key: INDEXNOW_KEY,
    keyLocation: `${origin}/${INDEXNOW_KEY}.txt`,
    urlList,
  };

  let indexNowStatus = 0;
  let indexNowMessage = '';
  let bingStatus = 0;

  // 1. Primary IndexNow Submission (api.indexnow.org)
  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'User-Agent': 'sarkarivacancynews-IndexNow-Bot/1.0',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    indexNowStatus = res.status;
    indexNowMessage =
      res.status === 200 || res.status === 202
        ? 'Submitted successfully to IndexNow'
        : `IndexNow returned status ${res.status}`;
  } catch (err) {
    indexNowStatus = 0;
    indexNowMessage = err instanceof Error ? err.message : 'Network timeout reaching IndexNow';
  }

  // 2. Direct Bing IndexNow Submission (bing.com/indexnow)
  try {
    const bingRes = await fetch('https://www.bing.com/indexnow', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'User-Agent': 'sarkarivacancynews-IndexNow-Bot/1.0',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    bingStatus = bingRes.status;
  } catch {
    bingStatus = 0;
  }

  // 3. Search Engine Sitemap Ping
  let sitemapPingStatus = 'pending';
  try {
    const sitemapUrl = encodeURIComponent(`${origin}/sitemap_index.xml`);
    const bingPingUrl = `https://www.bing.com/ping?sitemap=${sitemapUrl}`;
    
    // Non-blocking fire-and-forget fetch
    fetch(bingPingUrl, {
      method: 'GET',
      signal: AbortSignal.timeout(5000),
    }).catch(() => {});

    sitemapPingStatus = 'Ping sent to Bing and search engine sitemaps';
  } catch {
    sitemapPingStatus = 'Sitemap ping skipped';
  }

  const ok = indexNowStatus === 200 || indexNowStatus === 202 || bingStatus === 200 || bingStatus === 202;

  return {
    ok,
    totalUrls: urlList.length,
    submittedUrls: urlList,
    indexNowStatus,
    indexNowMessage,
    bingStatus,
    sitemapPingStatus,
    timestamp,
  };
}
