const STORE = {
  users: "xiaoyuan_users",
  session: "xiaoyuan_session",
  cart: "xiaoyuan_cart",
  orders: "xiaoyuan_orders"
};

const ADMIN = { account: "admin", password: "12345678" };

async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "请求失败");
  }
  return data;
}

function normalizeProduct(product) {
  if (Array.isArray(product)) {
    return {
      name: product[0],
      price: Number(product[1]),
      description: product[2],
      group: product[3],
      image: ""
    };
  }
  return {
    id: product.id,
    name: product.name,
    price: Number(product.price),
    description: product.description,
    group: product.group || product.group_name || "热销",
    image: product.image || product.image_url || "",
    active: product.active !== false
  };
}

function normalizeCatalog(catalog, includeInactive = false) {
  CATEGORIES = (catalog.categories || [])
    .filter((item) => includeInactive || item.active !== false)
    .map((item) => ({
      id: item.id || item.code,
      name: item.name,
      icon: item.icon || "🛒",
      active: item.active !== false
    }));

  SHOPS = (catalog.shops || [])
    .filter((shop) => includeInactive || shop.active !== false)
    .map((shop) => ({
      ...shop,
      id: shop.id || shop.code,
      category: shop.category,
      desc: shop.desc || shop.description || "",
      start: Number(shop.start || shop.start_price || 0),
      image: shop.image || shop.image_url || "",
      active: shop.active !== false,
      products: (shop.products || []).filter((product) => includeInactive || product.active !== false).map(normalizeProduct)
    }));
}

async function loadCatalog(includeInactive = false) {
  try {
    const catalog = await apiRequest(includeInactive ? "/api/admin/catalog" : "/api/catalog");
    normalizeCatalog(catalog, includeInactive);
    return true;
  } catch {
    return false;
  }
}

let CATEGORIES = [
  { id: "food", name: "美食外卖", icon: "🍱" },
  { id: "market", name: "超市便利", icon: "🛒" },
  { id: "fresh", name: "生鲜果蔬", icon: "🥬" },
  { id: "medicine", name: "买药健康", icon: "💊" },
  { id: "flower", name: "鲜花蛋糕", icon: "💐" },
  { id: "digital", name: "手机数码", icon: "🔌" },
  { id: "fashion", name: "服饰百货", icon: "👕" },
  { id: "errand", name: "跑腿代买", icon: "🧾" }
];

