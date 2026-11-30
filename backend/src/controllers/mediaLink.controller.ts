import { Request, Response } from 'express';
import { MediaLink } from '../models/MediaLink';
import { asyncHandler } from '../utils/asyncHandler';
import { sendError, sendSuccess } from '../utils/response';
import { isUserAdminRequest } from '../utils/adminCheck';

export const getMediaLinks = asyncHandler(async (req: Request, res: Response) => {
  const filter = isUserAdminRequest(req) ? {} : { published: true };
  const items = await MediaLink.find(filter).sort({ displayOrder: 1, createdAt: -1 }).lean();
  sendSuccess(res, items);
});

export const createMediaLink = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as Record<string, unknown>;
  const url = String(input.url);
  const parsedUrl = new URL(url);
  const host = parsedUrl.hostname.replace(/^www\./i, '');
  const hostName = host.split('.')[0].replace(/[-_]/g, ' ');
  const platformByHost: Record<string, string> = {
    'youtube.com': 'YouTube', 'youtu.be': 'YouTube', 'instagram.com': 'Instagram',
    'tiktok.com': 'TikTok', 'facebook.com': 'Facebook', 'fb.watch': 'Facebook',
    'vimeo.com': 'Vimeo', 'linkedin.com': 'LinkedIn', 'x.com': 'X', 'twitter.com': 'X',
  };
  const platform = String(input.platform || platformByHost[host] || hostName || 'Website');
  const isVideo = /youtube\.com|youtu\.be|vimeo\.com|tiktok\.com|fb\.watch/i.test(host)
    || /\/(reel|reels|shorts|video)\//i.test(parsedUrl.pathname)
    || /\.(mp4|webm|mov|m4v)(?:$|\/)/i.test(parsedUrl.pathname);
  const item = await MediaLink.create({
    ...input,
    title: String(input.title || hostName || 'Shared link').slice(0, 120),
    platform,
    kind: input.kind || (isVideo ? 'video' : 'website'),
    category: input.category || 'General',
  });
  sendSuccess(res, item, 'Link or video added', 201);
});

export const updateMediaLink = asyncHandler(async (req: Request, res: Response) => {
  const item = await MediaLink.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!item) return sendError(res, 'Link or video not found', 404);
  sendSuccess(res, item, 'Link or video updated');
});

export const deleteMediaLink = asyncHandler(async (req: Request, res: Response) => {
  const item = await MediaLink.findByIdAndDelete(req.params.id);
  if (!item) return sendError(res, 'Link or video not found', 404);
  sendSuccess(res, null, 'Link or video deleted');
});
