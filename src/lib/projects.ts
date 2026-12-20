import { getCollection } from 'astro:content';

export async function getProjects() {
  const all = await getCollection('projects', (p) => !p.data.draft);
  return all.sort((a, b) => a.data.order - b.data.order || (b.data.date ?? '').localeCompare(a.data.date ?? ''));
}

export const projectYear = (date?: string) => date?.slice(0, 4);
export function formatDate(date?: string) {
  if (!date) return undefined;
  const [y, m] = date.split('-').map(Number);
  return m ? new Date(y, m - 1).toLocaleString('en-US', { month: 'long', year: 'numeric' }) : String(y);
}
