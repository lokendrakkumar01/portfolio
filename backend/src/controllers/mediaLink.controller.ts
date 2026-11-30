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
  const item = await MediaLink.create(req.body);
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
