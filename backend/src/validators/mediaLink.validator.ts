import { z } from 'zod';

const safeHttpUrl = z.string().trim().url().max(2048).refine((value) => {
  try { return ['http:', 'https:'].includes(new URL(value).protocol); } catch { return false; }
}, 'URL must use http or https');

export const mediaLinkSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).optional().default(''),
  kind: z.enum(['website', 'video']),
  platform: z.string().trim().min(1).max(40),
  category: z.string().trim().max(50).optional().default('General'),
  url: safeHttpUrl,
  thumbnailUrl: z.union([safeHttpUrl, z.literal('')]).optional().default(''),
  published: z.boolean().optional(),
  displayOrder: z.number().int().min(0).max(10000).optional(),
});

export const updateMediaLinkSchema = mediaLinkSchema.partial();
