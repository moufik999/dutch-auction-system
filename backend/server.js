const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Step 1: Connect to MySQL server without database first to ensure auction_db exists
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: ''
});

db.connect((err) => {
  if (err) {
    console.error('❌ MySQL Connection Failed!');
    console.error('--> Ensure MySQL / XAMPP is running on localhost:3306');
    console.error('Details:', err.message);
  } else {
    console.log('✅ Connected to MySQL server');
    
    // Auto-create database if missing
    db.query('CREATE DATABASE IF NOT EXISTS auction_db', (err) => {
      if (err) return console.error('Database creation error:', err);
      
      // Select auction_db
      db.changeUser({ database: 'auction_db' }, (err) => {
        if (err) return console.error('Select database error:', err);
        console.log('✅ Using database: auction_db');

        // Auto-create products table
        const createProducts = `
          CREATE TABLE IF NOT EXISTS products (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            base_price INT NOT NULL,
            status VARCHAR(20) DEFAULT 'draft',
            created_at TIMESTAMP NULL
          )
        `;

        // Auto-create orders table
        const createOrders = `
          CREATE TABLE IF NOT EXISTS orders (
            id INT AUTO_INCREMENT PRIMARY KEY,
            customer_name VARCHAR(255) NOT NULL,
            product_name VARCHAR(255) NOT NULL,
            original_price INT NOT NULL,
            bought_price INT NOT NULL,
            saved_amount INT NOT NULL,
            order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          )
        `;

        db.query(createProducts, (err) => {
          if (err) console.error('Products table creation error:', err);
          else console.log('✅ Products table ready');
        });

        db.query(createOrders, (err) => {
          if (err) console.error('Orders table creation error:', err);
          else console.log('✅ Orders table ready');
        });
      });
    });
  }
});

// Admin adds a product
app.post('/add-product', (req, res) => {
  const { name, base_price } = req.body;
  if (!name || !base_price) {
    return res.status(400).send({ error: 'Name and base_price are required' });
  }
  db.query(
    'INSERT INTO products (name, base_price) VALUES (?, ?)',
    [name, base_price],
    (err, result) => {
      if (err) return res.status(500).send({ error: err.message });
      res.send({ message: 'Product Added' });
    }
  );
});

// Admin starts the auction
app.post('/start-auction/:id', (req, res) => {
  db.query(
    'UPDATE products SET status = "active", created_at = NOW() WHERE id = ?',
    [req.params.id],
    (err, result) => {
      if (err) return res.status(500).send({ error: err.message });
      res.send({ message: 'Auction Started' });
    }
  );
});

// Admin gets all products
app.get('/admin-products', (req, res) => {
  db.query('SELECT * FROM products', (err, rows) => {
    if (err) return res.status(500).send({ error: err.message });
    res.send(rows || []);
  });
});

// Admin gets all orders
app.get('/admin-orders', (req, res) => {
  db.query('SELECT * FROM orders', (err, rows) => {
    if (err) return res.status(500).send({ error: err.message });
    res.send(rows || []);
  });
});

// User sees active auction products with passed seconds
app.get('/live-auctions', (req, res) => {
  db.query(
    'SELECT id, name, base_price, TIMESTAMPDIFF(SECOND, created_at, NOW()) AS seconds_passed FROM products WHERE status = "active"',
    (err, rows) => {
      if (err) return res.status(500).send({ error: err.message });
      res.send(rows || []);
    }
  );
});

// User buys product
app.post('/buy-product', (req, res) => {
  const { id, customer_name } = req.body;

  db.query(
    'SELECT name, base_price, TIMESTAMPDIFF(SECOND, created_at, NOW()) AS seconds_passed FROM products WHERE id = ? AND status = "active"',
    [id],
    (err, rows) => {
      if (err || !rows || rows.length === 0) {
        return res.send({ message: 'Already Sold or Not Available' });
      }

      const item = rows[0];
      const original_price = item.base_price;
      let bought_price = original_price - (item.seconds_passed || 0);
      if (bought_price < 0) bought_price = 0;
      const saved_amount = original_price - bought_price;

      // Mark product as sold
      db.query('UPDATE products SET status = "sold" WHERE id = ?', [id], (err) => {
        if (err) return res.status(500).send({ error: err.message });
        // Save to orders table
        db.query(
          'INSERT INTO orders (customer_name, product_name, original_price, bought_price, saved_amount) VALUES (?, ?, ?, ?, ?)',
          [customer_name, item.name, original_price, bought_price, saved_amount],
          (err) => {
            if (err) return res.status(500).send({ error: err.message });
            res.send({
              customer_name,
              product_name: item.name,
              original_price,
              bought_price,
              saved_amount
            });
          }
        );
      });
    }
  );
});

app.listen(5000, () => {
  console.log('🚀 Server is running on port 5000');
});