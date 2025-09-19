import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import path from 'path';
import multer from 'multer';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'public', 'uploads')));

// Setup multer for file uploads
const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Use original filename or generate unique name
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

// Database setup
const dbPath = path.join(__dirname, 'ecommerce.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    initializeDatabase();
  }
});

app.post('/api/upload-image', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  // Construct the URL to access the uploaded file
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ url: fileUrl });
});

// Initialize database tables
function initializeDatabase() {
  const createProductsTable = `
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      description TEXT,
      image TEXT,
      images TEXT,
      stock INTEGER NOT NULL,
      featured INTEGER DEFAULT 0
    )
  `;

  const createOrdersTable = `
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customerName TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      items TEXT NOT NULL, -- JSON stringified CartItem[]
      total REAL NOT NULL,
      date TEXT NOT NULL,
      status TEXT NOT NULL
    )
  `;

  const createInquiriesTable = `
    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      productId TEXT NOT NULL,
      productName TEXT NOT NULL,
      customerName TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      quantity INTEGER NOT NULL,
      message TEXT,
      date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending'
    )
  `;

  const createReviewsTable = `
    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      productId TEXT NOT NULL,
      author TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending'
    )
  `;

  db.run(createProductsTable, (err) => {
    if (err) {
      console.error('Error creating products table:', err.message);
    } else {
      console.log('Products table created or already exists.');
      seedInitialData();
    }
  });

  db.run(createOrdersTable, (err) => {
    if (err) {
      console.error('Error creating orders table:', err.message);
    } else {
      console.log('Orders table created or already exists.');
    }
  });

  db.run(createInquiriesTable, (err) => {
    if (err) {
      console.error('Error creating inquiries table:', err.message);
    } else {
      console.log('Inquiries table created or already exists.');
    }
  });

  db.run(createReviewsTable, (err) => {
    if (err) {
      console.error('Error creating reviews table:', err.message);
    } else {
      console.log('Reviews table created or already exists.');
    }
  });
}

  // Seed initial data
  function seedInitialData() {
    const initialProducts = [
    {
      "id": "1",
      "name": "Premium Pink Salt",
      "category": "Food & Grocery",
      "price": 12.99,
      "description": "Pure Himalayan pink salt, rich in minerals and perfect for cooking and seasoning.",
      "image": "/images/1.jpg",
      "images": '["/images/1.jpg"]',
      "stock": 50,
      "featured": 1
    },
    {
      "id": "2",
      "name": "Fresh Potatoes",
      "category": "Food & Grocery",
      "price": 3.99,
      "description": "Farm-fresh potatoes, perfect for cooking, baking, and frying.",
      "image": "/images/2.jpg",
      "images": '["/images/2.jpg"]',
      "stock": 100,
      "featured": 0
    },
  {
    "id": "3",
    "name": "Basmati Rice",
    "category": "Food & Grocery",
    "price": 18.99,
    "description": "Premium long-grain basmati rice with authentic aroma and taste.",
    "image": "/images/3.jpg",
    "stock": 75,
    "featured": 0
  },
  {
    "id": "4",
    "name": "Mixed Pulses",
    "category": "Food & Grocery",
    "price": 8.99,
    "description": "Nutritious mix of lentils and beans, high in protein and fiber.",
    "image": "/images/4.jpg",
    "stock": 60,
    "featured": 0
  },
  {
    "id": "5",
    "name": "Fresh Ginger",
    "category": "Food & Grocery",
    "price": 4.99,
    "description": "Fresh ginger root, perfect for cooking and health benefits.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Fresh ginger root with natural texture and earthy background&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 40,
    "featured": 0
  },
  {
    "id": "6",
    "name": "Luxury Bed Sheets",
    "category": "Home & Living",
    "price": 79.99,
    "description": "Soft cotton bed sheets with elegant design and premium quality.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Luxury bed sheets in elegant bedroom setting with soft lighting&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 30,
    "featured": 1
  },
  {
    "id": "7",
    "name": "Designer Pillow Covers",
    "category": "Home & Living",
    "price": 24.99,
    "description": "Beautiful pillow covers with modern patterns and soft fabric.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Decorative pillow covers with modern patterns arranged on stylish sofa&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 45,
    "featured": 0
  },
  {
    "id": "8",
    "name": "Premium Towels",
    "category": "Home & Living",
    "price": 34.99,
    "description": "Absorbent and soft towels made from high-quality cotton.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Fluffy white premium towels stacked in luxury bathroom setting&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 55,
    "featured": 0
  },
  {
    "id": "9",
    "name": "Cozy Blankets",
    "category": "Home & Living",
    "price": 89.99,
    "description": "Warm and comfortable blankets perfect for all seasons.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Cozy knitted blanket in warm colors draped over comfortable armchair&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 25,
    "featured": 1
  },
  {
    "id": "10",
    "name": "Comfortable Socks",
    "category": "Fashion",
    "price": 12.99,
    "description": "Soft and durable socks for everyday comfort.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Colorful comfortable socks with patterns displayed on clean background&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 80,
    "featured": 0
  },
  {
    "id": "11",
    "name": "Leather Jackets",
    "category": "Fashion",
    "price": 199.99,
    "description": "Stylish genuine leather jackets with modern design.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Stylish black leather jacket on mannequin with urban background&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 20,
    "featured": 1
  },
  {
    "id": "12",
    "name": "Casual Hoodies",
    "category": "Fashion",
    "price": 49.99,
    "description": "Comfortable hoodies perfect for casual wear.",
    "image": "/images/12.jpg",
    "stock": 65,
    "featured": 0
  },
  {
    "id": "13",
    "name": "Sports Equipment Set",
    "category": "Sports & Recreation",
    "price": 129.99,
    "description": "Complete sports equipment set for various activities.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Sports equipment including balls, rackets and gear arranged on athletic field&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 35,
    "featured": 0
  },
  {
    "id": "14",
    "name": "Surgical Instruments",
    "category": "Medical & Health",
    "price": 299.99,
    "description": "Professional grade surgical instruments for medical use.",
    "image": "/images/14.jpg",
    "stock": 15,
    "featured": 0
  },
  {
    "id": "15",
    "name": "Christmas Cards Set",
    "category": "Seasonal & Gifts",
    "price": 19.99,
    "description": "Beautiful Christmas cards with festive designs.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Elegant Christmas cards with festive designs and winter decorations&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 100,
    "featured": 0
  },
  {
    "id": "16",
    "name": "Christmas Trees",
    "category": "Seasonal & Gifts",
    "price": 89.99,
    "description": "Artificial Christmas trees with realistic appearance.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Beautiful artificial Christmas tree decorated with lights in cozy living room&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 12,
    "featured": 1
  },
  {
    "id": "17",
    "name": "Christmas Decorations",
    "category": "Seasonal & Gifts",
    "price": 39.99,
    "description": "Festive Christmas decoration items for home and office.",
    "image": "https://placeholder-image-service.onrender.com/image/300x300?prompt=Festive Christmas decorations including ornaments, garlands and holiday lights&id=9a7a9311-2a98-4468-bbf1-e39f6861f2bf&customer_id=cus_T45864VgUGlNhM",
    "stock": 70,
    "featured": 0
  }
];

  // Check if data already exists
  db.get("SELECT COUNT(*) as count FROM products", [], (err, row) => {
    if (err) {
      console.error('Error checking products count:', err.message);
      return;
    }

    if (row.count === 0) {
      // Insert initial data
      const stmt = db.prepare(`
        INSERT INTO products (id, name, category, price, description, image, images, stock, featured)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      initialProducts.forEach(product => {
        const images = product.images ? JSON.stringify(product.images) : JSON.stringify([product.image]);
        stmt.run([
          product.id,
          product.name,
          product.category,
          product.price,
          product.description,
          product.image,
          images,
          product.stock,
          product.featured
        ]);
      });

      stmt.finalize();
      console.log('Initial products seeded into database.');
    } else {
      console.log('Products already exist in database, skipping seed.');
    }
  });
}

// API Routes

// GET /api/products - Get all products
app.get('/api/products', (req, res) => {
  db.all("SELECT * FROM products", [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    // Convert featured from integer to boolean
    const products = rows.map(row => ({
      ...row,
      images: row.images ? JSON.parse(row.images) : [row.image],
      featured: row.featured === 1
    }));

    res.json(products);
  });
});

// GET /api/orders - Get all orders
app.get('/api/orders', (req, res) => {
  db.all("SELECT * FROM orders", [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    // Parse items JSON string
    const orders = rows.map(row => ({
      ...row,
      items: JSON.parse(row.items)
    }));

    res.json(orders);
  });
});

// GET /api/orders/:id - Get single order
app.get('/api/orders/:id', (req, res) => {
  const { id } = req.params;

  db.get("SELECT * FROM orders WHERE id = ?", [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    if (!row) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    const order = {
      ...row,
      items: JSON.parse(row.items)
    };

    res.json(order);
  });
});

// POST /api/orders - Create new order
app.post('/api/orders', (req, res) => {
  const { id, customerName, email, phone, address, items, total, date, status } = req.body;

  if (!customerName || !email || !phone || !address || !items || !total || !date || !status) {
    return res.status(400).json({ error: 'Missing required order fields' });
  }

  const orderId = id || Date.now().toString();

  db.run(`
    INSERT INTO orders (id, customerName, email, phone, address, items, total, date, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [orderId, customerName, email, phone, address, JSON.stringify(items), total, date, status], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    res.status(201).json({
      id: orderId,
      customerName,
      email,
      phone,
      address,
      items,
      total,
      date,
      status
    });
  });
});

// PUT /api/orders/:id - Update order status
app.put('/api/orders/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: 'Status is required' });
  }

  db.run(`
    UPDATE orders
    SET status = ?
    WHERE id = ?
  `, [status, id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    if (this.changes === 0) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    res.json({ id, status });
  });
});