let SHOPS = [
  {
    id: "sichuan",
    category: "food",
    name: "川味小碗菜",
    desc: "川湘菜 · 热辣下饭",
    rating: "4.9",
    sales: "月售 3200+",
    eta: "28 分钟",
    start: 18,
    promo: "满 40 减 8",
    image: "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=900&q=80",
    products: [
      ["招牌麻辣牛肉饭", 32, "牛肉软嫩，配秘制辣酱和爽口小菜。", "热销"],
      ["宫保鸡丁套餐", 29, "鸡丁、花生、米饭和时蔬一份配齐。", "套餐"],
      ["冰柠檬茶", 9, "酸甜清爽，解辣刚刚好。", "饮品"]
    ]
  },
  {
    id: "burger",
    category: "food",
    name: "汉堡研究所",
    desc: "汉堡炸鸡 · 夜宵热卖",
    rating: "4.8",
    sales: "月售 2600+",
    eta: "32 分钟",
    start: 20,
    promo: "双人套餐 8 折",
    image: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?auto=format&fit=crop&w=900&q=80",
    products: [
      ["厚牛芝士堡", 26, "厚切牛肉饼、芝士片和酸黄瓜。", "热销"],
      ["香辣鸡翅 6 只", 22, "外酥里嫩，夜宵友好。", "小食"],
      ["可乐", 6, "冰镇更爽。", "饮品"]
    ]
  },
  {
    id: "convenience",
    category: "market",
    name: "小源便利店",
    desc: "饮料零食 · 日用品",
    rating: "4.9",
    sales: "月售 5400+",
    eta: "18 分钟",
    start: 12,
    promo: "会员价低至 9 折",
    image: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80",
    products: [
      ["低温鲜牛奶 950ml", 18, "冷链配送，早餐常备。", "乳品"],
      ["抽纸 3 包", 15, "柔韧亲肤，家庭装。", "日用"],
      ["薯片分享装", 12, "追剧零食，香脆可口。", "零食"]
    ]
  },
  {
    id: "super",
    category: "market",
    name: "邻里生活超市",
    desc: "粮油调味 · 家庭补货",
    rating: "4.7",
    sales: "月售 4100+",
    eta: "25 分钟",
    start: 29,
    promo: "满 59 减 10",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80",
    products: [
      ["东北大米 2.5kg", 29, "颗粒饱满，煮饭香甜。", "粮油"],
      ["鸡蛋 10 枚", 16, "新鲜蛋品，破损包赔。", "生鲜"],
      ["洗衣液 1kg", 24, "洁净留香，家庭常用。", "日化"]
    ]
  },
  {
    id: "fruit",
    category: "fresh",
    name: "鲜果直达",
    desc: "水果切盒 · 蔬菜净菜",
    rating: "4.8",
    sales: "月售 3800+",
    eta: "24 分钟",
    start: 20,
    promo: "坏果包退",
    image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=900&q=80",
    products: [
      ["阳光玫瑰 500g", 36, "清甜脆口，精选果串。", "水果"],
      ["净菜小炒组合", 18, "洗净切配，到家下锅。", "蔬菜"],
      ["鲜切水果杯", 16, "多种水果组合，办公室友好。", "轻食"]
    ]
  },
  {
    id: "seafood",
    category: "fresh",
    name: "鲜活水产仓",
    desc: "水产肉禽 · 冷链到家",
    rating: "4.6",
    sales: "月售 1700+",
    eta: "35 分钟",
    start: 39,
    promo: "下单现捞",
    image: "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=900&q=80",
    products: [
      ["鲜虾 500g", 49, "肉质紧实，冷链配送。", "水产"],
      ["鸡胸肉 500g", 19, "低脂高蛋白。", "肉禽"],
      ["冷冻牛排 180g", 39, "家庭西餐快手菜。", "肉禽"]
    ]
  },
  {
    id: "pharmacy",
    category: "medicine",
    name: "安心药房",
    desc: "常用药 · 健康用品",
    rating: "4.9",
    sales: "月售 2900+",
    eta: "22 分钟",
    start: 0,
    promo: "药师在线咨询",
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=80",
    products: [
      ["感冒灵颗粒", 18, "请按说明书或医嘱使用。", "常用药"],
      ["医用口罩 20 只", 12, "独立包装，日常防护。", "防护"],
      ["维生素 C 片", 26, "补充日常营养。", "保健"]
    ]
  },
  {
    id: "flower",
    category: "flower",
    name: "花点时间",
    desc: "鲜花花束 · 生日蛋糕",
    rating: "4.8",
    sales: "月售 1600+",
    eta: "40 分钟",
    start: 49,
    promo: "贺卡免费写",
    image: "https://images.unsplash.com/photo-1487070183336-b863922373d4?auto=format&fit=crop&w=900&q=80",
    products: [
      ["向日葵花束", 68, "明亮温暖，适合探望和祝福。", "鲜花"],
      ["红玫瑰 11 枝", 99, "经典表达，附赠贺卡。", "鲜花"],
      ["草莓奶油蛋糕", 128, "6 寸现做，冷链配送。", "蛋糕"]
    ]
  },
  {
    id: "digital",
    category: "digital",
    name: "数码急送站",
    desc: "充电器 · 耳机 · 配件",
    rating: "4.7",
    sales: "月售 1200+",
    eta: "30 分钟",
    start: 29,
    promo: "急用配件即刻送",
    image: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=900&q=80",
    products: [
      ["Type-C 快充头", 49, "30W 快充，小巧便携。", "充电"],
      ["数据线 1m", 19, "耐折弯，办公备用。", "充电"],
      ["蓝牙耳机", 129, "通勤会议都合适。", "音频"]
    ]
  },
  {
    id: "fashion",
    category: "fashion",
    name: "急穿百货",
    desc: "袜子内衣 · 雨伞拖鞋",
    rating: "4.6",
    sales: "月售 980+",
    eta: "34 分钟",
    start: 19,
    promo: "应急好物随叫随到",
    image: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=900&q=80",
    products: [
      ["纯棉短袜 3 双", 18, "柔软透气，黑白可选。", "服饰"],
      ["晴雨两用伞", 29, "轻便防晒，通勤常备。", "百货"],
      ["居家拖鞋", 22, "防滑软底，男女款可选。", "百货"]
    ]
  },
  {
    id: "errand",
    category: "errand",
    name: "小源跑腿",
    desc: "代买代送 · 文件钥匙",
    rating: "4.8",
    sales: "月售 2100+",
    eta: "20 分钟起",
    start: 10,
    promo: "按距离计费",
    image: "https://images.unsplash.com/photo-1526367790999-0150786686a2?auto=format&fit=crop&w=900&q=80",
    products: [
      ["同城文件递送", 18, "小件文件快速送达。", "跑腿"],
      ["便利店代买", 12, "备注商品，骑手就近购买。", "代买"],
      ["钥匙小件配送", 16, "专人取送，可实时联系。", "跑腿"]
    ]
  }
];

