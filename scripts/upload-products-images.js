import fetch from 'node-fetch';
import fs from 'fs';
import path from 'path';
import FormData from 'form-data';

import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const productsFilePath = path.join(__dirname, 'products-data.json');
const uploadImageApiUrl = 'http://localhost:3002/api/upload-image';

async function uploadImage(imagePath) {
  try {
    let buffer;
    let fileName;

    if (imagePath.startsWith('http')) {
      const response = await fetch(imagePath);
      if (!response.ok) {
        throw new Error(`Failed to fetch image from ${imagePath}`);
      }
      buffer = await response.buffer();
      fileName = path.basename(imagePath.split('?')[0]);
    } else {
      // Local file
      const fullPath = path.join(__dirname, '..', 'public', imagePath);
      buffer = fs.readFileSync(fullPath);
      fileName = path.basename(imagePath);
    }

    const form = new FormData();
    form.append('file', buffer, { filename: fileName });
    form.append('provider', 's3');

    const uploadResponse = await fetch(uploadImageApiUrl, {
      method: 'POST',
      body: form,
    });

    if (!uploadResponse.ok) {
      throw new Error(`Upload failed for ${fileName}`);
    }

    const data = await uploadResponse.json();
    return data.url;
  } catch (error) {
    console.error('Error uploading image:', error);
    return null;
  }
}

async function main() {
  // Read products data from JSON file
  const productsData = JSON.parse(fs.readFileSync(productsFilePath, 'utf-8'));
  processProducts(productsData);
}
async function processProducts(productsData) {

  for (const product of productsData) {
    if (product.images && Array.isArray(product.images)) {
      const uploadedUrls = [];
      for (const imagePath of product.images) {
        if (imagePath) {
          console.log(`Uploading image for product ${product.name}...`);
          const uploadedUrl = await uploadImage(imagePath);
          if (uploadedUrl) {
            console.log(`Uploaded URL: ${uploadedUrl}`);
            uploadedUrls.push(uploadedUrl);
          } else {
            uploadedUrls.push(imagePath);
          }
        }
      }
      product.images = uploadedUrls;
    }
  }

  // Write updated products data back to file
  fs.writeFileSync(productsFilePath, JSON.stringify(productsData, null, 2), 'utf-8');
  console.log('Updated products data with CDN image URLs.');
}

main();