// DELETE /api/orders/:id - Delete order
app.delete('/api/orders/:id', (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM orders WHERE id = ?", [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    if (this.changes === 0) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    res.status(204).send();
  });
});

// GET /api/inquiries - Get all inquiries
app.get('/api/inquiries', (req, res) => {
  db.all("SELECT * FROM inquiries ORDER BY date DESC", [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    res.json(rows);
  });
});

// POST /api/inquiries - Create new inquiry
app.post('/api/inquiries', (req, res) => {
  const { productId, productName, customerName, email, phone, quantity, message } = req.body;

  if (!productId || !productName || !customerName || !email || !quantity) {
    return res.status(400).json({ error: 'Missing required inquiry fields' });
  }

  const id = Date.now().toString();
  const date = new Date().toISOString();

  db.run(`
    INSERT INTO inquiries (id, productId, productName, customerName, email, phone, quantity, message, date, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [id, productId, productName, customerName, email, phone, quantity, message, date, 'pending'], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    res.status(201).json({
      id,
      productId,
      productName,
      customerName,
      email,
      phone,
      quantity,
      message,
      date,
      status: 'pending'
    });
  });
});

// PUT /api/inquiries/:id - Update inquiry status
app.put('/api/inquiries/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: 'Status is required' });
  }

  db.run(`
    UPDATE inquiries
    SET status = ?
    WHERE id = ?
  `, [status, id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    if (this.changes === 0) {
      res.status(404).json({ error: 'Inquiry not found' });
      return;
    }

    res.json({ id, status });
  });
});

// DELETE /api/inquiries/:id - Delete inquiry
app.delete('/api/inquiries/:id', (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM inquiries WHERE id = ?", [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    if (this.changes === 0) {
      res.status(404).json({ error: 'Inquiry not found' });
      return;
    }

    res.status(204).send();
  });
});

// GET /api/reviews - Get all reviews
app.get('/api/reviews', (req, res) => {
  db.all("SELECT * FROM reviews ORDER BY date DESC", [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    res.json(rows);
  });
});

// GET /api/reviews/:productId - Get reviews for a product
app.get('/api/reviews/:productId', (req, res) => {
  const { productId } = req.params;

  db.all("SELECT * FROM reviews WHERE productId = ? ORDER BY date DESC", [productId], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    res.json(rows);
  });
});

// POST /api/reviews - Create new review
app.post('/api/reviews', (req, res) => {
  const { productId, author, rating, comment } = req.body;

  if (!productId || !author || !rating || !comment) {
    return res.status(400).json({ error: 'Missing required review fields' });
  }

  const id = Date.now().toString();
  const date = new Date().toISOString();

  db.run(`
    INSERT INTO reviews (id, productId, author, rating, comment, date, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [id, productId, author, rating, comment, date, 'pending'], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    res.status(201).json({
      id,
      productId,
      author,
      rating,
      comment,
      date,
      status: 'pending'
    });
  });
});

