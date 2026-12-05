import mongoose, { Document, Schema } from 'mongoose';

export interface CustomArtworkDocument extends Document {
  ownerId: mongoose.Types.ObjectId;
  filename: string;
  contentType: 'image/png' | 'image/jpeg' | 'image/webp';
  size: number;
  sha256: string;
  data: Buffer;
  createdAt: Date;
}

const customArtworkSchema = new Schema<CustomArtworkDocument>({
  ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  filename: { type: String, required: true, maxlength: 120 },
  contentType: { type: String, enum: ['image/png', 'image/jpeg', 'image/webp'], required: true },
  size: { type: Number, required: true, min: 1, max: 716800 },
  sha256: { type: String, required: true, match: /^[a-f0-9]{64}$/ },
  data: { type: Buffer, required: true, select: false },
}, { timestamps: { createdAt: true, updatedAt: false } });

customArtworkSchema.index({ ownerId: 1, createdAt: -1 });

export const CustomArtwork = mongoose.model<CustomArtworkDocument>('CustomArtwork', customArtworkSchema);