function readStore(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function money(value) {
  return `¥${Number(value).toFixed(value % 1 ? 1 : 0)}`;
}

function getSession() {
  return readStore(STORE.session, null);
}

function setSession(session) {
  writeStore(STORE.session, session);
}

function getUsers() {
  return readStore(STORE.users, []);
}

function saveUsers(users) {
  writeStore(STORE.users, users);
}

function getCurrentUser() {
  const session = getSession();
  if (!session || session.role !== "user") return null;
  return getUsers().find((user) => user.account === session.account) || null;
}

function requireUser() {
  const session = getSession();
  if (!session || session.role !== "user") {
    alert("请先注册并登录用户账号，再使用会员、点单、订单和退款功能。");
    location.href = "login.html";
    return null;
  }
  return session;
}

function requireAdmin() {
  const session = getSession();
  if (!session || session.role !== "admin") {
    alert("请使用管理员账号登录。账号：admin，密码：12345678");
    location.href = "login.html";
    return null;
  }
  return session;
}

function updateNav() {
  const session = getSession();
  document.querySelectorAll("[data-auth-link]").forEach((link) => {
    if (session) {
      link.textContent = session.role === "admin" ? "管理员已登录" : `${session.account} 已登录`;
      link.href = "#";
      link.addEventListener("click", (event) => {
        event.preventDefault();
        localStorage.removeItem(STORE.session);
        alert("已退出登录。");
        location.href = "login.html";
      });
    }
  });

  document.querySelectorAll("[data-admin-link]").forEach((link) => {
    link.style.display = session?.role === "admin" ? "" : "none";
  });

  document.querySelectorAll("[data-requires-user]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (!getSession() || getSession().role !== "user") {
        event.preventDefault();
        requireUser();
      }
    });
  });
}

