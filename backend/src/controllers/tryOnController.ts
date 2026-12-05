import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { createTryOnProvider } from '../services/tryOnProvider';

const MAX_IMAGE_BYTES = 700 * 1024;
const provider = createTryOnProvider();

function validImageDataUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > Math.ceil(MAX_IMAGE_BYTES * 4 / 3) + 100) return false;
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) return false;
  const buffer = Buffer.from(match[2], 'base64');
  if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) return false;
  if (match[1] === 'image/png') return buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (match[1] === 'image/jpeg') return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  return buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
}

export async function createTryOnPreview(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.userId) {
      res.status(401).json({ message: 'Sign in to use outfit preview' });
      return;
    }
    const { personImageDataUrl, garmentImageUrl, garmentName, consent } = req.body ?? {};
    if (consent !== true) {
      res.status(400).json({ message: 'Photo processing consent is required' });
      return;
    }
    if (!validImageDataUrl(personImageDataUrl)) {
      res.status(400).json({ message: 'Upload a valid PNG, JPEG or WebP photo up to 700 KB' });
      return;
    }
    if (typeof garmentImageUrl !== 'string' || !garmentImageUrl.startsWith('https://') ||
        typeof garmentName !== 'string' || !garmentName.trim() || garmentName.length > 120) {
      res.status(400).json({ message: 'Choose a valid garment' });
      return;
    }

    const result = await provider.generate({ personImageDataUrl, garmentImageUrl, garmentName: garmentName.trim() });
    res.json(result);
  } catch (error) {
    console.error('Try-on provider error:', error);
    res.status(502).json({ message: 'Outfit preview is temporarily unavailable. Your photo was not saved by ThreadLine.' });
  }
}
