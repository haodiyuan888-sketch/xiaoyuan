const express = require("express");
const mysql = require("mysql2/promise");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT || 3000);

const dbConfig = {
  host: process.env.MYSQLHOST || process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.MYSQLPORT || process.env.DB_PORT || 3306),
  user: process.env.MYSQLUSER || process.env.DB_USER || "root",
  password: process.env.MYSQLPASSWORD || process.env.DB_PASSWORD || "123456",
  database: process.env.MYSQLDATABASE || process.env.DB_NAME || "xiaoyuan_shop",
  waitForConnections: true,
  connectionLimit: 10,
  charset: "utf8mb4"
};

const pool = mysql.createPool(dbConfig);

app.use(express.json({ limit: "2mb" }));
app.use(express.static(__dirname));

async function initDatabase() {
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS categories (
      id INT PRIMARY KEY AUTO_INCREMENT,
      code VARCHAR(64) NOT NULL UNIQUE,
      name VARCHAR(100) NOT NULL,
      icon VARCHAR(16) NOT NULL DEFAULT '🛒',
      active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.execute(`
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
    )
  `);

  await pool.execute(`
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
    )
  `);

  const categories = [
    ["food", "美食外卖", "🍱"],
    ["market", "超市便利", "🛒"],
    ["fresh", "生鲜果蔬", "🥬"],
    ["medicine", "买药健康", "💊"],
    ["flower", "鲜花蛋糕", "💐"],
    ["digital", "手机数码", "🔌"],
    ["fashion", "服饰百货", "👕"],
    ["errand", "跑腿代买", "🧾"]
  ];
  for (const item of categories) {
    await pool.execute("INSERT IGNORE INTO categories (code, name, icon) VALUES (?, ?, ?)", item);
  }

  const shops = [
    ["sichuan", "food", "川味小碗菜", "川湘菜 · 热辣下饭", "4.9", "月售 3200+", "28 分钟", 18, "满 40 减 8", "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=900&q=80"],
    ["convenience", "market", "小源便利店", "饮料零食 · 日用品", "4.9", "月售 5400+", "18 分钟", 12, "会员价低至 9 折", "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80"],
    ["fruit", "fresh", "鲜果直达", "水果切盒 · 蔬菜净菜", "4.8", "月售 3800+", "24 分钟", 20, "坏果包退", "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=900&q=80"],
    ["pharmacy", "medicine", "安心药房", "常用药 · 健康用品", "4.9", "月售 2900+", "22 分钟", 0, "药师在线咨询", "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=80"],
    ["digital", "digital", "数码急送站", "充电器 · 耳机 · 配件", "4.7", "月售 1200+", "30 分钟", 29, "急用配件即刻送", "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=900&q=80"]
  ];
  for (const shop of shops) {
    await pool.execute(
      `INSERT IGNORE INTO shops
        (code, category_code, name, description, rating, sales, eta, start_price, promo, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      shop
    );
  }

  const products = [
    ["sichuan", "招牌麻辣牛肉饭", 32, "牛肉软嫩，配秘制辣酱和爽口小菜。", "热销", "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=600&q=80"],
    ["convenience", "低温鲜牛奶 950ml", 18, "冷链配送，早餐常备。", "乳品", "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80"],
    ["fruit", "阳光玫瑰 500g", 36, "清甜脆口，精选果串。", "水果", "https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=600&q=80"],
    ["pharmacy", "医用口罩 20 只", 12, "独立包装，日常防护。", "防护", "https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=600&q=80"],
    ["digital", "Type-C 快充头", 49, "30W 快充，小巧便携。", "充电", "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80"]
  ];
  for (const product of products) {
    const [rows] = await pool.execute("SELECT id FROM products WHERE shop_code = ? AND name = ? LIMIT 1", [product[0], product[1]]);
    if (!rows.length) {
      await pool.execute(
        "INSERT INTO products (shop_code, name, price, description, group_name, image_url) VALUES (?, ?, ?, ?, ?, ?)",
        product
      );
    }
  }
}

function slug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 56) || `item-${Date.now()}`;
}

function shopRowsToClient(rows) {
  return rows.map((row) => ({
    id: row.code,
    category: row.category_code,
    name: row.name,
    desc: row.description,
    rating: row.rating,
    sales: row.sales,
    eta: row.eta,
    start: Number(row.start_price),
    promo: row.promo,
    image: row.image_url,
    active: Boolean(row.active),
    products: []
  }));
}

async function getCatalog(includeInactive = false) {
  const activeClause = includeInactive ? "" : "WHERE active = 1";
  const [categoryRows] = await pool.query(`SELECT code, name, icon, active FROM categories ${activeClause} ORDER BY id DESC`);
  const [shopRows] = await pool.query(`SELECT * FROM shops ${activeClause} ORDER BY id DESC`);
  const [productRows] = await pool.query(`SELECT * FROM products ${activeClause} ORDER BY id DESC`);

  const categories = categoryRows.map((row) => ({
    id: row.code,
    name: row.name,
    icon: row.icon,
    active: Boolean(row.active)
  }));
  const shops = shopRowsToClient(shopRows);
  const byShop = new Map(shops.map((shop) => [shop.id, shop]));

  productRows.forEach((row) => {
    const shop = byShop.get(row.shop_code);
    if (!shop) return;
    shop.products.push({
      id: row.id,
      name: row.name,
      price: Number(row.price),
      description: row.description,
      group: row.group_name,
      image: row.image_url,
      active: Boolean(row.active)
    });
  });

  return { categories, shops };
}

app.get("/api/catalog", async (req, res) => {
  try {
    res.json(await getCatalog(false));
  } catch (error) {
    res.status(500).json({ message: "读取商品数据失败", detail: error.message });
  }
});

app.get("/api/admin/catalog", async (req, res) => {
  try {
    res.json(await getCatalog(true));
  } catch (error) {
    res.status(500).json({ message: "读取管理数据失败", detail: error.message });
  }
});

app.post("/api/admin/categories", async (req, res) => {
  try {
    const code = slug(req.body.code || req.body.name);
    await pool.execute(
      "INSERT INTO categories (code, name, icon) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name), icon = VALUES(icon), active = 1",
      [code, req.body.name, req.body.icon || "🛒"]
    );
    res.json({ ok: true, code });
  } catch (error) {
    res.status(400).json({ message: "新增分类失败", detail: error.message });
  }
});

app.post("/api/admin/shops", async (req, res) => {
  try {
    const code = slug(req.body.code || req.body.name);
    await pool.execute(
      `INSERT INTO shops
        (code, category_code, name, description, rating, sales, eta, start_price, promo, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        category_code = VALUES(category_code), name = VALUES(name), description = VALUES(description),
        rating = VALUES(rating), sales = VALUES(sales), eta = VALUES(eta), start_price = VALUES(start_price),
        promo = VALUES(promo), image_url = VALUES(image_url), active = 1`,
      [
        code,
        req.body.category,
        req.body.name,
        req.body.desc || "",
        req.body.rating || "4.8",
        req.body.sales || "月售 0",
        req.body.eta || "30 分钟",
        Number(req.body.start || 0),
        req.body.promo || "",
        req.body.image || ""
      ]
    );
    res.json({ ok: true, code });
  } catch (error) {
    res.status(400).json({ message: "新增店铺失败", detail: error.message });
  }
});

app.post("/api/admin/products", async (req, res) => {
  try {
    await pool.execute(
      "INSERT INTO products (shop_code, name, price, description, group_name, image_url) VALUES (?, ?, ?, ?, ?, ?)",
      [
        req.body.shop,
        req.body.name,
        Number(req.body.price || 0),
        req.body.description || "",
        req.body.group || "热销",
        req.body.image || ""
      ]
    );
    res.json({ ok: true });
  } catch (error) {
    res.status(400).json({ message: "新增商品失败", detail: error.message });
  }
});

app.patch("/api/admin/status", async (req, res) => {
  try {
    const tableMap = { category: "categories", shop: "shops", product: "products" };
    const table = tableMap[req.body.type];
    if (!table) return res.status(400).json({ message: "未知类型" });

    const active = req.body.active ? 1 : 0;
    if (req.body.type === "product") {
      await pool.execute("UPDATE products SET active = ? WHERE id = ?", [active, req.body.id]);
    } else {
      await pool.execute(`UPDATE ${table} SET active = ? WHERE code = ?`, [active, req.body.id]);
    }
    res.json({ ok: true });
  } catch (error) {
    res.status(400).json({ message: "状态更新失败", detail: error.message });
  }
});

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`小源杂货铺服务已启动：http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("数据库初始化失败：", error);
    process.exit(1);
  });
