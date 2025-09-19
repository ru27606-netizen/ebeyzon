import fetch from 'node-fetch';

const apiUrl = 'http://localhost:3002/api/products';

async function clearProducts() {
  try {
    // Fetch all products
    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error('Failed to fetch products');
    }
    const products = await response.json();

    // Delete each product
    for (const product of products) {
      const deleteResponse = await fetch(`${apiUrl}/${product.id}`, {
        method: 'DELETE',
      });
      if (!deleteResponse.ok) {
        console.error(`Failed to delete product ${product.name}: ${deleteResponse.statusText}`);
      } else {
        console.log(`Deleted product: ${product.name}`);
      }
    }

    console.log('All products cleared from the API.');
  } catch (error) {
    console.error('Error clearing products:', error);
  }
}

clearProducts();
