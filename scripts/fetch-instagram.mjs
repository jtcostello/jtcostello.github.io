// Pulls your latest Instagram posts through the official Instagram API
// (Instagram API with Instagram Login) and saves them for the Photos page.
//
//   INSTAGRAM_TOKEN=... node scripts/fetch-instagram.mjs
//
// Writes images to src/assets/img/instagram/ and a list to src/data/instagram.json.
// Both are generated files (git-ignored). With no token it does nothing, and the
// Photos page just shows the photos in src/assets/img/photography/.
import { mkdir, writeFile, rm } from 'node:fs/promises';

const token = process.env.INSTAGRAM_TOKEN;
const LIMIT = Number(process.env.INSTAGRAM_LIMIT ?? 30);
const API = 'https://graph.instagram.com/v27.0';
const IMG_DIR = 'src/assets/img/instagram';
const OUT = 'src/data/instagram.json';

if (!token) {
  console.log('[instagram] No INSTAGRAM_TOKEN set, skipping (Photos page will use local photos only).');
  process.exit(0);
}

const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url}';
const res = await fetch(`${API}/me/media?fields=${encodeURIComponent(fields)}&limit=${LIMIT}&access_token=${token}`);
if (!res.ok) {
  console.error(`[instagram] API error ${res.status}: ${await res.text()}`);
  console.error('[instagram] Continuing without Instagram posts.');
  process.exit(0); // never break the site build over this
}
const { data = [] } = await res.json();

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
