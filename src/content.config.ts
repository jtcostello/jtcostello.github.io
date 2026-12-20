import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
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

// Papers live in one YAML file: src/data/publications.yaml
const publications = defineCollection({
  loader: file('src/data/publications.yaml'),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()),
    etAl: z.boolean().default(false),
    venue: z.string(),
    year: z.number(),
    links: z
      .object({ url: z.string(), pdf: z.string(), doi: z.string(), html: z.string(), code: z.string(), blog: z.string(), patent: z.string() })
      .partial()
      .default({}),
    preview: z.string().optional(), // file in src/assets/img/publication_preview/
    highlight: z.string().optional(),
    brief: z.string().optional(),
  }),
});

export const collections = { projects, publications };
