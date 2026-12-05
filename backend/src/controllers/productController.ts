import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Product } from '../models/Product';
import type { CreateProductDto, ProductCategory } from '../types/product';

const CATEGORIES: ProductCategory[] = ['Men', 'Women', 'Accessories'];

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

  let imageIsSecure = false;
  try {
    imageIsSecure = new URL(imageUrl).protocol === 'https:';
  } catch {
    imageIsSecure = false;
  }

  if (!title || title.length > 120 ||
      !description || description.length > 2000 ||
      !CATEGORIES.includes(category as ProductCategory) ||
      !imageIsSecure ||
      !Number.isFinite(price) || price <= 0 || price > 100000000 ||
      !Number.isInteger(stock) || stock < 0 || stock > 100000 ||
      !Array.isArray(sizes) || sizes.length < 1 || sizes.length > 12 ||
      !sizes.every((size) => typeof size === 'string' && size.trim().length > 0 && size.length <= 20) ||
      (body['isFeatured'] !== undefined && typeof body['isFeatured'] !== 'boolean')) {
    return null;
  }

  return {
    title,
    description,
    price,
    category: category as ProductCategory,
    sizes: [...new Set((sizes as string[]).map((size) => size.trim()))],
    imageUrl,
    stock,
    isFeatured: body['isFeatured'] === true,
  };
}

export async function getProducts(req: Request, res: Response): Promise<void> {
  try {
    const filter: Record<string, unknown> = {};
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;

    if (category) {
      if (!CATEGORIES.includes(category as ProductCategory)) {
        res.status(400).json({ message: 'Invalid category filter' });
        return;
      }
      filter.category = category;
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
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }
    res.json(product);
  } catch (error) {
    console.error('Product lookup error:', error);
    res.status(500).json({ message: 'Failed to fetch product' });
  }
}

export async function createProduct(req: Request, res: Response): Promise<void> {
  try {
    const payload = parseProductPayload(req.body);
    if (!payload) {
      res.status(400).json({ message: 'Product details are invalid' });
      return;
    }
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
      res.status(400).json({ message: 'Invalid product ID' });
      return;
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    const payload = parseProductPayload({
      title: req.body?.title ?? product.title,
      description: req.body?.description ?? product.description,
      price: req.body?.price ?? product.price,
      category: req.body?.category ?? product.category,
      sizes: req.body?.sizes ?? product.sizes,
      imageUrl: req.body?.imageUrl ?? product.imageUrl,
      stock: req.body?.stock ?? product.stock,
      isFeatured: req.body?.isFeatured ?? product.isFeatured,
    });
    if (!payload) {
      res.status(400).json({ message: 'Product details are invalid' });
      return;
    }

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
      res.status(400).json({ message: 'Invalid product ID' });
      return;
    }
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }
    res.json({ message: 'Product deleted', id: product._id });
  } catch (error) {
    console.error('Product deletion error:', error);
    res.status(500).json({ message: 'Failed to delete product' });
  }
}
