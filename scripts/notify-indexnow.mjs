import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOST = 'kronvex.org';
const INDEXNOW_KEY = 'b26bca724dc9419fbbc6bb5ba07e48c5';
const KEY_LOCATION = `https://${HOST}/${INDEXNOW_KEY}.txt`;
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function extractUrlsFromSitemap(xml) {
  const urls = [];
  const seen = new Set();
  const re = /<loc>\s*(https:\/\/kronvex\.org[^<\s]*)\s*<\/loc>/gi;
  let match;
  while ((match = re.exec(xml)) !== null) {
    const url = match[1].trim();
    if (!seen.has(url)) {
      seen.add(url);
      urls.push(url);
    }
  }
  return urls;
}

async function loadSitemapXml(preferLocal) {
  const localCandidates = [
    path.join(rootDir, 'dist', 'sitemap.xml'),
    path.join(rootDir, 'public', 'sitemap.xml'),
  ];

  if (!preferLocal) {
    try {
      const res = await fetch(SITEMAP_URL, {
        headers: { 'User-Agent': 'kronvex-indexnow-notifier/1.0' },
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) {
        return { source: SITEMAP_URL, xml: await res.text() };
      }
    } catch {
      // Fall back to local build sitemap
    }
  }

  for (const file of localCandidates) {
    if (fs.existsSync(file)) {
      return { source: file, xml: fs.readFileSync(file, 'utf-8') };
    }
  }
  throw new Error('Could not load sitemap.xml from live site or local dist/public directory.');
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has('--dry-run');
  const preferLocal = args.has('--local') || dryRun;

  const { source, xml } = await loadSitemapXml(preferLocal);
  const urlList = extractUrlsFromSitemap(xml);
  if (!urlList.length) {
    throw new Error(`No URLs found in sitemap (${source}).`);
  }

  const payload = {
    host: HOST,
    key: INDEXNOW_KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  if (dryRun) {
    console.log(
      JSON.stringify(
        {
          dryRun: true,
          endpoint: INDEXNOW_ENDPOINT,
          source,
          keyLocation: KEY_LOCATION,
          urlCount: urlList.length,
          sampleUrls: urlList.slice(0, 5),
        },
        null,
        2
      )
    );
    return;
  }

  // Verify key file is live before notifying IndexNow
  const keyCheck = await fetch(KEY_LOCATION, { signal: AbortSignal.timeout(10_000) });
  const keyBody = (await keyCheck.text()).trim();
  if (!keyCheck.ok || keyBody !== INDEXNOW_KEY) {
    throw new Error(`IndexNow key verification failed at ${KEY_LOCATION} (HTTP ${keyCheck.status}).`);
  }

  const res = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'User-Agent': 'kronvex-indexnow-notifier/1.0',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15_000),
  });

  const bodyText = await res.text().catch(() => '');
  if (res.status === 200 || res.status === 202) {
    console.log(`[IndexNow] Accepted (HTTP ${res.status}): submitted ${urlList.length} URLs from ${source} to ${INDEXNOW_ENDPOINT}.`);
    return;
  }

  throw new Error(`[IndexNow] Unexpected HTTP ${res.status}: ${bodyText || res.statusText}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
