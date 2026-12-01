// Content collections: the site's text, written in MDX files under src/content/.
// The schema checks each file's frontmatter during the build, so a missing or
// misspelled field stops the build with a clear message instead of a broken page.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Text pages: each file becomes one URL, e.g. pages/vender-vr.mdx -> /vender-vr/.
const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '*.mdx' }),
  schema: z.object({
    title: z.string(),       // browser tab and Google title (" | Guará Tickets" is added)
    heading: z.string(),     // the page's <h1>
    description: z.string(), // Google description, also shown under the heading
    breadcrumb: z.string(),  // short name in the "Início / ..." trail
  }),
});

// Frequently asked questions: one file per question, shown on /duvidas/ and partly on the home page.
const faq = defineCollection({
  loader: glob({ base: './src/content/faq', pattern: '*.mdx' }),
  schema: z.object({
    question: z.string(),
    order: z.number(),                   // position in the list
    onHome: z.boolean().default(false),  // also shown on the home page
  }),
});

export const collections = { pages, faq };
