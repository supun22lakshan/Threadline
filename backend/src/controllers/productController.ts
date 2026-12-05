import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Product } from '../models/Product';
import { PRODUCT_CATEGORIES } from '../types/product';
import type { CreateProductDto, ProductCategory } from '../types/product';

const CATEGORIES: readonly string[] = PRODUCT_CATEGORIES;

function isAllowedImageUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 2048) return false;
  if (/^\/assets\/products\/[a-z0-9-]+\.svg$/i.test(value)) return true;
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
}

function parseProductPayload(value: unknown): CreateProductDto | null {
  if (!value || typeof value !== 'object') return null;
  const body = value as Record<string, unknown>;
  const title = typeof body['title'] === 'string' ? body['title'].trim() : '';
  const description = typeof body['description'] === 'string' ? body['description'].trim() : '';
  const category = body['category'];
  const imageUrl = typeof body['imageUrl'] === 'string' ? body['imageUrl'].trim() : '';
  const price = Number(body['price']);
  const stock = Number(body['stock']);
  const sizes = body['sizes'];

  if (!title || title.length > 120 ||
      !description || description.length > 2000 ||
      !CATEGORIES.includes(String(category)) ||
      !isAllowedImageUrl(imageUrl) ||
      !Number.isFinite(price) || price <= 0 || price > 100000000 ||
      !Number.isInteger(stock) || stock < 0 || stock > 100000 ||
      !Array.isArray(sizes) || sizes.length < 1 || sizes.length > 12 ||
      !sizes.every((size) => typeof size === 'string' && size.trim().length > 0 && size.length <= 20) ||
      (body['isFeatured'] !== undefined && typeof body['isFeatured'] !== 'boolean') ||
      (body['isNewArrival'] !== undefined && typeof body['isNewArrival'] !== 'boolean') ||
      (body['isCustomizable'] !== undefined && typeof body['isCustomizable'] !== 'boolean')) return null;

  const colors = body['colors'];
  if (colors !== undefined && (!Array.isArray(colors) || colors.length > 24 ||
      !colors.every((color) => !!color && typeof color === 'object' &&
        typeof color.name === 'string' && color.name.trim().length > 0 &&
        typeof color.code === 'string' && color.code.trim().length > 0 &&
        typeof color.hex === 'string' && /^#[0-9a-fA-F]{6}$/.test(color.hex)))) return null;
  if (Array.isArray(colors) && new Set(colors.map((color: { code: string }) => color.code)).size !== colors.length) return null;

  const variants = body['variants'];
  if (Array.isArray(colors) && colors.length > 0 && (!Array.isArray(variants) || variants.length === 0)) return null;
  if (variants !== undefined) {
    if (!Array.isArray(variants) || variants.length > 200) return null;
    const validVariants = variants.every((entry) => {
      if (!entry || typeof entry !== 'object') return false;
      const variant = entry as Record<string, unknown>;
      const color = variant['color'] as Record<string, unknown> | undefined;
      const variantImages = variant['images'];
      return typeof variant['sku'] === 'string' && variant['sku'].trim().length > 0 &&
        typeof variant['size'] === 'string' && variant['size'].trim().length > 0 &&
        Number.isInteger(variant['stock']) && Number(variant['stock']) >= 0 && Number(variant['stock']) <= 100000 &&
        !!color && typeof color['name'] === 'string' && typeof color['code'] === 'string' &&
        typeof color['hex'] === 'string' && /^#[0-9a-fA-F]{6}$/.test(color['hex']) &&
        (variantImages === undefined || (Array.isArray(variantImages) && variantImages.length <= 10 &&
          variantImages.every((url) => isAllowedImageUrl(url))));
    });
    if (!validVariants) return null;
    if (new Set(variants.map((variant: { sku: string }) => variant.sku)).size !== variants.length) return null;
    if (variants.some((variant: { size: string; color: { code: string } }) =>
      !(sizes as string[]).includes(variant.size) ||
      (Array.isArray(colors) && !colors.some((color: { code: string }) => color.code === variant.color.code)))) return null;
    if (variants.length && variants.reduce((sum: number, variant: { stock: number }) => sum + variant.stock, 0) !== stock) return null;
  }

  const images = body['images'];
  if (images !== undefined && (!Array.isArray(images) || images.length > 20 ||
      !images.every((image) => !!image && typeof image === 'object' &&
        isAllowedImageUrl(image.url) && typeof image.alt === 'string' &&
        ['front', 'back', 'side', 'detail', 'lifestyle'].includes(image.view)))) return null;

  const fit = body['fit'];
  if (fit !== undefined && !['slim', 'regular', 'relaxed', 'oversized'].includes(String(fit))) return null;

  return {
    title, description, price, category: category as ProductCategory,
    sizes: [...new Set((sizes as string[]).map((size) => size.trim()))],
    imageUrl, stock, isFeatured: body['isFeatured'] === true,
    ...(colors !== undefined ? { colors: colors as CreateProductDto['colors'] } : {}),
    ...(variants !== undefined ? { variants: variants as CreateProductDto['variants'] } : {}),
    ...(images !== undefined ? { images: images as CreateProductDto['images'] } : {}),
    ...(typeof body['material'] === 'string' ? { material: body['material'].trim().slice(0, 100) } : {}),
    ...(fit !== undefined ? { fit: fit as CreateProductDto['fit'] } : {}),
    ...(typeof body['isNewArrival'] === 'boolean' ? { isNewArrival: body['isNewArrival'] } : {}),
    ...(typeof body['isCustomizable'] === 'boolean' ? { isCustomizable: body['isCustomizable'] } : {}),
    ...(Array.isArray(body['tags']) && body['tags'].length <= 20 &&
      body['tags'].every((tag) => typeof tag === 'string')
      ? { tags: [...new Set((body['tags'] as string[]).map((tag) => tag.trim().slice(0, 40)))] } : {}),
  };
}

export async function getProducts(req: Request, res: Response): Promise<void> {
  try {
    const filter: Record<string, unknown> = {};
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    if (category) {
      if (!CATEGORIES.includes(category)) {
        res.status(400).json({ message: 'Invalid category filter' });
        return;
      }
      filter.category = category;
    }
    if (req.query.customizable === 'true') filter.isCustomizable = true;
    if (req.query.featured === 'true') filter.isFeatured = true;
    if (req.query.new === 'true') filter.isNewArrival = true;
    const minPrice = req.query.minPrice === undefined ? undefined : Number(req.query.minPrice);
    const maxPrice = req.query.maxPrice === undefined ? undefined : Number(req.query.maxPrice);
    if ((minPrice !== undefined && (!Number.isFinite(minPrice) || minPrice < 0)) ||
        (maxPrice !== undefined && (!Number.isFinite(maxPrice) || maxPrice < 0)) ||
        (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice)) {
      res.status(400).json({ message: 'Invalid price range' });
      return;
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {
        ...(minPrice !== undefined ? { $gte: minPrice } : {}),
        ...(maxPrice !== undefined ? { $lte: maxPrice } : {}),
      };
    }
    const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
    res.json(products);
  } catch (error) {
    console.error('Product list error:', error);
    res.status(500).json({ message: 'Failed to fetch products' });
  }
}

export async function getProductById(req: Request, res: Response): Promise<void> {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({ message: 'Invalid product ID' });
      return;
    }
    const product = await Product.findById(req.params.id).lean();
    if (!product) { res.status(404).json({ message: 'Product not found' }); return; }
    res.json(product);
  } catch (error) {
    console.error('Product lookup error:', error);
    res.status(500).json({ message: 'Failed to fetch product' });
  }
}

export async function createProduct(req: Request, res: Response): Promise<void> {
  try {
    const payload = parseProductPayload(req.body);
    if (!payload) { res.status(400).json({ message: 'Product details are invalid' }); return; }
    const product = await Product.create(payload);
    res.status(201).json(product);
  } catch (error) {
    console.error('Product creation error:', error);
    res.status(400).json({ message: 'Failed to create product' });
  }
}

export async function updateProduct(req: Request, res: Response): Promise<void> {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({ message: 'Invalid product ID' }); return;
    }
    const product = await Product.findById(req.params.id);
    if (!product) { res.status(404).json({ message: 'Product not found' }); return; }
    const payload = parseProductPayload({
      title: req.body?.title ?? product.title,
      description: req.body?.description ?? product.description,
      price: req.body?.price ?? product.price,
      category: req.body?.category ?? product.category,
      sizes: req.body?.sizes ?? product.sizes,
      imageUrl: req.body?.imageUrl ?? product.imageUrl,
      stock: req.body?.stock ?? product.stock,
      isFeatured: req.body?.isFeatured ?? product.isFeatured,
      colors: req.body?.colors ?? product.colors,
      variants: req.body?.variants ?? product.variants,
      images: req.body?.images ?? product.images,
      material: req.body?.material ?? product.material,
      fit: req.body?.fit ?? product.fit,
      isNewArrival: req.body?.isNewArrival ?? product.isNewArrival,
      isCustomizable: req.body?.isCustomizable ?? product.isCustomizable,
      tags: req.body?.tags ?? product.tags,
    });
    if (!payload) { res.status(400).json({ message: 'Product details are invalid' }); return; }
    product.set(payload);
    await product.save();
    res.json(product);
  } catch (error) {
    console.error('Product update error:', error);
    res.status(400).json({ message: 'Failed to update product' });
  }
}

export async function deleteProduct(req: Request, res: Response): Promise<void> {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({ message: 'Invalid product ID' }); return;
    }
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) { res.status(404).json({ message: 'Product not found' }); return; }
    res.json({ message: 'Product deleted', id: product._id });
  } catch (error) {
    console.error('Product deletion error:', error);
    res.status(500).json({ message: 'Failed to delete product' });
  }
}
