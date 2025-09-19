import fetch from 'node-fetch';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const apiUrl = 'http://localhost:3002/api/products';

async function uploadProduct(product) {
  try {
    // Check if product exists by name (or id if available)
    let existingProduct = null;
    if (product.id) {
      const getResponse = await fetch(`${apiUrl}/${product.id}`);
      if (getResponse.ok) {
        existingProduct = await getResponse.json();
      }
    }
    if (!existingProduct) {
      // Try to find by name if id not found
      const listResponse = await fetch(apiUrl);
      if (listResponse.ok) {
        const productsList = await listResponse.json();
        existingProduct = productsList.find(p => p.name === product.name);
      }
    }

  if (existingProduct) {
      // Include images property for update
      const updateData = { ...product, id: existingProduct.id };
      const updateResponse = await fetch(`${apiUrl}/${existingProduct.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });
      if (!updateResponse.ok) {
        throw new Error(`Failed to update product ${product.name}: ${updateResponse.statusText}`);
      }
      const updatedData = await updateResponse.json();
      console.log(`Updated product: ${product.name} with ID: ${updatedData.id}`);
      return updatedData;
    } else {
      // Include images property for create
      const createData = product;
      const createResponse = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(createData),
      });
      if (!createResponse.ok) {
        throw new Error(`Failed to upload product ${product.name}: ${createResponse.statusText}`);
      }
      const createdData = await createResponse.json();
      console.log(`Uploaded product: ${product.name} with ID: ${createdData.id}`);
      return createdData;
    }
  } catch (error) {
    console.error('Error uploading product:', error);
    return null;
  }
}

async function main() {
  // Read products data from JSON file
  const productsData = JSON.parse(fs.readFileSync(path.join(__dirname, 'products-data.json'), 'utf-8'));

  for (const product of productsData) {
    await uploadProduct(product);
  }

  console.log('All products uploaded to the API.');
}

main();
