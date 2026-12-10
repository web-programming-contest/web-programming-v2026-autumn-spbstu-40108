import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

app.use(
  cors({
    origin: '*',
    credentials: true,
  }),
);
app.use(express.json());

function writeLog(message) {
  process.stdout.write(`${message}\n`);
}

// Request logger
app.use((req, res, next) => {
  writeLog(`[REQ] ${req.method} ${req.url}`);
  next();
});

// Serve static images from client public assets
const imagesPath = path.join(__dirname, '../client/public/images');
app.use('/images', express.static(imagesPath));

// Data file paths
const GOODS_FILE = path.join(__dirname, 'data/goods.json');
const ORDERS_FILE = path.join(__dirname, 'data/orders.json');
const USERS_FILE = path.join(__dirname, 'data/users.json');

// Helper async file read
async function readJsonFile(filePath, defaultValue = []) {
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error.message);
    return defaultValue;
  }
}

// Helper async file write
async function writeJsonFile(filePath, data) {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

const router = new express.Router();

// Root landing page for the backend API
router.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="ru">
    <head>
      <meta charset="UTF-8">
      <title>Gadget Hub — Backend API</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #F6F8FC; margin: 0; padding: 40px; color: #1F242D; display: flex; justify-content: center; }
        .card { background: #fff; border-radius: 16px; padding: 36px; max-width: 600px; box-shadow: 0 4px 20px rgba(0,0,0,0.06); }
        h1 { color: #1E6DEB; margin-top: 0; }
        .badge { background: #E8F5E9; color: #2E7D32; padding: 4px 10px; border-radius: 20px; font-weight: bold; font-size: 13px; }
        a.btn { display: inline-block; background: #1E6DEB; color: #fff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; margin: 16px 0; }
        ul { line-height: 1.8; }
        code { background: #EEF2F6; padding: 2px 6px; border-radius: 4px; color: #1E6DEB; }
      </style>
    </head>
    <body>
      <div class="card">
        <span class="badge">● Сервер активен</span>
        <h1>Gadget Hub — Backend API (8080)</h1>
        <p>Бекенд Express.js успешно запущен и готов к обработке запросов.</p>
        <p>Для просмотра веб-интерфейса интернет-магазина откройте фронтенд:</p>
        <a class="btn" href="http://localhost:3000" target="_blank">👉 Открыть интернет-магазин (http://localhost:3000)</a>
        <h3>Доступные REST API эндпоинты:</h3>
        <ul>
          <li><a href="/goods"><code>GET /goods</code></a> — Список всех товаров (JSON)</li>
          <li><a href="/orders"><code>GET /orders</code></a> — Список заказов (JSON)</li>
          <li><code>POST /login</code> — Вход пользователя</li>
          <li><code>POST /logout</code> — Выход</li>
          <li><code>POST /orders</code> — Создание заказа</li>
        </ul>
      </div>
    </body>
    </html>
  `);
});

// 1. POST /login
router.post('/login', async (req, res) => {
  try {
    const {username, password} = req.body;
    if (!username || !password) {
      return res
        .status(400)
        .json({error: 'Пожалуйста, заполните логин и пароль'});
    }

    const users = await readJsonFile(USERS_FILE);
    const user = users.find(
      (u) => u.username === username.trim() && u.password === password,
    );

    if (!user) {
      return res.status(401).json({
        error:
          'такого пользователя нет, возможно неправильный логин или пароль - проверьте данные',
      });
    }

    return res.json({
      success: true,
      message: 'Успешная авторизация',
      user: {
        username: user.username,
        name: user.name || user.username,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({error: 'Внутренняя ошибка сервера'});
  }
});

// 2. POST /logout
router.post('/logout', (req, res) => {
  res.json({success: true, message: 'Вы успешно вышли из системы'});
});

// 3. GET /goods
router.get('/goods', async (req, res) => {
  try {
    let goods = await readJsonFile(GOODS_FILE);

    const {type, color, minPrice, maxPrice, sort} = req.query;

    // Filter by type / category if specified
    if (type) {
      const types = Array.isArray(type) ? type : type.split(',');
      goods = goods.filter(
        (item) => types.includes(item.type) || types.includes(item.category),
      );
    }

    // Filter by color if specified
    if (color) {
      const colors = Array.isArray(color) ? color : color.split(',');
      goods = goods.filter((item) => colors.includes(item.color));
    }

    // Filter by price range
    if (minPrice) {
      goods = goods.filter((item) => item.price >= Number(minPrice));
    }
    if (maxPrice) {
      goods = goods.filter((item) => item.price <= Number(maxPrice));
    }

    // Sort
    if (sort === 'cheap') {
      goods.sort((a, b) => a.price - b.price);
    } else if (sort === 'expensive') {
      goods.sort((a, b) => b.price - a.price);
    } else if (sort === 'popular') {
      goods.sort((a, b) => b.rating - a.rating);
    } else if (sort === 'new') {
      goods.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    }

    res.json(goods);
  } catch (err) {
    console.error('Goods fetch error:', err);
    res.status(500).json({error: 'Не удалось загрузить товары'});
  }
});

// 4. GET /orders
router.get('/orders', async (req, res) => {
  try {
    const orders = await readJsonFile(ORDERS_FILE);
    res.json(orders);
  } catch (err) {
    console.error('Orders fetch error:', err);
    res.status(500).json({error: 'Не удалось загрузить заказы'});
  }
});

// 5. POST /orders
router.post('/orders', async (req, res) => {
  try {
    const {
      items,
      phone,
      email,
      deliveryType,
      address,
      paymentMethod,
      needPackaging,
    } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({error: 'Корзина пуста'});
    }
    if (!phone) {
      return res.status(400).json({error: 'Номер телефона обязателен'});
    }
    if (deliveryType === 'Доставка' && !address) {
      return res.status(400).json({error: 'Адрес обязателен при доставке'});
    }

    const orders = await readJsonFile(ORDERS_FILE);

    // Compute total items count and total price
    const itemsCount = items.reduce(
      (acc, item) => acc + (item.quantity || 1),
      0,
    );
    const totalPrice = items.reduce(
      (acc, item) => acc + item.price * (item.quantity || 1),
      0,
    );

    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const formattedDate = `${day}.${month}.${year}`;

    // Order ID (e.g. 5 digits like 62903)
    const newId = Math.floor(10000 + Math.random() * 90000);

    const newOrder = {
      id: newId,
      date: formattedDate,
      itemsCount,
      totalPrice,
      phone,
      email: email || '',
      deliveryType: deliveryType || 'Самовывоз',
      address: address || '',
      paymentMethod: paymentMethod || 'По карте',
      needPackaging: Boolean(needPackaging),
      items,
    };

    orders.unshift(newOrder); // Most recent first
    await writeJsonFile(ORDERS_FILE, orders);

    // Terminal log for acceptance criteria 10 (PDF page 15)
    writeLog('\n====================================================');
    writeLog('[БЕКЕНД] Заказ успешно оформлен и добавлен в базу!');
    writeLog(`  Номер заказа: №${newOrder.id}`);
    writeLog(`  Дата: ${newOrder.date}`);
    writeLog(`  Телефон: ${phone} ${email ? `| E-mail: ${email}` : ''}`);
    writeLog(
      `  Способ получения: ${deliveryType} ${address ? `(${address})` : ''}`,
    );
    writeLog(
      `  Оплата: ${paymentMethod} ${needPackaging ? '| С подарочной упаковкой' : ''}`,
    );
    writeLog(
      `  Количество товаров: ${itemsCount} шт. | Сумма: ${totalPrice.toLocaleString('ru-RU')} ₽`,
    );
    writeLog('  Состав заказа:');
    items.forEach((it, idx) => {
      writeLog(
        `    ${idx + 1}. ${it.name} — ${it.quantity} шт. x ${it.price.toLocaleString('ru-RU')} ₽`,
      );
    });
    writeLog(
      '  [OK] Данные о заказе успешно асинхронно сохранены в server/data/orders.json',
    );
    writeLog('====================================================\n');

    return res.status(201).json({
      success: true,
      message: 'Спасибо за заказ!',
      orderId: newOrder.id,
      order: newOrder,
    });
  } catch (err) {
    console.error('Create order error:', err);
    res.status(500).json({error: 'Не удалось оформить заказ'});
  }
});

// Mount router
app.use('/api', router);
app.use('/', router);

// Start server
app.listen(PORT, () => {
  writeLog(`Backend server running on http://localhost:${PORT}`);
});