function setupLogin() {
  const form = document.querySelector("#authForm");
  if (!form) return;

  let mode = "user";
  let authMode = "login";
  const accountInput = document.querySelector("#accountInput");
  const passwordInput = document.querySelector("#passwordInput");
  const message = document.querySelector("#authMessage");
  const accountLabel = document.querySelector("#accountLabel");
  const userActions = document.querySelector(".user-actions");

  function paintModes() {
    document.querySelectorAll("[data-mode]").forEach((button) => {
      button.classList.toggle("active", button.dataset.mode === mode);
    });
    document.querySelectorAll("[data-auth-mode]").forEach((button) => {
      button.classList.toggle("active", button.dataset.authMode === authMode);
    });
    userActions.style.display = mode === "user" ? "flex" : "none";
    accountLabel.textContent = mode === "admin" ? "管理员账号" : "手机号";
    accountInput.placeholder = mode === "admin" ? "请输入 admin" : "请输入手机号";
    passwordInput.placeholder = mode === "admin" ? "请输入 12345678" : "请输入密码";
    message.textContent = mode === "admin" ? "管理员账号：admin，密码：12345678" : "新用户请先注册，注册后才能开会员和购物。";
  }

  document.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      mode = button.dataset.mode;
      authMode = "login";
      paintModes();
    });
  });

  document.querySelectorAll("[data-auth-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      authMode = button.dataset.authMode;
      paintModes();
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const account = accountInput.value.trim();
    const password = passwordInput.value.trim();

    if (!account || !password) {
      message.textContent = "请填写账号和密码。";
      return;
    }

    if (mode === "admin") {
      if (account === ADMIN.account && password === ADMIN.password) {
        setSession({ role: "admin", account });
        location.href = "admin.html";
      } else {
        message.textContent = "管理员账号或密码错误。";
      }
      return;
    }

    const users = getUsers();
    const exists = users.find((user) => user.account === account);

    if (authMode === "register") {
      if (exists) {
        message.textContent = "该手机号已注册，请直接登录。";
        return;
      }
      users.push({ account, password, member: false, createdAt: new Date().toLocaleString() });
      saveUsers(users);
      setSession({ role: "user", account });
      location.href = "restaurants.html";
      return;
    }

    if (!exists) {
      message.textContent = "该手机号还没有注册，请先注册。";
      return;
    }
    if (exists.password !== password) {
      message.textContent = "密码错误。";
      return;
    }
    setSession({ role: "user", account });
    location.href = "restaurants.html";
  });

  paintModes();
}

function productImage(shop, index) {
  const fallback = [
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80"
  ];
  const product = shop.products?.[index];
  return product?.image || (index === 0 ? shop.image : fallback[index % fallback.length]);
}

function renderHome() {
  const categoryBox = document.querySelector("#homeCategories");
  if (categoryBox) {
    categoryBox.innerHTML = CATEGORIES.map((item) => `
      <a class="category" href="restaurants.html?category=${item.id}">
        <span>${item.icon}</span>
        <strong>${item.name}</strong>
      </a>
    `).join("");
  }

  const featured = document.querySelector("#featuredShops");
  if (featured) {
    featured.innerHTML = SHOPS.slice(0, 6).map(shopCard).join("");
  }
}

function shopCard(shop) {
  return `
    <a class="restaurant-card" href="menu.html?shop=${shop.id}">
      <img src="${shop.image}" alt="${shop.name}">
      <div>
        <h3>${shop.name}</h3>
        <p>${shop.desc} · ${shop.sales}</p>
        <span>起送 ${money(shop.start)} · ${shop.eta} · ${shop.promo}</span>
      </div>
    </a>
  `;
}

function setupShops() {
  const list = document.querySelector("#shopList");
  if (!list) return;

  const filters = document.querySelector("#categoryFilters");
  const params = new URLSearchParams(location.search);
  let current = params.get("category") || "all";

  function paint() {
    filters.innerHTML = [{ id: "all", name: "全部" }, ...CATEGORIES].map((item) => `
      <a class="${item.id === current ? "active" : ""}" href="#" data-filter="${item.id}">${item.name}</a>
    `).join("");

    const shops = current === "all" ? SHOPS : SHOPS.filter((shop) => shop.category === current);
    list.innerHTML = shops.map((shop) => `
      <a class="shop-row" href="menu.html?shop=${shop.id}">
        <img src="${shop.image}" alt="${shop.name}">
        <div>
          <h2>${shop.name}</h2>
          <p>评分 ${shop.rating} · ${shop.desc} · ${shop.sales}</p>
          <span>${shop.promo} · 起送 ${money(shop.start)} · 配送约 ${shop.eta}</span>
        </div>
        <strong>进店</strong>
      </a>
    `).join("");

    filters.querySelectorAll("[data-filter]").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        current = link.dataset.filter;
        paint();
      });
    });
  }

  paint();
}

