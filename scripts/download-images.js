const fs = require('fs');
const path = require('path');

const products = [
  {
    "id": "1",
    "name": "Premium Pink Salt",
    "category": "Food & Grocery",
    "price": 12.99,
    "description": "Pure Himalayan pink salt, rich in minerals and perfect for cooking and seasoning.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Premium pink Himalayan salt crystals in elegant packaging&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 50,
    "featured": true
  },
  {
    "id": "2",
    "name": "Fresh Potatoes",
    "category": "Food & Grocery",
    "price": 3.99,
    "description": "Farm-fresh potatoes, perfect for cooking, baking, and frying.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Fresh organic potatoes in burlap sack with rustic farm background&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 100
  },
  {
    "id": "3",
    "name": "Basmati Rice",
    "category": "Food & Grocery",
    "price": 18.99,
    "description": "Premium long-grain basmati rice with authentic aroma and taste.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Premium basmati rice grains in traditional packaging with golden color&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 75
  },
  {
    "id": "4",
    "name": "Mixed Pulses",
    "category": "Food & Grocery",
    "price": 8.99,
    "description": "Nutritious mix of lentils and beans, high in protein and fiber.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Colorful assorted pulses and lentils in wooden bowls with rustic background&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 60
  },
  {
    "id": "5",
    "name": "Fresh Ginger",
    "category": "Food & Grocery",
    "price": 4.99,
    "description": "Fresh ginger root, perfect for cooking and health benefits.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Fresh ginger root with natural texture and earthy background&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 40
  },
  {
    "id": "6",
    "name": "Luxury Bed Sheets",
    "category": "Home & Living",
    "price": 79.99,
    "description": "Soft cotton bed sheets with elegant design and premium quality.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Luxury bed sheets in elegant bedroom setting with soft lighting&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 30,
    "featured": true
  },
  {
    "id": "7",
    "name": "Designer Pillow Covers",
    "category": "Home & Living",
    "price": 24.99,
    "description": "Beautiful pillow covers with modern patterns and soft fabric.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Decorative pillow covers with modern patterns arranged on stylish sofa&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 45
  },
  {
    "id": "8",
    "name": "Premium Towels",
    "category": "Home & Living",
    "price": 34.99,
    "description": "Absorbent and soft towels made from high-quality cotton.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Fluffy white premium towels stacked in luxury bathroom setting&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 55
  },
  {
    "id": "9",
    "name": "Cozy Blankets",
    "category": "Home & Living",
    "price": 89.99,
    "description": "Warm and comfortable blankets perfect for all seasons.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Cozy knitted blanket in warm colors draped over comfortable armchair&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 25,
    "featured": true
  },
  {
    "id": "10",
    "name": "Comfortable Socks",
    "category": "Fashion",
    "price": 12.99,
    "description": "Soft and durable socks for everyday comfort.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Colorful comfortable socks with patterns displayed on clean background&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 80
  },
  {
    "id": "11",
    "name": "Leather Jackets",
    "category": "Fashion",
    "price": 199.99,
    "description": "Stylish genuine leather jackets with modern design.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Stylish black leather jacket on mannequin with urban background&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 20,
    "featured": true
  },
  {
    "id": "12",
    "name": "Casual Hoodies",
    "category": "Fashion",
    "price": 49.99,
    "description": "Comfortable hoodies perfect for casual wear.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Comfortable casual hoodie in neutral color on clean studio background&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 65
  },
  {
    "id": "13",
    "name": "Sports Equipment Set",
    "category": "Sports & Recreation",
    "price": 129.99,
    "description": "Complete sports equipment set for various activities.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Sports equipment including balls, rackets and gear arranged on athletic field&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 35
  },
  {
    "id": "14",
    "name": "Surgical Instruments",
    "category": "Medical & Health",
    "price": 299.99,
    "description": "Professional grade surgical instruments for medical use.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Professional surgical instruments arranged in sterile medical setting&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 15
  },
  {
    "id": "15",
    "name": "Christmas Cards Set",
    "category": "Seasonal & Gifts",
    "price": 19.99,
    "description": "Beautiful Christmas cards with festive designs.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Elegant Christmas cards with festive designs and winter decorations&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 100
  },
  {
    "id": "16",
    "name": "Christmas Trees",
    "category": "Seasonal & Gifts",
    "price": 89.99,
    "description": "Artificial Christmas trees with realistic appearance.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Beautiful artificial Christmas tree decorated with lights in cozy living room&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 12,
    "featured": true
  },
  {
    "id": "17",
    "name": "Christmas Decorations",
    "category": "Seasonal & Gifts",
    "price": 39.99,
    "description": "Festive Christmas decoration items for home and office.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Festive Christmas decorations including ornaments, garlands and holiday lights&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 70
  }
];

async function downloadImage(url, filepath) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to fetch ${url}`);
  const buffer = await response.arrayBuffer();
  fs.writeFileSync(filepath, Buffer.from(buffer));
}

async function main() {
  for (const product of products) {
    if (product.image && product.image.startsWith('http')) {
      const filepath = path.join(__dirname, '..', 'public', 'images', `${product.id}.jpg`);
      console.log(`Downloading image for product ${product.name}...`);
      try {
        await downloadImage(product.image, filepath);
        product.image = `/images/${product.id}.jpg`;
        console.log(`Saved to ${filepath}`);
      } catch (error) {
        console.error(`Error downloading image for ${product.name}:`, error.message);
      }
    }
  }

  // Update src/data/products.ts
  const productsTsPath = path.join(__dirname, '..', 'src', 'data', 'products.ts');
  const content = `import { Product } from '../types';

export const initialProducts: Product[] = ${JSON.stringify(products, null, 2)};
`;
  fs.writeFileSync(productsTsPath, content, 'utf-8');
  console.log('Updated src/data/products.ts');

  // Update server/server.js seed data
  const serverJsPath = path.join(__dirname, '..', 'server', 'server.js');
  let serverContent = fs.readFileSync(serverJsPath, 'utf-8');
  // Replace the initialProducts array
  const start = serverContent.indexOf('const initialProducts = [');
  const end = serverContent.indexOf('];', start) + 2;
  const newInitialProducts = `const initialProducts = ${JSON.stringify(products.map(p => ({ ...p, featured: p.featured ? 1 : 0 })), null, 2)};`;
  serverContent = serverContent.substring(0, start) + newInitialProducts + serverContent.substring(end);
  fs.writeFileSync(serverJsPath, serverContent, 'utf-8');
  console.log('Updated server/server.js');
}

main().catch(console.error);
