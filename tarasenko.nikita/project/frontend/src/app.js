const main = document.querySelector('main');
const dialog = document.querySelector('dialog');
const popup = document.querySelector('#popup');
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) =>
      ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[
        c
      ],
  );
const money = (v) => `${v.toLocaleString('ru-RU')} ₽`;
const icon = (n) => `<img alt="" src="public/assets/icons/${n}.svg">`;
const button = (text, action, style = '') =>
  `<button type="button" class="${style}" data-action="${esc(action)}">${text}</button>`;
let goods = [];
let user = '';
let cart = {};
let page = 1;
let sort = 'addedAt:-1';
let filters = {};
const offset = {hit: 0, new: 0};
let modalId = 0;
let success = false;
const route = () => location.hash.slice(1) || 'home';
const get = (id) => goods.find((g) => g.id === Number(id));
const selected = () => goods.filter((g) => cart[g.id] > 0);
async function api(path, body) {
  const res = await fetch(`http://localhost:8080/${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'include',
    headers: body === undefined ? {} : {'Content-Type': 'application/json'},
    body: JSON.stringify(body),
  });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) {
    if (res.status === 401 && user && path !== 'login') {
      user = '';
      cart = {};
      location.hash = 'login';
    }
    throw Object.assign(new Error(data?.message || 'Ошибка сервера'), {
      status: res.status,
    });
  }
  return data;
}
function readCart() {
  try {
    cart = JSON.parse(localStorage.getItem(`cart:${user}`)) || {};
  } catch {
    cart = {};
  }
}
function message(html) {
  popup.innerHTML = html;
  if (!dialog.open) {
    dialog.showModal();
  }
}
function header() {
  const link = (key, title) =>
    `<a class="${route() === key || (key === 'cart' && route() === 'history') ? 'active' : ''}" href="#${key}">${title}</a>`;
  document.querySelector('nav').innerHTML =
    `<a class="brand" href="#home"><img src="public/assets/logo.png" alt="Gadget Hub"></a>${link('catalog', `${icon('catalog')}Каталог`)}${user ? link('cart', `${icon('card')}Корзина${selected().length ? ` ${Object.values(cart).reduce((a, b) => a + b, 0)}` : ''}`) + button('Выйти', 'logout') : link('login', `${icon('profile')}Войти`)}`;
}
function controls(id) {
  return cart[id]
    ? `<span class="step">${button('−', `minus/${id}`)} ${cart[id]} ${button('+', `plus/${id}`)}</span>`
    : button('В корзину', `plus/${id}`);
}
const photo = (g) =>
  `<img alt="${esc(g.name)}" src="public/assets/goods/${esc(g.image)}">`;
const badges = (g) =>
  g.labels
    .map(
      (l) =>
        `<span class="badge ${l}">${l === 'new' ? 'Новинка' : 'Хит'}</span>`,
    )
    .join('');
const rating = (g) =>
  `<span><span class="star">★</span> ${g.rating.toLocaleString('ru-RU')}</span>`;
function card(g, shopping) {
  return `<article class="card" data-product="${g.id}"><button class="product" data-action="detail/${g.id}"><span class="photo">${photo(g)}<span class="badges">${badges(g)}</span></span><b class="price">${money(g.price)}</b><span class="name">${esc(g.name)}</span></button><div class="bar">${rating(g)} ${shopping ? controls(g.id) : ''}</div></article>`;
}
function detail(id) {
  modalId = id;
  const g = get(id);
  message(
    `<div class="detail">${photo(g)}<div>${badges(g)}<h2>${esc(g.name)}</h2>${rating(g)}<p>${esc(g.description)}</p><h3>Характеристики</h3>${Object.entries(
      g.characteristics,
    )
      .map(([k, v]) => `<p>${esc(k)} — ${esc(v)}</p>`)
      .join(
        '',
      )}<b class="price">${money(g.price)}</b>${controls(id)}</div></div>`,
  );
}
function shelf(key, title, copy) {
  const list = goods.filter((g) => g.labels.includes(key));
  const start = offset[key];
  return `<section class="shelf"><div><h2>${title}</h2><p>${copy}</p>${button('←', `prev/${key}`)} ${button('→', `next/${key}`)}</div><div class="grid">${list
    .slice(0, 3)
    .map((_, i) => card(list[(start + i + list.length) % list.length], false))
    .join('')}</div></section>`;
}
function home() {
  main.innerHTML = `<a href="#catalog"><img class="hero" src="public/assets/home/banner.webp" alt="Super Sale. Умный робот-друг Red solution Reddy Air"></a>${shelf('hit', 'Хиты продаж', 'Тысячи покупателей уже одобрили эти товары. Самые популярные, проверенные и надёжные гаджеты!')}${shelf('new', 'Новинки', 'Их только произвели — они уже у нас! Всё самое новое и свежее на рынке электроники.')}<h2>Преимущества</h2><section class="benefits"><div><strong>↗</strong>Утром заказали, вечером получили</div><div><strong>₽</strong>С товаром что-то не так? Вернём деньги</div><div><strong>✓</strong>Только оригинальные товары</div></section><section class="contacts"><h2>Работаем 24/7</h2><div class="row"><a href="tel:88006783424">8 (800) 678-34-24</a><a href="mailto:gadget@hub.ru">gadget@hub.ru</a><span>Санкт-Петербург, ул. Барочная, д. 7, корпус 2</span></div></section>`;
}
const field = (label, name, type = 'text', required = false, value = '') =>
  `<label class="field">${label}<input type="${type}" name="${name}" value="${esc(value)}" ${required ? 'required' : ''}><small>${required ? 'Заполните обязательное поле' : 'Проверьте значение поля'}</small></label>`;
function catalog() {
  const [sortKey, direction] = sort.split(':');
  const list = goods
    .filter(
      (g) =>
        ['type', 'color'].every(
          (k) => !filters[k]?.length || filters[k].includes(g[k]),
        ) &&
        g.price >= Number(filters.min || 0) &&
        g.price <= Number(filters.max || Infinity),
    )
    .sort(
      (a, b) =>
        (a[sortKey] > b[sortKey] ? 1 : a[sortKey] < b[sortKey] ? -1 : 0) *
        direction,
    );
  const count = Math.ceil(list.length / 9);
  const checks = (key, title) =>
    `<fieldset><legend>${title}</legend>${[...new Set(goods.map((g) => g[key]))].map((v) => `<label><input type="checkbox" name="${key}" value="${esc(v)}" ${filters[key]?.includes(v) ? 'checked' : ''}> ${esc(v)}</label>`).join('')}</fieldset>`;
  const sorts = [
    ['addedAt:-1', 'Новые'],
    ['addedAt:1', 'Сначала старые'],
    ['popularity:-1', 'Популярные'],
    ['popularity:1', 'Менее популярные'],
    ['price:1', 'Подешевле'],
    ['price:-1', 'Подороже'],
  ];
  main.innerHTML = `<h1>Каталог товаров</h1><div class="catalog"><section><div class="sort">${sorts.map(([v, t]) => button(t, `sort/${v}`, v === sort ? 'chosen' : '')).join('')}</div><div class="grid">${
    list
      .slice((page - 1) * 9, page * 9)
      .map((g) => card(g, true))
      .join('') || 'Товары по вашему запросу не найдены'
  }</div><div class="pages">${Array.from({length: count}, (_, i) => i + 1)
    .map((n) =>
      n <= 3 || n === count || n === page
        ? (n === count && count > 3 ? '… ' : '') +
          button(n, `page/${n}`, n === page ? 'chosen' : '')
        : '',
    )
    .join(
      '',
    )}</div></section><aside><form id="filters"><h3>Цена, ₽</h3><div class="row">${field('От', 'min', 'number', false, filters.min)}${field('До', 'max', 'number', false, filters.max)}</div>${checks('type', 'Тип товара')}${checks('color', 'Цвет')}<button class="primary">Показать</button> ${button('Сбросить', 'reset')}</form></aside></div>`;
}
function basket() {
  const items = selected();
  main.innerHTML = `<h1>Оформление заказа</h1>${tabs()}${success ? '<p class="notice">Спасибо, ваш заказ успешно оформлен</p>' : ''}${items.length ? `<section id="lines">${lines()}</section><form class="checkout" id="checkout"><h2>Оформление заказа</h2>${field('Электронная почта', 'email', 'email')}${field('Номер телефона', 'phone', 'tel', true)}<fieldset><legend>Способ получения</legend><label><input type="radio" name="delivery" value="PICKUP" checked> Самовывоз</label><label><input type="radio" name="delivery" value="DELIVERY"> Доставка</label></fieldset><div id="address" hidden>${field('Адрес доставки', 'address')}</div><label>Оплата<select name="payment"><option value="CARD">По карте</option><option value="CASH">Наличными</option></select></label><label><input type="checkbox" name="packaging"> Нужна упаковка</label><button class="primary">Оформить заказ</button></form>` : '<p>Ознакомьтесь с новинками и хитами на главной или найдите нужное в каталоге.</p><a href="#catalog">Перейти в каталог →</a>'}`;
}
function lines() {
  return `${selected()
    .map(
      (g) =>
        `<div class="line"><input type="checkbox" name="remove" aria-label="Выбрать ${esc(g.name)}" value="${g.id}">${photo(g)}<span class="grow">${esc(g.name)}</span>${controls(g.id)}<b>${money(g.price * cart[g.id])}</b>${button('Удалить', `remove/${g.id}`)}</div>`,
    )
    .join(
      '',
    )}<div class="bar">${button('Удалить отмеченные', 'remove/selected')}<b>Итого ${money(selected().reduce((s, g) => s + g.price * cart[g.id], 0))}</b></div>`;
}
const tabs = () =>
  `<div class="tabs"><a href="#cart" class="${route() === 'cart' ? 'current' : ''}">Корзина</a><a href="#history" class="${route() === 'history' ? 'current' : ''}">История заказов</a></div>`;
async function render() {
  header();
  const r = route();
  document.body.dataset.page = r;
  if (['catalog', 'history', 'cart'].includes(r) && !user) {
    location.replace('#login');
    return;
  }
  if (r === 'catalog') {
    catalog();
  } else if (r === 'cart') {
    basket();
  } else if (r === 'history') {
    main.innerHTML = `<h1>История заказов</h1>${tabs()}`;
    const orders = await api('orders');
    if (route() === r) {
      main.insertAdjacentHTML(
        'beforeend',
        orders
          .map(
            (o) =>
              `<div class="line"><b>Заказ № ${o.id}</b><span class="grow">${new Date(o.createdAt).toLocaleString('ru-RU')}</span>${o.itemsCount} шт. <b>${money(o.totalPrice)}</b></div>`,
          )
          .join('') || '<p>Заказов пока нет</p>',
      );
    }
  } else if (r === 'login') {
    main.innerHTML = `<form id="login" class="panel"><h1>Добро пожаловать!</h1>${field('Имя пользователя', 'username', 'text', true)}${field('Пароль', 'password', 'password', true)}<button class="primary">Войти</button></form>`;
  } else {
    home();
  }
}
function updateBasket() {
  if (Object.keys(cart).length) {
    localStorage.setItem(`cart:${user}`, JSON.stringify(cart));
  } else {
    localStorage.removeItem(`cart:${user}`);
  }
  header();
  if (
    route() === 'cart' &&
    selected().length &&
    document.querySelector('#lines')
  ) {
    const marked = new Set(
      [...document.querySelectorAll('[name=remove]:checked')].map(
        (input) => input.value,
      ),
    );
    document.querySelector('#lines').innerHTML = lines();
    document
      .querySelectorAll('[name=remove]')
      .forEach((e) => (e.checked = marked.has(e.value)));
  } else {
    render();
  }
  if (dialog.open && modalId) {
    detail(modalId);
  }
}
function confirmRemove(ids) {
  if (ids.length) {
    message(
      `<h2>Вы уверены, что хотите удалить?</h2>${button('Удалить', `confirm/${ids.join(',')}`, 'primary')} ${button('Отмена', 'close')}`,
    );
  }
}
document.addEventListener('click', async (e) => {
  const target = e.target.closest('[data-action],.close');
  if (!target) {
    const productCard = e.target.closest('[data-product]');
    if (productCard) {
      detail(productCard.dataset.product);
    }
    return;
  }
  const [action, id] = String(target.dataset.action || 'close').split('/');
  try {
    if (action === 'close') {
      dialog.close();
    }
    if (action === 'detail') {
      detail(id);
    }
    if (action === 'logout') {
      await api('logout', {});
      user = '';
      cart = {};
      success = false;
      location.hash = 'home';
      await render();
    }
    if (action === 'plus' || action === 'minus') {
      if (!user) {
        dialog.close();
        location.hash = 'login';
        return;
      }
      const n = Math.max(
        0,
        Math.min(99, (cart[id] || 0) + (action === 'plus' ? 1 : -1)),
      );
      if (!n && route() === 'cart') {
        confirmRemove([id]);
        return;
      }
      if (n) {
        cart[id] = n;
      } else {
        delete cart[id];
      }
      success = false;
      updateBasket();
    }
    if (action === 'remove') {
      confirmRemove(
        id === 'selected'
          ? [...document.querySelectorAll('[name=remove]:checked')].map(
              (input) => input.value,
            )
          : [id],
      );
    }
    if (action === 'confirm') {
      id.split(',').forEach((k) => delete cart[k]);
      dialog.close();
      updateBasket();
    }
    if (action === 'prev' || action === 'next') {
      const n = goods.filter((g) => g.labels.includes(id)).length;
      offset[id] = (offset[id] + (action === 'next' ? 1 : -1) + n) % n;
      home();
    }
    if (action === 'sort' || action === 'reset' || action === 'page') {
      if (action === 'sort') {
        sort = id;
      }
      if (action === 'reset') {
        filters = {};
      }
      page = action === 'page' ? Number(id) : 1;
      catalog();
    }
  } catch (err) {
    message(esc(err.message));
  }
});
document.addEventListener(
  'invalid',
  (e) => e.target.form?.classList.add('attempt'),
  true,
);
document.addEventListener('change', (e) => {
  if (e.target.name === 'delivery') {
    const show = e.target.value === 'DELIVERY';
    document.querySelector('#address').hidden = !show;
    e.target.form.elements.address.required = show;
  }
});
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);
  const v = Object.fromEntries(data);
  const submit = form.querySelector('button:not([type=button])');
  submit.disabled = true;
  try {
    for (const input of form.querySelectorAll('input[required]')) {
      if (!input.value.trim()) {
        input.value = '';
        input.reportValidity();
        return;
      }
    }
    if (form.id === 'filters') {
      filters = {...v, type: data.getAll('type'), color: data.getAll('color')};
      page = 1;
      catalog();
    }
    if (form.id === 'login') {
      user = (await api('login', v)).username;
      readCart();
      location.hash = 'home';
    }
    if (form.id === 'checkout') {
      await api('orders', {
        ...v,
        address: v.delivery === 'DELIVERY' ? v.address : '',
        packaging: data.has('packaging'),
        items: selected().map((g) => ({goodId: g.id, quantity: cart[g.id]})),
      });
      cart = {};
      success = true;
      updateBasket();
    }
  } catch (err) {
    message(esc(err.message));
  } finally {
    submit.disabled = false;
  }
});
dialog.addEventListener('close', () => (modalId = 0));
window.addEventListener('hashchange', () => {
  dialog.close();
  render().catch((e) => message(esc(e.message)));
  window.scrollTo(0, 0);
});
document.querySelector('#social').innerHTML = [
  ['vk', 'https://vk.com'],
  ['telegram', 'https://telegram.org'],
  ['whatsapp', 'https://www.whatsapp.com'],
]
  .map(
    ([n, url]) =>
      `<a href="${url}"><img alt="${n}" src="public/assets/social/${n}.png"></a>`,
  )
  .join('');
try {
  goods = await api('goods');
  try {
    user = (await api('me')).username;
    readCart();
  } catch (e) {
    if (e.status !== 401) {
      throw e;
    }
  }
  await render();
} catch {
  main.textContent =
    'Не удалось загрузить магазин. Проверьте запуск сервера на порту 8080 и обновите страницу.';
}