// PUT /api/reviews/:id - Update review status
app.put('/api/reviews/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: 'Status is required' });
  }

  db.run(`
    UPDATE reviews
    SET status = ?
    WHERE id = ?
  `, [status, id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    if (this.changes === 0) {
      res.status(404).json({ error: 'Review not found' });
      return;
    }

    res.json({ id, status });
  });
});

// DELETE /api/reviews/:id - Delete review
app.delete('/api/reviews/:id', (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM reviews WHERE id = ?", [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    if (this.changes === 0) {
      res.status(404).json({ error: 'Review not found' });
      return;
    }

    res.status(204).send();
  });
});

// GET /api/products/:id - Get single product
app.get('/api/products/:id', (req, res) => {
  const { id } = req.params;

  db.get("SELECT * FROM products WHERE id = ?", [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    if (!row) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    // Convert featured from integer to boolean
    const product = {
      ...row,
      images: row.images ? JSON.parse(row.images) : [row.image],
      featured: row.featured === 1
    };

    res.json(product);
  });
});

// POST /api/products - Add new product
app.post('/api/products', (req, res) => {
  const { name, category, price, description, images, stock, featured } = req.body;

  if (!name || !category || !price || stock === undefined) {
    return res.status(400).json({ error: 'Name, category, price, and stock are required' });
  }

  const id = Date.now().toString();
  const featuredValue = featured ? 1 : 0;
  const image = images && images.length > 0 ? images[0] : '';

  db.run(`
    INSERT INTO products (id, name, category, price, description, image, images, stock, featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [id, name, category, price, description, image, JSON.stringify(images), stock, featuredValue], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    res.status(201).json({
      id,
      name,
      category,
      price,
      description,
      images,
      stock,
      featured: featuredValue === 1
    });
  });
});

// PUT /api/products/:id - Update product
app.put('/api/products/:id', (req, res) => {
  const { id } = req.params;
  let { name, category, price, description, images, stock, featured } = req.body;

  if (!name || !category || !price || stock === undefined) {
    return res.status(400).json({ error: 'Name, category, price, and stock are required' });
  }

  description = description || '';
  images = images || [];
  featured = featured === undefined ? 0 : featured;
  const featuredValue = featured ? 1 : 0;
  const image = images.length > 0 ? images[0] : '';

  db.run(`
    UPDATE products
    SET name = ?, category = ?, price = ?, description = ?, image = ?, images = ?, stock = ?, featured = ?
    WHERE id = ?
  `, [name, category, price, description, image, JSON.stringify(images), stock, featuredValue, id], function(err) {
    if (err) {
      console.error('Error updating product:', err);
      res.status(500).json({ error: err.message });
      return;
    }

    if (this.changes === 0) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    res.json({
      id,
      name,
      category,
      price,
      description,
      images,
      stock,
      featured: featuredValue === 1
    });
  });
});

// DELETE /api/products/:id - Delete product
app.delete('/api/products/:id', (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM products WHERE id = ?", [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    if (this.changes === 0) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    res.status(204).send();
  });
});



// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed.');
    }
    process.exit(0);
  });
});
