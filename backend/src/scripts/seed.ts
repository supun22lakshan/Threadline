import { connectDatabase } from '../config/db';
import { Product } from '../models/Product';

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