function setupMenu() {
  const hero = document.querySelector("#shopHero");
  if (!hero) return;
  const params = new URLSearchParams(location.search);
  const shop = SHOPS.find((item) => item.id === params.get("shop")) || SHOPS[0];
  const products = shop.products.map(normalizeProduct);
  const groups = [...new Set(products.map((item) => item.group))];

  hero.innerHTML = `
    <img src="${shop.image}" alt="${shop.name}">
    <div>
      <p class="eyebrow">评分 ${shop.rating} · ${shop.sales}</p>
      <h1>${shop.name}</h1>
      <p>${shop.desc}，${shop.promo}，预计 ${shop.eta} 送达。</p>
    </div>
  `;

  document.querySelector("#productTabs").innerHTML = groups.map((group, index) => `
    <a class="${index === 0 ? "active" : ""}" href="#${group}">${group}</a>
  `).join("");

  document.querySelector("#productList").innerHTML = products.map((product, index) => `
    <article class="dish" id="${product.group}">
      <img src="${productImage({ ...shop, products }, index)}" alt="${product.name}">
      <div>
        <h2>${product.name}</h2>
        <p>${product.description}</p>
        <strong>${money(product.price)}</strong>
      </div>
      <button class="button small" type="button" data-add-dish data-shop="${shop.id}" data-name="${product.name}" data-price="${product.price}">加入</button>
    </article>
  `).join("");

  document.querySelectorAll("[data-add-dish]").forEach((button) => {
    button.addEventListener("click", () => {
      const session = requireUser();
      if (!session) return;
      const cart = readStore(STORE.cart, []);
      const name = button.dataset.name;
      const price = Number(button.dataset.price);
      const same = cart.find((item) => item.account === session.account && item.shopId === shop.id && item.name === name);
      if (same) {
        same.quantity += 1;
      } else {
        cart.push({ account: session.account, shopId: shop.id, shopName: shop.name, name, price, quantity: 1 });
      }
      writeStore(STORE.cart, cart);
      location.href = "orders.html";
    });
  });
}

function setupOrders() {
  const cartBox = document.querySelector("#cartBox");
  if (!cartBox) return;
  const session = requireUser();
  if (!session) return;

  const allCart = readStore(STORE.cart, []);
  const cart = allCart.filter((item) => item.account === session.account);
  const user = getCurrentUser();
  const foodTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = cart.length && !user?.member ? 5 : 0;
  const memberDiscount = user?.member && foodTotal ? Math.min(8, Math.round(foodTotal * 0.08)) : 0;
  const total = Math.max(0, foodTotal + deliveryFee - memberDiscount);

  cartBox.innerHTML = cart.length
    ? cart.map((item) => `
        <div class="order-line">
          <span>${item.shopName} · ${item.name} × ${item.quantity}</span>
          <strong>${money(item.price * item.quantity)}</strong>
        </div>
      `).join("") + `
        <div class="order-line muted"><span>配送费${user?.member ? "（会员免配送费）" : ""}</span><strong>${money(deliveryFee)}</strong></div>
        <div class="order-line muted"><span>会员优惠</span><strong>- ${money(memberDiscount)}</strong></div>
        <div class="order-total"><span>扫码应付</span><strong>${money(total)}</strong></div>
      `
    : `<p class="empty-state">购物车还是空的，请先选择商品。</p><a class="button primary" href="restaurants.html">去闪购</a>`;

  const submit = document.querySelector("#submitOrder");
  submit.disabled = !cart.length;
  submit.addEventListener("click", () => {
    if (!cart.length) return;
    const orders = readStore(STORE.orders, []);
  const payMethod = document.querySelector("[name='payMethod']:checked")?.value || "微信扫码支付";
    const order = {
      id: `XY${Date.now()}`,
      account: session.account,
      items: cart,
      total,
      payMethod,
      status: "商家备货中",
      refund: "未申请",
      receiver: document.querySelector("#receiverName").value.trim(),
      phone: document.querySelector("#receiverPhone").value.trim(),
      address: document.querySelector("#receiverAddress").value.trim(),
      createdAt: new Date().toLocaleString()
    };
    orders.unshift(order);
    writeStore(STORE.orders, orders);
    writeStore(STORE.cart, allCart.filter((item) => item.account !== session.account));
    location.href = "success.html";
  });

  renderUserOrders(session.account);
}

