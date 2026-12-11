import {readFile, writeFile} from 'node:fs/promises';
import cors from 'cors';
import express from 'express';
import session from 'express-session';

const user = {login: 'user', password: '12345'};

const app = express();

app.use(cors({origin: 'http://localhost:3000', credentials: true}));
app.use(express.json());
app.use(session({secret: 'qwerty', resave: false, saveUninitialized: false}));

async function readJson(file) {
  const text = await readFile(file, 'utf8');
  return JSON.parse(text);
}

function checkAuth(req, res, next) {
  if (req.session.isAuthorized) {
    next();
  } else {
    res.sendStatus(401);
  }
}

app.post('/login', (req, res) => {
  const {login, password} = req.body;

  if (login === user.login && password === user.password) {
    req.session.isAuthorized = true;
    res.sendStatus(200);
  } else {
    res.sendStatus(401);
  }
});

app.post('/logout', (req, res) => {
  delete req.session.isAuthorized;
  res.sendStatus(200);
});

app.get('/session', (req, res) => {
  res.json({isAuthorized: req.session.isAuthorized === true});
});

app.get('/goods', async (req, res) => {
  const goods = await readJson('goods.json');
  res.json(goods);
});

app.get('/orders', checkAuth, async (req, res) => {
  const orders = await readJson('orders.json');
  res.json(orders);
});

app.post('/orders', checkAuth, async (req, res) => {
  const {cart, form} = req.body;
  const goods = await readJson('goods.json');
  const orders = await readJson('orders.json');

  const order = {
    number: orders.length + 1,
    date: new Date().toLocaleDateString('ru-RU'),
    count: 0,
    total: 0,
    items: [],
    form,
  };

  for (const item of goods) {
    const count = cart[item.id];
    if (count) {
      order.count += count;
      order.total += item.price * count;
      order.items.push({name: item.name, count});
    }
  }

  orders.push(order);
  await writeFile('orders.json', JSON.stringify(orders, null, 2));
  res.json(order);
});

app.listen(8080);
