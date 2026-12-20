import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Each project is one .mdx file in src/content/projects/.
// The file name becomes the URL: project_ledtable.mdx -> /projects/project_ledtable/
const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.string().optional(), // "2019-01"
      cover: image(),
      coverFit: z.enum(['cover', 'contain']).default('cover'),
      link: z.string().url().optional(), // card links straight here (e.g. a GitHub repo)
      order: z.number().default(5), // lower = shown first
      featured: z.boolean().default(false), // shown on the home page
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects };
