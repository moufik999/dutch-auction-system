CREATE DATABASE IF NOT EXISTS auction_db;
USE auction_db;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  base_price INT,
  status VARCHAR(20) DEFAULT 'draft',
  created_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(100),
  product_name VARCHAR(100),
  original_price INT,
  bought_price INT,
  saved_amount INT,
  order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
