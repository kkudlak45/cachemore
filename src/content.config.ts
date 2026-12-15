import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const pages = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    hero: z
      .object({
        heading: z.string(),
        subheading: z.string().optional(),
        buttonText: z.string().optional(),
        buttonLink: z.string().optional(),
      })
      .optional(),
  }),
});

const settings = defineCollection({
  loader: glob({ pattern: '*.{yaml,yml}', base: './src/content/settings' }),
  schema: z.object({
    siteName: z.string(),
    tagline: z.string(),
    contactEmail: z.email().optional(),
  }),
});

export const collections = { pages, settings };
