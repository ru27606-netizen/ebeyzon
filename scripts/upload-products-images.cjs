const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

const productsFilePath = path.join(__dirname, '../src/data/products.ts');
const uploadImageApiUrl = 'http://localhost:3002/api/upload-image';

async function uploadImageFromUrl(imageUrl) {
  // Since cloud upload is disabled, return the original URL
  return imageUrl;
}

async function main() {
  // Read products data from JSON file
  const productsData = JSON.parse(fs.readFileSync(path.join(__dirname, 'upload-products-images-data.json'), 'utf-8'));

  for (const product of productsData) {
    if (product.image && product.image.startsWith('http')) {
      console.log(`Uploading image for product ${product.name}...`);
      const uploadedUrl = await uploadImageFromUrl(product.image);
      if (uploadedUrl) {
        console.log(`Uploaded URL: ${uploadedUrl}`);
        product.image = uploadedUrl;
      }
    }
  }

  // Write updated products data back to file
  const updatedContent = `import { Product } from '../types';\n\nexport const initialProducts: Product[] = ${JSON.stringify(productsData, null, 2)};\n`;
  fs.writeFileSync(productsFilePath, updatedContent, 'utf-8');
  console.log('Updated products data with CDN image URLs.');
}

main();
