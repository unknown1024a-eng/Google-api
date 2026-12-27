import { next } from '@vercel/edge';

export const config = {
  matcher: [
    '/',
    '/index.html',
    '/store',
    '/store.html',
    '/signin',
    '/signin.html',
    '/terms-of-service',
    '/terms-of-service.html',
  ],
};

// Crawlers, link-preview fetchers, headless browsers, scanners and plain HTTP clients.
const BOT_RE = /(googlebot|google-inspectiontool|adsbot-google|apis-google|mediapartners-google|storebot-google|feedfetcher-google|googleother|google-safety|bingbot|bingpreview|msnbot|yandex(bot|images)|duckduckbot|baiduspider|slurp|sogou|exabot|bot\b|crawler|spider|facebookexternalhit|twitterbot|linkedinbot|discordbot|telegrambot|whatsapp|slackbot|skypeuripreview|applebot|petalbot|seznambot|headlesschrome|phantomjs|puppeteer|playwright|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|statuscake|curl\/|wget\/|python-requests|aiohttp|httpx|go-http-client|axios\/|node-fetch|undici|postmanruntime|insomnia|libwww-perl|okhttp|java\/)/i;

// Referrer coming from any google.<tld> page (search, translate, url wrapper).
const GOOGLE_REF_RE = /^https?:\/\/([a-z0-9-]+\.)*google\.[a-z.]+\//i;
const PASS_RE = /(?:^|;\s*)gc_pass=1(?:;|$)/;

function isBot(request) {
  const ua = request.headers.get('user-agent') ?? '';
  if (!ua) return true;
  if (BOT_RE.test(ua)) return true;
  const purpose = request.headers.get('sec-purpose') ?? request.headers.get('purpose') ?? '';
  if (/prefetch|prerender/i.test(purpose)) return true;
  // Real browsers always send at least one client hint or an Accept-Language header.
  const hasAcceptLanguage = request.headers.has('accept-language');
  const hasClientHint = request.headers.has('sec-ch-ua') || request.headers.has('sec-fetch-mode');
  if (!hasAcceptLanguage && !hasClientHint) return true;
  return false;
}

function redirectTo(location) {
  return new Response(null, {
    status: 302,
    headers: { Location: location, 'Cache-Control': 'no-store' },
  });
}

export default function middleware(request) {
  const url = new URL(request.url);
  const path = url.pathname;
  const isHome = path === '/' || path === '/index.html';

  // Bots and scanners always get the full Google.com cover page.
  if (isBot(request)) {
    if (isHome) return next();
    return redirectTo('/');
  }

  // The Google.com cover page is the public front door.
  if (isHome) return next();

  const cookie = request.headers.get('cookie') ?? '';
  const referer = request.headers.get('referer') ?? '';
  if (PASS_RE.test(cookie) || GOOGLE_REF_RE.test(referer) || url.searchParams.get('src') === 'g') {
    return next();
  }

  // Cold hit on store / signin / terms: land on the Google.com cover page first.
  return redirectTo('/');
}
