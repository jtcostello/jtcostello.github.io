// Pulls your latest Instagram posts through the official Instagram API
// (Instagram API with Instagram Login) and saves them for the Photos page.
//
//   INSTAGRAM_TOKEN=... node scripts/fetch-instagram.mjs
//
// Writes images to src/assets/img/instagram/ and a list to src/data/instagram.json.
// Both are generated files (git-ignored). With no token it does nothing, and the
// Photos page just shows the photos in src/assets/img/photography/.
import { mkdir, writeFile, rm } from 'node:fs/promises';

const token = process.env.INSTAGRAM_TOKEN?.trim().replace(/^["']|["']$/g, '');
const LIMIT = Number(process.env.INSTAGRAM_LIMIT ?? 30);
const API = 'https://graph.instagram.com/v27.0';
const IMG_DIR = 'src/assets/img/instagram';
const OUT = 'src/data/instagram.json';

if (!token) {
  console.log('[instagram] No INSTAGRAM_TOKEN set, skipping (Photos page will use local photos only).');
  process.exit(0);
}

const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url}';
const q = (base, path, params = '') =>
  fetch(`${base}${path}?${params}${params ? '&' : ''}access_token=${encodeURIComponent(token)}`).then(async (r) => ({
    ok: r.ok,
    status: r.status,
    body: await r.json().catch(() => ({})),
  }));

// Two kinds of token work:
//  - Instagram Login tokens (start with "IG") -> graph.instagram.com/me/media
//  - Facebook Login / Page tokens (start with "EAA") -> find the linked Instagram account, then its media
console.log(`[instagram] Token type: ${token.slice(0, 3)}… (${token.length} chars)`);
let result;
if (!token.startsWith('EAA')) {
  result = await q(API, '/me/media', `fields=${encodeURIComponent(fields)}&limit=${LIMIT}`);
} else {
  const FB = 'https://graph.facebook.com/v27.0';
  let me = await q(FB, '/me', 'fields=instagram_business_account');
  let igId = me.body?.instagram_business_account?.id;
  if (!igId) {
    const pages = await q(FB, '/me/accounts', 'fields=name,instagram_business_account');
    igId = pages.body?.data?.find((p) => p.instagram_business_account)?.instagram_business_account.id;
    if (!igId) console.error('[instagram] No Instagram account linked to this token:', JSON.stringify(pages.body).slice(0, 300));
  }
  result = igId
    ? await q(FB, `/${igId}/media`, `fields=${encodeURIComponent(fields)}&limit=${LIMIT}`)
    : { ok: false, status: 0, body: {} };
}
if (!result.ok) {
  console.error(`[instagram] API error ${result.status}: ${JSON.stringify(result.body).slice(0, 400)}`);
  console.error('[instagram] Continuing without Instagram posts.');
  process.exit(0); // never break the site build over this
}
const { data = [] } = result.body;

await rm(IMG_DIR, { recursive: true, force: true });
await mkdir(IMG_DIR, { recursive: true });

const posts = [];
for (const m of data) {
  // Photos use media_url; videos use their cover image; albums use the first photo.
  let url = m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url;
  if (m.media_type === 'CAROUSEL_ALBUM') {
    const first = m.children?.data?.find((c) => c.media_type === 'IMAGE');
    url = first?.media_url ?? url;
  }
  if (!url) continue;
  const img = await fetch(url);
  if (!img.ok) continue;
  const file = `${m.id}.jpg`;
  await writeFile(`${IMG_DIR}/${file}`, Buffer.from(await img.arrayBuffer()));
  posts.push({ id: m.id, file, caption: m.caption ?? '', permalink: m.permalink, timestamp: m.timestamp });
}
await writeFile(OUT, JSON.stringify(posts, null, 2));
console.log(`[instagram] Saved ${posts.length} posts.`);
