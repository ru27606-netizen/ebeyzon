import fs from 'fs';
import path from 'path';
import fetch from 'node-fetch';

const missingProducts = [
  {
    id: '5',
    image: "https://placeholder-image-service.onrender.com/image/300x300?prompt=Fresh ginger root with natural texture and earthy background&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM"
  },
  {
    id: '6',
    image: "https://placeholder-image-service.onrender.com/image/300x300?prompt=Luxury bed sheets in elegant bedroom setting with soft lighting&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM"
  },
  {
    id: '7',
    image: "https://placeholder-image-service.onrender.com/image/300x300?prompt=Decorative pillow covers with modern patterns arranged on stylish sofa&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM"
  },
  {
    id: '8',
    image: "https://placeholder-image-service.onrender.com/image/300x300?prompt=Fluffy white premium towels stacked in luxury bathroom setting&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM"
  },
  {
    id: '9',
    image: "https://placeholder-image-service.onrender.com/image/300x300?prompt=Cozy knitted blanket in warm colors draped over comfortable armchair&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM"
  },
  {
    id: '10',
    image: "https://placeholder-image-service.onrender.com/image/300x300?prompt=Colorful comfortable socks with patterns displayed on clean background&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM"
  },
  {
    id: '11',
    image: "https://placeholder-image-service.onrender.com/image/300x300?prompt=Stylish black leather jacket on mannequin with urban background&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM"
  },
  {
    id: '13',
    image: "https://placeholder-image-service.onrender.com/image/300x300?prompt=Sports equipment including balls, rackets and gear arranged on athletic field&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM"
  },
  {
    id: '15',
    image: "https://placeholder-image-service.onrender.com/image/300x300?prompt=Elegant Christmas cards with festive designs and winter decorations&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM"
  },
  {
    id: '16',
    image: "https://placeholder-image-service.onrender.com/image/300x300?prompt=Beautiful artificial Christmas tree decorated with lights in cozy living room&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM"
  },
  {
    id: '17',
    image: "https://placeholder-image-service.onrender.com/image/300x300?prompt=Festive Christmas decorations including ornaments, garlands and holiday lights&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM"
  }
];

async function downloadImage(url, filepath) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to fetch ${url}`);
  const buffer = await response.arrayBuffer();
  fs.writeFileSync(filepath, Buffer.from(buffer));
}

async function main() {
  for (const product of missingProducts) {
    const filepath = path.join(process.cwd(), 'public', 'images', `${product.id}.jpg`);
    console.log(`Downloading image for product ID ${product.id}...`);
    try {
      await downloadImage(product.image, filepath);
      console.log(`Saved to ${filepath}`);
    } catch (error) {
      console.error(`Error downloading image for product ID ${product.id}:`, error.message);
    }
  }
}

main().catch(console.error);
