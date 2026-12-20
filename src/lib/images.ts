import type { ImageMetadata } from 'astro';

// Every image under src/assets/img, keyed by its path relative to that folder.
const imageFiles = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/img/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}',
);
// Short looping videos (converted from GIFs) are served as plain files.
const videoFiles = import.meta.glob<string>('/src/assets/img/**/*.{mp4,webm}', {
  query: '?url',
  import: 'default',
});

const PREFIX = '/src/assets/img/';

export async function loadImage(path: string): Promise<ImageMetadata> {
  const loader = imageFiles[PREFIX + path];
  if (!loader) throw new Error(`Image not found: src/assets/img/${path}`);
  return (await loader()).default;
}

export async function loadVideo(path: string): Promise<string> {
  const loader = videoFiles[PREFIX + path];
  if (!loader) throw new Error(`Video not found: src/assets/img/${path}`);
  return loader();
}

export async function loadFolder(folder: string): Promise<{ path: string; img: ImageMetadata }[]> {
  const keys = Object.keys(imageFiles)
    .filter((k) => k.startsWith(PREFIX + folder + '/'))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  return Promise.all(keys.map(async (k) => ({ path: k.slice(PREFIX.length), img: (await imageFiles[k]()).default })));
}
