import mongoose, { Document, Schema } from 'mongoose';

export type MediaLinkKind = 'website' | 'video';

export interface IMediaLink extends Document {
  title: string;
  description: string;
  kind: MediaLinkKind;
  platform: string;
  category: string;
  url: string;
  thumbnailUrl: string;
  published: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const mediaLinkSchema = new Schema<IMediaLink>({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, default: '', trim: true, maxlength: 500 },
  kind: { type: String, enum: ['website', 'video'], required: true },
  platform: { type: String, required: true, trim: true, maxlength: 40 },
  category: { type: String, default: 'General', trim: true, maxlength: 50 },
  url: { type: String, required: true, trim: true, maxlength: 2048 },
  thumbnailUrl: { type: String, default: '', trim: true, maxlength: 2048 },
  published: { type: Boolean, default: true },
  displayOrder: { type: Number, default: 0 },
}, { timestamps: true });

mediaLinkSchema.index({ published: 1, displayOrder: 1, createdAt: -1 });

export const MediaLink = mongoose.model<IMediaLink>('MediaLink', mediaLinkSchema);
