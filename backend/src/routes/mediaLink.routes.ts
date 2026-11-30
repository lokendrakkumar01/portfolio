import { Router } from 'express';
import { createMediaLink, deleteMediaLink, getMediaLinks, updateMediaLink } from '../controllers/mediaLink.controller';
import { protect, adminOnly, optionalAuth } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { mediaLinkSchema, updateMediaLinkSchema } from '../validators/mediaLink.validator';

const router = Router();
router.get('/', optionalAuth, getMediaLinks);
router.post('/', protect, adminOnly, validate(mediaLinkSchema), createMediaLink);
router.put('/:id', protect, adminOnly, validate(updateMediaLinkSchema), updateMediaLink);
router.delete('/:id', protect, adminOnly, deleteMediaLink);
export default router;