function renderUserOrders(account) {
  const list = document.querySelector("#orderHistory");
  if (!list) return;
  const orders = readStore(STORE.orders, []).filter((order) => order.account === account);
  list.innerHTML = orders.length ? orders.map(orderTemplate).join("") : `<p class="empty-state">暂无订单记录。</p>`;
  list.querySelectorAll("[data-refund-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const orders = readStore(STORE.orders, []);
      const order = orders.find((item) => item.id === button.dataset.refundId);
      if (order) {
        order.refund = "退款申请中";
        order.status = "等待管理员处理退款";
        writeStore(STORE.orders, orders);
        renderUserOrders(account);
      }
    });
  });
}

function orderTemplate(order, admin = false) {
  const items = order.items.map((item) => `${item.name}×${item.quantity}`).join("、");
  const refundButton = order.refund === "未申请" && !admin
    ? `<button class="button small" type="button" data-refund-id="${order.id}">申请退款</button>`
    : "";
  const adminButtons = admin && order.refund === "退款申请中"
    ? `<button class="button small" type="button" data-admin-refund="${order.id}" data-result="已同意退款">同意退款</button>
       <button class="button small" type="button" data-admin-refund="${order.id}" data-result="退款被拒绝">拒绝退款</button>`
    : "";
  return `
    <article class="history-card">
      <div>
        <strong>${order.id}</strong>
        <p>${items}</p>
        <span>${order.createdAt} · ${order.account}</span>
      </div>
      <div>
        <strong>${money(order.total)}</strong>
        <p>${order.status}</p>
      <span>${order.payMethod || "微信扫码支付"} · 退款：${order.refund}</span>
      </div>
      ${refundButton}${adminButtons}
    </article>
  `;
}

function setupMember() {
  const button = document.querySelector("#joinMember");
  if (!button) return;
  const session = requireUser();
  if (!session) return;
  const message = document.querySelector("#memberMessage");
  const user = getCurrentUser();
  message.textContent = user?.member ? "你已经是小源会员，本月权益已生效。" : "微信扫码后点击按钮即可开通演示会员。";
  button.textContent = user?.member ? "已开通会员" : "微信扫码开通会员";
  button.disabled = Boolean(user?.member);

  button.addEventListener("click", () => {
    const users = getUsers();
    const current = users.find((item) => item.account === session.account);
    if (current) {
      current.member = true;
      current.memberSince = new Date().toLocaleString();
      saveUsers(users);
      message.textContent = "会员已开通，可享免配送费和会员优惠。";
      button.textContent = "已开通会员";
      button.disabled = true;
    }
  });
}

