import { getCollection } from 'astro:content';

// Keeps the order of src/data/publications.yaml within each year.
export async function getPublications() {
  const all = await getCollection('publications');
  return all.map((p, i) => ({ ...p, i })).sort((a, b) => b.data.year - a.data.year || a.i - b.i);
}

export const isMe = (name: string) => /^(Joseph|Joey|J\.)( T\.?)? Costello$/.test(name);
