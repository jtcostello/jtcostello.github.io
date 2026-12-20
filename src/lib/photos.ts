import { loadFolder } from './images';

export type Photo = { path: string; caption?: string; href?: string };

// Latest Instagram posts (if scripts/fetch-instagram.mjs has run), then the
// photos in src/assets/img/photography to fill out the gallery.
const igData = import.meta.glob<{ default: { file: string; caption: string; permalink: string }[] }>(
  '/src/data/instagram.json',
  { eager: true },
);

export async function getPhotos(): Promise<Photo[]> {
  const ig = Object.values(igData)[0]?.default ?? [];
  const igPhotos: Photo[] = ig.map((p) => ({
    path: `instagram/${p.file}`,
    caption: p.caption.split('\n')[0].slice(0, 140),
    href: p.permalink,
  }));

  const local = await loadFolder('photography');
  const featured = ['falldrone2023', 'winterdrone2023'];
  local.sort((a, b) => {
    const fa = featured.findIndex((f) => a.path.includes(f));
    const fb = featured.findIndex((f) => b.path.includes(f));
    return (fa === -1 ? 99 : fa) - (fb === -1 ? 99 : fb);
  });
  return [...igPhotos, ...local.map((p) => ({ path: p.path }))];
}
