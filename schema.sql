CREATE DATABASE IF NOT EXISTS xiaoyuan_shop DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE xiaoyuan_shop;

CREATE TABLE IF NOT EXISTS categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(16) NOT NULL DEFAULT '🛒',
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS shops (
  id INT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(64) NOT NULL UNIQUE,
  category_code VARCHAR(64) NOT NULL,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(255) NOT NULL,
  rating VARCHAR(16) NOT NULL DEFAULT '4.8',
  sales VARCHAR(64) NOT NULL DEFAULT '月售 0',
  eta VARCHAR(64) NOT NULL DEFAULT '30 分钟',
  start_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  promo VARCHAR(120) NOT NULL DEFAULT '',
  image_url TEXT,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_shops_category (category_code)
);

CREATE TABLE IF NOT EXISTS products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  shop_code VARCHAR(64) NOT NULL,
  name VARCHAR(120) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  description VARCHAR(255) NOT NULL,
  group_name VARCHAR(64) NOT NULL DEFAULT '热销',
  image_url TEXT,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_products_shop (shop_code)
);

INSERT IGNORE INTO categories (code, name, icon) VALUES
('food', '美食外卖', '🍱'),
('market', '超市便利', '🛒'),
('fresh', '生鲜果蔬', '🥬'),
('medicine', '买药健康', '💊'),
('flower', '鲜花蛋糕', '💐'),
('digital', '手机数码', '🔌'),
('fashion', '服饰百货', '👕'),
('errand', '跑腿代买', '🧾');

INSERT IGNORE INTO shops
(code, category_code, name, description, rating, sales, eta, start_price, promo, image_url)
VALUES
('sichuan', 'food', '川味小碗菜', '川湘菜 · 热辣下饭', '4.9', '月售 3200+', '28 分钟', 18, '满 40 减 8', 'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=900&q=80'),
('convenience', 'market', '小源便利店', '饮料零食 · 日用品', '4.9', '月售 5400+', '18 分钟', 12, '会员价低至 9 折', 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80'),
('fruit', 'fresh', '鲜果直达', '水果切盒 · 蔬菜净菜', '4.8', '月售 3800+', '24 分钟', 20, '坏果包退', 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=900&q=80'),
('pharmacy', 'medicine', '安心药房', '常用药 · 健康用品', '4.9', '月售 2900+', '22 分钟', 0, '药师在线咨询', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=80'),
('digital', 'digital', '数码急送站', '充电器 · 耳机 · 配件', '4.7', '月售 1200+', '30 分钟', 29, '急用配件即刻送', 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=900&q=80');

INSERT INTO products (shop_code, name, price, description, group_name, image_url)
SELECT 'sichuan', '招牌麻辣牛肉饭', 32, '牛肉软嫩，配秘制辣酱和爽口小菜。', '热销', 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=600&q=80'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE shop_code = 'sichuan' AND name = '招牌麻辣牛肉饭');

INSERT INTO products (shop_code, name, price, description, group_name, image_url)
SELECT 'convenience', '低温鲜牛奶 950ml', 18, '冷链配送，早餐常备。', '乳品', 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE shop_code = 'convenience' AND name = '低温鲜牛奶 950ml');

INSERT INTO products (shop_code, name, price, description, group_name, image_url)
SELECT 'fruit', '阳光玫瑰 500g', 36, '清甜脆口，精选果串。', '水果', 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=600&q=80'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE shop_code = 'fruit' AND name = '阳光玫瑰 500g');

INSERT INTO products (shop_code, name, price, description, group_name, image_url)
SELECT 'pharmacy', '医用口罩 20 只', 12, '独立包装，日常防护。', '防护', 'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=600&q=80'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE shop_code = 'pharmacy' AND name = '医用口罩 20 只');

INSERT INTO products (shop_code, name, price, description, group_name, image_url)
SELECT 'digital', 'Type-C 快充头', 49, '30W 快充，小巧便携。', '充电', 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE shop_code = 'digital' AND name = 'Type-C 快充头');
