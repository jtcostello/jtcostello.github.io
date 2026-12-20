import { getCollection } from 'astro:content';
import raw from '../data/publications.yaml?raw';

// Same order as src/data/publications.yaml (the collection itself isn't ordered).
const order = [...raw.matchAll(/^- id: (\S+)/gm)].map((m) => m[1]);

export async function getPublications() {
  const all = await getCollection('publications');
  return all.sort((a, b) => b.data.year - a.data.year || order.indexOf(a.id) - order.indexOf(b.id));
}

export const isMe = (name: string) => /^(Joseph|Joey|J\.)( T\.?)? Costello$/.test(name);