function formToObject(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function renderAdminSelects() {
  const categorySelect = document.querySelector("#shopCategorySelect");
  const shopSelect = document.querySelector("#productShopSelect");
  if (categorySelect) {
    categorySelect.innerHTML = CATEGORIES.map((item) => `<option value="${item.id}">${item.name}</option>`).join("");
  }
  if (shopSelect) {
    shopSelect.innerHTML = SHOPS.map((shop) => `<option value="${shop.id}">${shop.name}</option>`).join("");
  }
}

function renderAdminCatalog() {
  const container = document.querySelector("#adminCatalog");
  if (!container) return;
  const categoryHtml = CATEGORIES.length ? `
    <article class="catalog-card">
      <h3>店铺种类</h3>
      <div class="category-manage-list">
        ${CATEGORIES.map((item) => `
          <span class="category-pill">
            ${item.icon} ${item.name}
            <button type="button" data-status-type="category" data-status-id="${item.id}" data-status-active="${item.active === false ? "1" : "0"}">
              ${item.active === false ? "上架" : "下架"}
            </button>
          </span>
        `).join("")}
      </div>
    </article>
  ` : "";
  const shopHtml = SHOPS.length ? SHOPS.map((shop) => {
    const products = (shop.products || []).map(normalizeProduct);
    const productHtml = products.length ? products.map((product) => `
      <div class="catalog-product">
        <img src="${product.image || productImage({ ...shop, products }, 0)}" alt="${product.name}">
        <div>
          <strong>${product.name}</strong>
          <p>${product.group} · ${money(product.price)} · ${product.active === false ? "已下架" : "在售"}</p>
        </div>
        <button class="button small" type="button" data-status-type="product" data-status-id="${product.id}" data-status-active="${product.active === false ? "1" : "0"}">
          ${product.active === false ? "上架" : "下架"}
        </button>
      </div>
    `).join("") : `<p class="empty-state">暂无商品。</p>`;
    return `
      <article class="catalog-card">
        <div class="catalog-shop-head">
          <img src="${shop.image}" alt="${shop.name}">
          <div>
            <strong>${shop.name}</strong>
            <p>${shop.desc} · ${shop.active === false ? "已下架" : "营业中"}</p>
          </div>
          <button class="button small" type="button" data-status-type="shop" data-status-id="${shop.id}" data-status-active="${shop.active === false ? "1" : "0"}">
            ${shop.active === false ? "上架店铺" : "下架店铺"}
          </button>
        </div>
        <div class="catalog-products">${productHtml}</div>
      </article>
    `;
  }).join("") : `<p class="empty-state">暂无店铺。</p>`;
  container.innerHTML = categoryHtml + shopHtml;
}

function setupAdminForms() {
  const message = document.querySelector("#adminManageMessage");
  if (!message) return;
  if (message.dataset.bound === "1") return;
  message.dataset.bound = "1";

  const categoryForm = document.querySelector("#categoryForm");
  const shopForm = document.querySelector("#shopForm");
  const productForm = document.querySelector("#productForm");

  async function save(path, body, form) {
    try {
      await apiRequest(path, { method: "POST", body: JSON.stringify(body) });
      message.textContent = "已保存到 MySQL 数据库，并同步刷新页面数据。";
      form.reset();
      await loadCatalog(true);
      renderAdminSelects();
      renderAdminCatalog();
    } catch (error) {
      message.textContent = `保存失败：${error.message}。请确认已启动 Node 服务并连接 MySQL。`;
    }
  }

  categoryForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    save("/api/admin/categories", formToObject(categoryForm), categoryForm);
  });

  shopForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    save("/api/admin/shops", formToObject(shopForm), shopForm);
  });

  productForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    save("/api/admin/products", formToObject(productForm), productForm);
  });

  document.querySelector("#adminCatalog")?.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-status-type]");
    if (!button) return;
    try {
      await apiRequest("/api/admin/status", {
        method: "PATCH",
        body: JSON.stringify({
          type: button.dataset.statusType,
          id: button.dataset.statusId,
          active: button.dataset.statusActive === "1"
        })
      });
      message.textContent = "状态已更新。";
      await loadCatalog(true);
      renderAdminSelects();
      renderAdminCatalog();
    } catch (error) {
      message.textContent = `状态更新失败：${error.message}`;
    }
  });
}

async function setupAdmin() {
  const container = document.querySelector("#adminOrders");
  if (!container) return;
  if (!requireAdmin()) return;
  await loadCatalog(true);
  renderAdminSelects();
  renderAdminCatalog();
  setupAdminForms();

  const users = getUsers();
  const orders = readStore(STORE.orders, []);
  document.querySelector("#adminUserCount").textContent = users.length;
  document.querySelector("#adminMemberCount").textContent = users.filter((user) => user.member).length;
  document.querySelector("#adminOrderCount").textContent = orders.length;
  document.querySelector("#adminRefundCount").textContent = orders.filter((order) => order.refund === "退款申请中").length;
  container.innerHTML = orders.length ? orders.map((order) => orderTemplate(order, true)).join("") : `<p class="empty-state">暂无订单。</p>`;

  container.querySelectorAll("[data-admin-refund]").forEach((button) => {
    button.addEventListener("click", () => {
      const orders = readStore(STORE.orders, []);
      const order = orders.find((item) => item.id === button.dataset.adminRefund);
      if (order) {
        order.refund = button.dataset.result;
        order.status = button.dataset.result;
        writeStore(STORE.orders, orders);
        setupAdmin();
      }
    });
  });
}

async function bootstrap() {
  updateNav();
  setupLogin();
  await loadCatalog(false);
  renderHome();
  setupShops();
  setupMenu();
  setupOrders();
  setupMember();
  setupAdmin();
}

bootstrap();
