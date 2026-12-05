import { connectDatabase } from '../config/db';
import { Product } from '../models/Product';


const forest = { name: 'Forest', hex: '#34483d', code: 'forest' };
const ivory = { name: 'Ivory', hex: '#e9e4d8', code: 'ivory' };
const black = { name: 'Black', hex: '#242424', code: 'black' };
const stone = { name: 'Stone', hex: '#aaa397', code: 'stone' };
const clay = { name: 'Clay', hex: '#b8785b', code: 'clay' };
const navy = { name: 'Navy', hex: '#26394b', code: 'navy' };

function makeVariants(prefix: string, colors: typeof forest[], sizes: string[], stockPerVariant: number) {
  return colors.flatMap((color) => sizes.map((size) => ({
    sku: `${prefix}-${color.code.toUpperCase()}-${size}`,
    color,
    size,
    stock: stockPerVariant,
  })));
}

const seedProducts = [
  {
    title: 'Classic Oxford Shirt',
    description: 'Premium cotton oxford shirt with a relaxed fit.',
    price: 4500,
    category: 'Men' as const,
    sizes: ['S', 'M', 'L', 'XL'],
    imageUrl: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&q=85',
    stock: 25,
    isFeatured: true,
  },
  {
    title: 'Linen Summer Dress',
    description: 'Breathable linen dress perfect for warm weather.',
    price: 6200,
    category: 'Women' as const,
    sizes: ['XS', 'S', 'M', 'L'],
    imageUrl: 'https://images.unsplash.com/photo-1747396206869-75ea57b325ce?w=900&q=85',
    stock: 18,
    isFeatured: true,
  },
  {
    title: 'Leather Belt',
    description: 'Handcrafted full-grain leather belt with brass buckle.',
    price: 2800,
    category: 'Accessories' as const,
    sizes: ['32', '34', '36', '38'],
    imageUrl: 'https://images.unsplash.com/photo-1603805752838-aa579d77da72?w=900&q=85',
    stock: 40,
    isFeatured: false,
  },
  {
    title: 'Slim Fit Chinos',
    description: 'Stretch cotton chinos in a modern slim silhouette.',
    price: 3900,
    category: 'Men' as const,
    sizes: ['30', '32', '34', '36'],
    imageUrl: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&q=85',
    stock: 30,
    isFeatured: false,
  },
  {
    title: 'Cashmere Wrap Scarf',
    description: 'Soft cashmere blend scarf in neutral tones.',
    price: 3500,
    category: 'Women' as const,
    sizes: ['One Size'],
    imageUrl: 'https://images.unsplash.com/photo-1737098150410-a82d4950ef16?w=900&q=85',
    stock: 22,
    isFeatured: true,
  },
  {
    title: 'Canvas Tote Bag',
    description: 'Durable organic canvas tote with interior pocket.',
    price: 2200,
    category: 'Accessories' as const,
    sizes: ['One Size'],
    imageUrl: 'https://images.unsplash.com/photo-1548863227-3af567fc3b27?w=900&q=85',
    stock: 50,
    isFeatured: false,
  },

  {
    title: 'Oversized Essential Tee',
    description: 'A heavyweight cotton tee with a relaxed dropped-shoulder silhouette.',
    price: 3200,
    category: 'Oversized Tees' as const,
    sizes: ['S', 'M', 'L', 'XL'],
    imageUrl: '/assets/products/oversized-tee.svg',
    stock: 96,
    isFeatured: true,
    isNewArrival: true,
    isCustomizable: true,
    material: '100% heavyweight cotton',
    fit: 'oversized' as const,
    colors: [forest, ivory, black],
    variants: makeVariants('OT01', [forest, ivory, black], ['S', 'M', 'L', 'XL'], 8),
    tags: ['streetwear', 'everyday', 'customizable'],
  },
  {
    title: 'Heavyweight Everyday Hoodie',
    description: 'A premium fleece hoodie with a structured hood and soft brushed interior.',
    price: 7800,
    category: 'Hoodies & Sweatshirts' as const,
    sizes: ['S', 'M', 'L', 'XL'],
    imageUrl: '/assets/products/hoodie.svg',
    stock: 72,
    isFeatured: true,
    isNewArrival: true,
    isCustomizable: true,
    material: 'Cotton fleece blend',
    fit: 'relaxed' as const,
    colors: [black, forest, stone],
    variants: makeVariants('HD01', [black, forest, stone], ['S', 'M', 'L', 'XL'], 6),
    tags: ['hoodie', 'streetwear', 'customizable'],
  },
  {
    title: 'Relaxed Casual Shirt',
    description: 'An easy-wearing button-up shirt designed for everyday layering.',
    price: 5200,
    category: 'Casual Shirts' as const,
    sizes: ['S', 'M', 'L', 'XL'],
    imageUrl: '/assets/products/casual-shirt.svg',
    stock: 60,
    isFeatured: false,
    isNewArrival: true,
    isCustomizable: true,
    material: 'Cotton poplin',
    fit: 'relaxed' as const,
    colors: [ivory, stone, navy],
    variants: makeVariants('CS01', [ivory, stone, navy], ['S', 'M', 'L', 'XL'], 5),
    tags: ['casual', 'smart-casual', 'customizable'],
  },
  {
    title: 'Performance Activewear Set',
    description: 'A coordinated training set with a flexible feel for everyday movement.',
    price: 6900,
    category: 'Activewear' as const,
    sizes: ['S', 'M', 'L'],
    imageUrl: '/assets/products/activewear.svg',
    stock: 36,
    isFeatured: true,
    isNewArrival: true,
    isCustomizable: false,
    material: 'Recycled performance blend',
    fit: 'slim' as const,
    colors: [forest, black],
    variants: makeVariants('AW01', [forest, black], ['S', 'M', 'L'], 6),
    tags: ['activewear', 'training', 'performance'],
  },
  {
    title: 'Urban Streetwear Set',
    description: 'A coordinated relaxed-fit set for a clean modern streetwear look.',
    price: 8500,
    category: 'Streetwear Sets' as const,
    sizes: ['S', 'M', 'L', 'XL'],
    imageUrl: '/assets/products/streetwear-set.svg',
    stock: 48,
    isFeatured: true,
    isNewArrival: true,
    isCustomizable: true,
    material: 'Cotton blend',
    fit: 'oversized' as const,
    colors: [clay, black],
    variants: makeVariants('SS01', [clay, black], ['S', 'M', 'L', 'XL'], 6),
    tags: ['streetwear', 'matching-set', 'customizable'],
  },
];

async function seed(): Promise<void> {
  await connectDatabase();

  const operations = seedProducts.map((product) => {
    const { imageUrl, ...insertFields } = product;
    return {
      updateOne: {
        filter: { title: product.title },
        update: {
          $set: { imageUrl },
          $setOnInsert: insertFields,
        },
        upsert: true,
      },
    };
  });

  const result = await Product.bulkWrite(operations);
  console.log(
    `Catalogue image sync completed. Inserted ${result.upsertedCount} missing products and updated ${result.modifiedCount} existing image records.`
  );
  await Product.db.close();
}

seed().catch(async (err) => {
  console.error(err);
  await Product.db.close().catch(() => undefined);
  process.exit(1);
});