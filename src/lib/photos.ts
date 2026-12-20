import { loadFolder } from './images';

// For now the gallery uses the photos in src/assets/img/photography.
// Later, a build step will pull recent posts from the Instagram API
// and they'll show up here in the same shape.
export async function getPhotos() {
  const photos = await loadFolder('photography');
  const featured = ['falldrone2023', 'winterdrone2023'];
  return photos.sort((a, b) => {
    const fa = featured.findIndex((f) => a.path.includes(f));
    const fb = featured.findIndex((f) => b.path.includes(f));
    return (fa === -1 ? 99 : fa) - (fb === -1 ? 99 : fb);
  });
}
