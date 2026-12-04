import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Shared SEO bounds (see research spec 4.7, mistake #1):
// a page/post with a too-short or too-long title/description must FAIL the build.
const seoFields = {
  title: z.string().min(15).max(70),
  description: z.string().min(120).max(170),
  publishDate: z.coerce.date(),
  tags: z.array(z.string()).min(1).max(8),
};

const menu = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/menu' }),
  schema: ({ image }) =>
    z.object({
      ...seoFields,
      priceVnd: z.number().int().positive(),
      priceUsd: z.number().positive(),
      category: z.enum(['Coffee', 'Tea & Smoothies', 'Food']),
      featured: z.boolean().default(false),
      image: image().optional(),
      imageAlt: z.string().min(10).max(140).optional(),
    }),
});

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      ...seoFields,
      image: image().optional(),
      imageAlt: z.string().min(10).max(140).optional(),
    }),
});

export const collections = { menu, posts };
