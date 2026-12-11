import { createServer } from 'node:http';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';

const host = 'localhost';
const origin = 'http://localhost:3000';
const file = path => new URL(path, import.meta.url);
const readJson = async path => JSON.parse(await readFile(file(path), 'utf8'));
const { descriptions, products } = await readJson('./backend/goods.json');
const goods = products.map(item => ({
  ...item,
  description: descriptions[item.type],
  specs: { 'Тип товара': item.type, 'Цвет': item.color, ...item.specs },
}));
const ordersFile = './backend/orders.json';
const temporaryFile = file('./backend/.orders.tmp');
const sessions = new Set();

const pages = ['/', '/login', '/catalog', '/cart'];
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ttf': 'font/ttf',
};

createServer(async (req, res) => {
  const path = new URL(req.url, origin).pathname;
  const name = pages.includes(path) ? '/index.html' : path;
  const type = mime[extname(name)];
  if (req.method === 'GET' && type && /^\/(?:[\w-]+\/)*[\w.-]+$/.test(name)) {
    const content = await readFile(file('./frontend' + name)).catch(() => null);
    if (content) return res.writeHead(200, { 'Content-Type': type }).end(content);
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Страница не найдена');
}).listen(3000, host, () => console.log('Сайт  ' + origin));

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  req.setEncoding('utf8');
  let text = '';
  for await (const chunk of req) {
    if (text.length <= 16384) text += chunk;
  }
  if (text.length > 16384) return null;
  try { return JSON.parse(text); } catch { return null; }
}

function makeOrder(data) {
  const { items, phone, email, delivery, address, payment, wrap } = data ?? {};
  if (!Array.isArray(items) || !items.length || typeof phone !== 'string' || !phone.trim()) return null;
  if (typeof email !== 'string' || (email && !/^[^\s@]+@[^\s@]+$/.test(email))) return null;
  if (!['pickup', 'delivery'].includes(delivery) || !['card', 'cash'].includes(payment)) return null;
  if (delivery === 'delivery' && (typeof address !== 'string' || !address.trim())) return null;
  if (typeof wrap !== 'boolean') return null;

  const orderItems = [];
  let count = 0;
  let total = 0;
  for (const item of items) {
    const { id, quantity } = item ?? {};
    const product = goods.find(item => item.id === id);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 999 ||
        orderItems.some(item => item.id === id)) return null;
    orderItems.push({ id, name: product.name, price: product.price, quantity });
    count += quantity;
    total += quantity * product.price;
  }
  return {
    date: new Date().toISOString(), items: orderItems, count, total,
    phone: phone.trim(), email, delivery, payment, wrap,
    address: delivery === 'delivery' ? address.trim() : '',
  };
}

// Следующая запись начинается после предыдущей. Готовый JSON заменяет старый файл.
let pendingWrite = Promise.resolve();
function saveOrder(order) {
  const result = pendingWrite.then(async () => {
    const orders = await readJson(ordersFile);
    const saved = { id: (orders.at(-1)?.id ?? 0) + 1, ...order };
    orders.push(saved);
    await writeFile(temporaryFile, JSON.stringify(orders, null, 2) + '\n');
    await rename(temporaryFile, file(ordersFile));
    return saved;
  });
  pendingWrite = result.catch(() => {});
  return result;
}

const sessionCookie = '; HttpOnly; SameSite=Strict; Path=/';

createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Cache-Control', 'no-store');
  if (req.headers.origin && req.headers.origin !== origin) {
    return send(res, 403, { message: 'Источник запроса не разрешен' });
  }
  if (req.method === 'OPTIONS') return res.writeHead(204, {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  }).end();

  const token = req.headers.cookie?.match(/(?:^|;\s*)gadget_session=([^;]+)/)?.[1];
  const signedIn = sessions.has(token);
  const route = req.method + ' ' + new URL(req.url, origin).pathname;
  if ((route === 'GET /orders' || route === 'POST /orders') && !signedIn) {
    return send(res, 401, { message: 'Войдите в систему.' });
  }

  try {
    switch (route) {
      case 'GET /session': return send(res, 200, { signedIn });
      case 'GET /goods': return send(res, 200, goods);
      case 'POST /login': {
        const data = await readBody(req);
        if (data?.login !== 'student' || data?.password !== 'gadget123') {
          return send(res, 401, { message: 'Такого пользователя нет, возможно неправильный логин или пароль — проверьте данные.' });
        }
        sessions.delete(token);
        const session = randomUUID();
        sessions.add(session);
        res.setHeader('Set-Cookie', 'gadget_session=' + session + sessionCookie);
        return send(res, 200, { signedIn: true });
      }
      case 'POST /logout':
        sessions.delete(token);
        res.setHeader('Set-Cookie', 'gadget_session=' + sessionCookie + '; Max-Age=0');
        return send(res, 200, { signedIn: false });
      case 'GET /orders': {
        const orders = await readJson(ordersFile);
        const history = orders.reverse().map(({ id, date, count, total }) => ({ id, date, count, total }));
        return send(res, 200, history);
      }
      case 'POST /orders': {
        const order = makeOrder(await readBody(req));
        if (!order) return send(res, 400, { message: 'Проверьте данные заказа и товары в корзине.' });
        return send(res, 201, await saveOrder(order));
      }
      default: return send(res, 404, { message: 'Метод API не найден.' });
    }
  } catch (error) {
    console.error(error);
    send(res, 500, { message: 'Ошибка сервера. Попробуйте еще раз.' });
  }
}).listen(8080, host, () => console.log('API   http://localhost:8080'));
