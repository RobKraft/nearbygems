import { defineCollection, z } from 'astro:content';

// Places: restaurants, parks, attractions, free/low-key activities. Curated
// directly as Markdown files for the MVP (see REQUIREMENTS.md FR11). `verified`
// tracks whether a human has confirmed the address/hours/link are current —
// seed content ships with verified: false until the site owner checks it.
const places = defineCollection({
  type: 'content',
  schema: z.object({
    name: z.string(),
    category: z.enum([
      'restaurant',
      'park',
      'activity',
      'attraction',
      'free',
      'entertainment',
      'shopping',
      'other',
    ]),
    description: z.string(),
    city: z.string(),
    address: z.string(),
    lat: z.number(),
    lng: z.number(),
    link: z.string().url(),
    tags: z.array(z.string()).default([]),
    status: z.enum(['open', 'closed']).default('open'),
    openedDate: z.coerce.date().optional(),
    closedDate: z.coerce.date().optional(),
    verified: z.boolean().default(false),
    image: z.string().optional(),
  }),
});

// Events: things that aren't open year-round (annual festivals, seasonal
// markets). `occurrences` lists known upcoming date ranges directly rather than
// computing recurrence, matching the admin-curated content model.
const events = defineCollection({
  type: 'content',
  schema: z.object({
    name: z.string(),
    category: z.enum(['festival', 'seasonal', 'market', 'entertainment', 'other']),
    description: z.string(),
    city: z.string(),
    address: z.string().optional(),
    lat: z.number(),
    lng: z.number(),
    link: z.string().url(),
    tags: z.array(z.string()).default([]),
    occurrences: z
      .array(
        z.object({
          start: z.coerce.date(),
          end: z.coerce.date(),
          label: z.string().optional(),
        }),
      )
      .default([]),
    verified: z.boolean().default(false),
  }),
});

export const collections = { places, events };
