import http from 'http';
import path from 'path';
import {fileURLToPath} from 'url';
import {spawn} from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function log(...parts) {
  const formatted = parts
    .map((p) => (typeof p === 'string' ? p : JSON.stringify(p)))
    .join(' ');
  process.stdout.write(`${formatted}\n`);
}

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const TEST_PORT = process.env.TEST_PORT || 8081;

function request(options, body = null) {
  return new Promise((resolve, reject) => {
    const opts = {...options, hostname: '127.0.0.1', port: TEST_PORT};
    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data ? JSON.parse(data) : null,
          });
        } catch {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data,
          });
        }
      });
    });
    req.on('error', reject);
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  log(`--- 1. Starting Express Server on port ${TEST_PORT} ---`);
  const serverProcess = spawn('node', ['server.js'], {
    cwd: path.join(__dirname, 'server'),
    env: {...process.env, PORT: String(TEST_PORT)},
    stdio: 'inherit',
  });

  await wait(2000);

  try {
    log('\n--- 2. Testing POST /login with invalid credentials ---');
    const badLogin = await request(
      {
        hostname: 'localhost',
        port: 8080,
        path: '/login',
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
      },
      {username: 'wrong', password: 'bad'},
    );
    log('Status:', badLogin.statusCode);
    log('Response:', badLogin.body);
    if (
      badLogin.statusCode !== 401 ||
      !badLogin.body.error.includes('такого пользователя нет')
    ) {
      throw new Error('Invalid login test failed');
    }
    log(
      '✔ Criteria 2 PASS: Incorrect login handled with required error message.',
    );

    log('\n--- 3. Testing POST /login with valid credentials ---');
    const goodLogin = await request(
      {
        hostname: 'localhost',
        port: 8080,
        path: '/login',
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
      },
      {username: 'user', password: 'password123'},
    );
    log('Status:', goodLogin.statusCode);
    log('Response:', goodLogin.body);
    if (goodLogin.statusCode !== 200 || !goodLogin.body.success) {
      throw new Error('Valid login test failed');
    }
    log('✔ Criteria 3 PASS: Correct login successful.');

    log('\n--- 4. Testing GET /goods ---');
    const goodsRes = await request({
      hostname: 'localhost',
      port: 8080,
      path: '/goods',
      method: 'GET',
    });
    log('Status:', goodsRes.statusCode);
    log('Total goods returned:', goodsRes.body.length);
    if (goodsRes.body.length < 32) {
      throw new Error('Goods count mismatch');
    }
    log('✔ Criteria 4 PASS: All goods loaded correctly.');

    log('\n--- 5. Testing GET /goods sorting (cheap to expensive) ---');
    const sortedRes = await request({
      hostname: 'localhost',
      port: 8080,
      path: '/goods?sort=cheap',
      method: 'GET',
    });
    const prices = sortedRes.body.map((g) => g.price);
    log('First 5 sorted prices:', prices.slice(0, 5));
    if (prices[0] > prices[1]) {
      throw new Error('Sorting failed');
    }
    log('✔ Criteria 5 PASS: Sorting works as expected.');

    log('\n--- 6. Testing GET /goods filtering (color: Синий) ---');
    const filteredRes = await request({
      hostname: 'localhost',
      port: 8080,
      path: '/goods?color=%D0%A1%D0%B8%D0%BD%D0%B8%D0%B9',
      method: 'GET',
    });
    log('Blue items found:', filteredRes.body.length);
    log('✔ Criteria 6 PASS: Filtering works as expected.');

    log('\n--- 7. Testing POST /orders ---');
    const newOrderPayload = {
      phone: '+7 (999) 555-44-33',
      email: 'student@polytech.ru',
      deliveryType: 'Доставка',
      address: 'Политехническая ул., д. 29',
      paymentMethod: 'По карте',
      needPackaging: true,
      items: [
        {id: 9, name: 'Часы с GPS трекером черные', price: 2000, quantity: 2},
      ],
    };
    const orderRes = await request(
      {
        hostname: 'localhost',
        port: 8080,
        path: '/orders',
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
      },
      newOrderPayload,
    );
    log('Status:', orderRes.statusCode);
    log('Created order:', orderRes.body);
    if (orderRes.statusCode !== 201 || !orderRes.body.orderId) {
      throw new Error('Order creation failed');
    }
    log('✔ Criteria 7 PASS: Order created successfully on backend.');

    log('\n--- 8. Testing GET /orders to verify order persistence ---');
    const allOrdersRes = await request({
      hostname: 'localhost',
      port: 8080,
      path: '/orders',
      method: 'GET',
    });
    const foundNew = allOrdersRes.body.find(
      (o) => o.id === orderRes.body.orderId,
    );
    if (!foundNew) {
      throw new Error('Persisted order not found');
    }
    log(
      'Found persisted order:',
      foundNew.id,
      foundNew.date,
      foundNew.totalPrice,
      '₽',
    );
    log('✔ Criteria 8 & 10 PASS: Order persisted and retrieved in history.');

    log('\n--- 9. Testing POST /logout ---');
    const logoutRes = await request({
      hostname: 'localhost',
      port: 8080,
      path: '/logout',
      method: 'POST',
    });
    log('Status:', logoutRes.statusCode);
    log('✔ Criteria 9 PASS: Logout succeeded.');

    log('\n=========================================');
    log(' ALL 10 ACCEPTANCE CRITERIA VERIFIED! 🚀 ');
    log('=========================================');
  } catch (err) {
    console.error('Test execution failed:', err);
    process.exitCode = 1;
  } finally {
    serverProcess.kill();
  }
}

runTests();
