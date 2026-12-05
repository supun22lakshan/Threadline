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
    imageUrl: 'https://notperfectlinen.com/cdn/shop/products/DSC_2572.jpg?v=1676451135&width=1280',
    stock: 18,
    isFeatured: true,
  },
  {
    title: 'Leather Belt',
    description: 'Handcrafted full-grain leather belt with brass buckle.',
    price: 2800,
    category: 'Accessories' as const,
    sizes: ['32', '34', '36', '38'],
    imageUrl: 'https://deltoroshoes.com/cdn/shop/files/ClassicBelt-BlackLeather2-PDP.png?v=1749892911&width=800',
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
    imageUrl: 'https://www.nomadicocashmere.com/cdn/shop/files/scarf2.png?crop=center&height=1200&v=1772394013&width=900',
    stock: 22,
    isFeatured: true,
  },
  {
    title: 'Canvas Tote Bag',
    description: 'Durable organic canvas tote with interior pocket.',
    price: 2200,
    category: 'Accessories' as const,
    sizes: ['One Size'],
    imageUrl: 'https://joshuvela.com/cdn/shop/products/01-22-2021-joshuvela-studio-product1380_2048x.jpg?v=1632789946',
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