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
    footer: z.object({
      heading: z.string(),
      details: z.array(z.string()),
      socialLinks: z.array(
        z.object({
          label: z.string(),
          link: z.url(),
          icon: z.enum(['event', 'facebook', 'group', 'mail']),
        }),
      ),
      quickLinksHeading: z.string(),
      quickLinks: z.array(
        z.object({
          label: z.string(),
          link: z.string(),
        }),
      ),
      map: z
        .object({
          embedLink: z.url().startsWith('https://www.google.com/maps/embed'),
          label: z.string(),
        })
        .optional(),
    }),
  }),
});

export const collections = { pages, settings };
