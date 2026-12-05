import { createHash } from 'node:crypto';
import mongoose from 'mongoose';
import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { CustomArtwork } from '../models/CustomArtwork';

const MAX_BYTES = 700 * 1024;

function isValidImageSignature(buffer: Buffer, mime: string): boolean {
  if (mime === 'image/png') return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (mime === 'image/jpeg') return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mime === 'image/webp') return buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  return false;
}

export async function uploadCustomArtwork(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.userId || !mongoose.isValidObjectId(req.user.userId)) {
      res.status(401).json({ message: 'Sign in to save custom artwork' });
      return;
    }
    const dataUrl = req.body?.dataUrl;
    const filename = typeof req.body?.filename === 'string' ? req.body.filename.trim().slice(0, 120) : 'customer-design';
    if (typeof dataUrl !== 'string' || dataUrl.length > Math.ceil(MAX_BYTES * 4 / 3) + 100) {
      res.status(400).json({ message: 'Artwork is missing or exceeds the 700 KB limit' });
      return;
    }
    const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ message: 'Only PNG, JPEG and WebP artwork is supported' });
      return;
    }
    const contentType = match[1] as 'image/png' | 'image/jpeg' | 'image/webp';
    const data = Buffer.from(match[2], 'base64');
    if (!data.length || data.length > MAX_BYTES || !isValidImageSignature(data, contentType)) {
      res.status(400).json({ message: 'Artwork file is invalid or exceeds the 700 KB limit' });
      return;
    }

    const artwork = await CustomArtwork.create({
      ownerId: req.user.userId,
      filename: filename || 'customer-design',
      contentType,
      size: data.length,
      sha256: createHash('sha256').update(data).digest('hex'),
      data,
    });
    res.status(201).json({ artworkId: artwork.id, filename: artwork.filename, size: artwork.size });
  } catch (error) {
    console.error('Custom artwork upload error:', error);
    res.status(500).json({ message: 'Unable to save custom artwork' });
  }
}

export async function getCustomArtwork(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.userId || !mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({ message: 'Invalid artwork request' });
      return;
    }
    const artwork = await CustomArtwork.findById(req.params.id).select('+data');
    if (!artwork) {
      res.status(404).json({ message: 'Artwork not found' });
      return;
    }
    if (artwork.ownerId.toString() !== req.user.userId && req.user.role !== 'admin') {
      res.status(403).json({ message: 'You cannot access this artwork' });
      return;
    }
    res.setHeader('Content-Type', artwork.contentType);
    res.setHeader('Content-Length', artwork.size);
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(artwork.data);
  } catch (error) {
    console.error('Custom artwork retrieval error:', error);
    res.status(500).json({ message: 'Unable to retrieve artwork' });
  }
}
