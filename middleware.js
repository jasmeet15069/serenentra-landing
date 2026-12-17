// Vercel Routing Middleware: turns away AI crawlers, AI assistants' page fetchers, bulk scrapers and scripted HTTP
// clients before they reach a page. public/robots.txt asks the same bots to stay away; this enforces it for
// those that say who they are. Search engines and link previews (WhatsApp, LinkedIn, X, Slack…) are let through.
// No imports: returning nothing lets the request continue to the page. Same list as jaxvora.online/middleware.js.

// Bots that announce themselves in the User-Agent. Case-insensitive, matched anywhere in the string.
const BLOCK = new RegExp([
  // AI training and AI search crawlers, and assistants that fetch pages for a chat (ChatGPT, Claude, Perplexity…)
  'GPTBot', 'ChatGPT', 'OAI-SearchBot', 'OpenAI', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'Claude-Web', 'anthropic-ai',
  'CCBot', 'PerplexityBot', 'Perplexity-User', 'Bytespider', 'Amazonbot', 'meta-externalagent', 'meta-externalfetcher',
  'FacebookBot', 'Diffbot', 'Omgili', 'ImagesiftBot', 'cohere-ai', 'cohere-training', 'YouBot', 'Timpibot', 'AI2Bot',
  'PanguBot', 'DuckAssistBot', 'MistralAI', 'GoogleOther', 'Google-CloudVertexBot', 'PetalBot', 'Kangaroo Bot', 'Sidetrade',
  'Bravebot', 'iaskspider', 'TikTokSpider', 'Brightbot', 'Devin', 'Manus', 'Firecrawl', 'Crawl4AI', 'Jina', 'Apify',
  'img2dataset', 'webzio', 'ICC-Crawler', 'Novellum', 'Scrapy', 'archive\\.org_bot', 'ia_archiver',
  // SEO and data-mining crawlers that copy whole sites
  'AhrefsBot', 'SemrushBot', 'MJ12bot', 'DotBot', 'BLEXBot', 'DataForSeoBot', 'serpstatbot', 'Barkrowler', 'SeekportBot',
  // site copiers, headless browsers and scripted HTTP clients
  'HTTrack', 'SiteSucker', 'WebCopier', 'Offline Explorer', 'Teleport', 'WebZIP', 'HeadlessChrome', 'PhantomJS', 'Puppeteer',
  'Playwright', 'Selenium', 'python-requests', 'python-urllib', 'python-httpx', 'aiohttp', 'httpx', 'Go-http-client',
  'okhttp', 'Apache-HttpClient', 'Java/', 'libwww-perl', 'curl/', 'Wget', 'node-fetch', 'axios', 'undici', 'got \\(',
  'PostmanRuntime', 'Insomnia', 'colly', 'Nutch', 'zgrab', 'masscan', 'nikto', 'sqlmap', 'nmap',
].join('|'), 'i');

// Search engines, link previews and audit tools: always let through (checked first; LinkedIn's preview bot names
// Apache-HttpClient, for example).
const ALLOW = /Googlebot|Google-InspectionTool|Storebot-Google|AdsBot-Google|Mediapartners-Google|Chrome-Lighthouse|bingbot|BingPreview|DuckDuckBot|YandexBot|Baiduspider|Applebot\/|facebookexternalhit|WhatsApp|LinkedInBot|Twitterbot|Slackbot|Slack-ImgProxy|TelegramBot|Discordbot|Pinterest|redditbot|SkypeUriPreview|Embedly/i;

// AI agents that sign their requests (Web Bot Auth) name their operator in Signature-Agent.
const AGENT = /chatgpt|openai|anthropic|claude|perplexity/i;

export default function middleware(request) {
  const path = new URL(request.url).pathname;
  if (path === '/robots.txt' || path.startsWith('/.well-known/')) return; // the rules themselves stay readable
  const ua = request.headers.get('user-agent') || '';
  if (ALLOW.test(ua)) return;
  const agent = request.headers.get('signature-agent') || '';
  if (ua.trim().length < 8 || BLOCK.test(ua) || AGENT.test(agent)) {
    return new Response('Automated access to serenentra.com is not permitted. To talk to us, write to sales@serenentra.com.\n', {
      status: 403,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }
}
