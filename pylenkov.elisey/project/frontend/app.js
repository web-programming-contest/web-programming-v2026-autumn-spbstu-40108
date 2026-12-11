const $ = selector => document.querySelector(selector);
const main = $('#main');
const dialog = $('#dialog');
const dialogBody = $('#dialog-body');
const params = new URLSearchParams(location.search);
const path = location.pathname;
const cartKey = 'gadget-hub-cart';
const number = new Intl.NumberFormat('ru-RU');
const date = new Intl.DateTimeFormat('ru-RU');

let signedIn = false;
let goods = [];
let cart = {};
const selected = new Set();

const rubles = price => number.format(price) + ' ₽';
const product = id => goods.find(item => item.id === Number(id));
const cartItems = () => Object.entries(cart).map(([id, quantity]) => ({ id: Number(id), quantity }));
const cartCount = () => Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
const newness = item => (item.new ? goods.length : 0) + item.releaseOrder;
const escape = text => String(text).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

async function api(path, data) {
  const options = { credentials: 'include' };
  if (data) {
    options.method = 'POST';
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(data);
  }
  const response = await fetch('http://localhost:8080' + path, options)
    .catch(() => { throw new Error('Сервер недоступен. Попробуйте еще раз.'); });
  const result = await response.json();
  if (response.status === 401 && path !== '/login') location.replace('/login');
  if (!response.ok) throw new Error(result.message);
  return result;
}

function showTemplate(name, target = main) {
  target.replaceChildren($('#template-' + name).content.cloneNode(true));
}

function showDialog(title, content, wide = false) {
  dialog.classList.toggle('wide', wide);
  dialogBody.innerHTML = content;
  dialogBody.querySelector('h2').id = 'dialog-title';
  dialogBody.querySelector('h2').textContent = title;
  dialog.showModal();
}

function message(title, text) {
  showDialog(title, `
    <h2></h2><p>${escape(text)}</p>
    <form method="dialog" class="actions"><button class="primary">Ок</button></form>
  `);
}

function validateField(input) {
  const empty = input.required && !input.value.trim();
  const error = input.disabled ? '' : empty ? 'Заполните обязательное поле' :
    input.validity.typeMismatch ? 'Проверьте адрес почты' : '';
  const hint = input.nextElementSibling;
  hint.id = input.name + '-error';
  hint.textContent = error;
  input.setAttribute('aria-invalid', Boolean(error));
  input.setAttribute('aria-describedby', hint.id);
  return !error;
}

// У входа и заказа одинаковый порядок действий: проверка, запрос, результат.
function submitForm(form, request, onError) {
  const button = form.querySelector('button');
  form.onsubmit = async event => {
    event.preventDefault();
    if (button.disabled) return;
    const invalid = [...form.querySelectorAll('.field input')].filter(input => !validateField(input));
    if (invalid.length) return invalid[0].focus();

    button.disabled = true;
    try {
      await request(Object.fromEntries(new FormData(form)));
    } catch (error) {
      message(onError, error.message);
    } finally {
      button.disabled = false;
    }
  };
}

main.oninput = ({ target }) => {
  if (target.matches('input[aria-invalid=true]')) validateField(target);
};

function renderLogin() {
  submitForm($('#login-form'), async data => {
    await api('/login', data);
    location.replace('/');
  }, 'Не удалось войти');
}

const logout = $('[data-logout]');
logout.onclick = async () => {
  logout.disabled = true;
  try {
    await api('/logout', {});
    location.replace('/');
  } catch (error) {
    message('Не удалось выйти', error.message);
    logout.disabled = false;
  }
};

const photo = item => `<img src="/assets/${item.image}" alt="">`;
const price = item => `<strong class="price">${rubles(item.price)}</strong>`;
const rating = item => `<span class="rating" aria-label="Рейтинг ${item.rating} из 5"><span aria-hidden="true">★</span> ${number.format(item.rating)}</span>`;

function productPhoto(item) {
  const fresh = item.new ? '<span class="new">Новинка</span>' : '';
  const hit = item.hit ? '<span class="hit">Хит</span>' : '';
  return `<div class="product-photo">${photo(item)}<span class="tags">${fresh}${hit}</span></div>`;
}

function quantityButtons(id) {
  const count = cart[id] ?? 0;
  return `<span class="stepper">
    <button data-qty="${id}" data-step="-1" aria-label="Уменьшить количество">−</button>
    <output aria-label="Количество">${count}</output>
    <button data-qty="${id}" data-step="1" aria-label="Увеличить количество" ${count >= 999 ? 'disabled' : ''}>+</button>
  </span>`;
}

function controls(id) {
  const icon = '<img class="icon" src="/assets/icons/card.svg" alt="">';
  return cart[id]
    ? `<a class="primary pink" href="/cart" aria-label="В корзине ${cart[id]} шт., перейти в корзину">${icon}${cart[id]} шт.</a>${quantityButtons(id)}`
    : `<button class="primary" data-qty="${id}" data-step="1">${icon}В корзину</button>`;
}

const productControls = item => `<div class="controls" data-controls="${item.id}">${controls(item.id)}</div>`;

function card(item, editable = false) {
  const name = escape(item.name);
  let title = `<span class="product-name">${name}</span>`;
  if (editable) title = `<button class="product-name">${name}</button>`;
  else if (signedIn) title = `<a class="product-name" href="/catalog?product=${item.id}">${name}</a>`;
  return `<article class="card ${editable || signedIn ? 'clickable' : ''}" ${editable ? `data-card="${item.id}"` : ''}>
    ${productPhoto(item)}${price(item)}${title}${rating(item)}
    ${editable ? productControls(item) : ''}
  </article>`;
}

function showProduct(item) {
  if (!item) return;
  const specs = Object.entries(item.specs).map(([key, value]) =>
    `<div><dt>${escape(key)}</dt><dd>${escape(value)}</dd></div>`).join('');
  showDialog(item.name, `<div class="details">
    ${productPhoto(item)}
    <div>
      <h2></h2>
      ${rating(item)}<p>${escape(item.description)}</p>
      <h3>Характеристики</h3><dl>${specs}</dl>
      <div class="details-buy">${price(item)}${productControls(item)}</div>
    </div>
  </div>`, true);
}

function setupCarousel(section, items, first = 0) {
  const list = section.querySelector('.carousel-items');
  function slide(step) {
    first = (first + step + items.length) % items.length;
    list.innerHTML = [0, 1, 2].map(offset => card(items[(first + offset) % items.length])).join('');
  }
  for (const button of section.querySelectorAll('button')) {
    button.onclick = () => slide(Number(button.dataset.step));
  }
  slide(0);
}

function renderHome() {
  const hits = goods.filter(item => item.hit).sort((a, b) => b.popularity - a.popularity);
  const latest = goods.filter(item => item.new).sort((a, b) => newness(b) - newness(a));
  setupCarousel($('#hits'), hits);
  setupCarousel($('#latest'), latest, latest.findIndex(item => item.id === 34));
}

function pagination(current, last) {
  if (last < 2) return '';
  const button = (page, label = page, aria = '') => `<button data-page="${page}"
    ${aria ? `aria-label="${aria}"` : ''} ${page === current ? 'aria-current="page"' : ''}
    ${page < 1 || page > last ? 'disabled' : ''}>${label}</button>`;
  const shown = [1, 2, 3].filter(page => page <= last);
  if (current > 3 && current < last) shown.push(current);
  if (last > 3) shown.push(last);
  const numbers = shown.map((page, index) => {
    const gap = page - shown[index - 1] > 1 || (page === last && last === 4 && current !== 4);
    return (gap ? '<span>…</span>' : '') + button(page);
  });
  return [button(current - 1, '‹', 'Предыдущая страница'), ...numbers,
    button(current + 1, '›', 'Следующая страница')].join('');
}

function renderCatalog() {
  const form = $('#filters');
  const pages = $('#pages');
  let current = 1;
  let filters = new FormData();

  for (const key of ['type', 'color']) {
    const values = [...new Set(goods.map(item => item[key]))].sort((a, b) => a.localeCompare(b, 'ru'));
    $('#filter-' + key).insertAdjacentHTML('beforeend', values.map(value => `
      <label class="choice"><input type="checkbox" name="${key}" value="${escape(value)}">${escape(value)}</label>
    `).join(''));
  }
  form.elements.max.placeholder = Math.max(...goods.map(item => item.price));

  // Фильтруем весь каталог, сортируем результат и берем нужную страницу.
  function updateCatalog() {
    const min = Number(filters.get('min') || 0);
    const max = Number(filters.get('max') || Infinity);
    const types = filters.getAll('type');
    const colors = filters.getAll('color');
    const items = goods.filter(item => item.price >= min && item.price <= max &&
      (!types.length || types.includes(item.type)) && (!colors.length || colors.includes(item.color)));
    const sort = $('#sort').value;
    const value = item => sort === 'new' ? newness(item) : item[sort];
    const direction = Number($('#direction').value);
    items.sort((a, b) => direction * (value(a) - value(b)));

    const start = (current - 1) * 9;
    $('#grid').innerHTML = items.slice(start, start + 9).map(item => card(item, true)).join('') ||
      '<p class="empty-result">Товары по вашему запросу не найдены.</p>';
    pages.innerHTML = pagination(current, Math.ceil(items.length / 9));
  }

  function firstPage() {
    current = 1;
    updateCatalog();
  }
  form.onsubmit = event => {
    event.preventDefault();
    filters = new FormData(form);
    firstPage();
  };
  form.onreset = () => {
    filters = new FormData();
    firstPage();
  };
  $('#sort').onchange = $('#direction').onchange = firstPage;
  pages.onclick = event => {
    const button = event.target.closest('[data-page]');
    if (!button) return;
    current = Number(button.dataset.page);
    updateCatalog();
    main.scrollIntoView();
  };
  updateCatalog();
  showProduct(product(params.get('product')));
}

async function renderHistory(panel) {
  panel.textContent = 'Загрузка истории…';
  try {
    const orders = await api('/orders');
    panel.innerHTML = orders.length ? `<div class="panel orders"><table>
      <thead><tr><th>Заказ</th><th>Количество товаров</th><th>Стоимость</th></tr></thead>
      <tbody>${orders.map(order => `<tr>
        <td>№ ${order.id} от ${date.format(new Date(order.date))}</td>
        <td>${order.count} шт.</td><td>${rubles(order.total)}</td>
      </tr>`).join('')}</tbody>
    </table></div>` : '<p>Вы еще не оформили ни одного заказа.</p>';
  } catch (error) {
    panel.textContent = error.message;
  }
}

function renderCart() {
  const history = params.get('tab') === 'history';
  $('.tabs a' + (history ? ':last-child' : ':first-child')).setAttribute('aria-current', 'page');
  const panel = $('#cart-panel');
  if (history) return renderHistory(panel);
  if (!cartCount()) return showTemplate('empty-cart', panel);
  showTemplate('checkout-fields', panel);
  renderBasket();

  const form = $('#checkout');
  form.onchange = () => {
    const address = form.elements.address;
    address.disabled = form.elements.delivery.value !== 'delivery';
    address.closest('label').hidden = address.disabled;
  };
  submitForm(form, async data => {
    const basket = $('#basket-list');
    basket.inert = true;
    try {
      const order = await api('/orders', { ...data, wrap: Boolean(data.wrap), items: cartItems() });
      cart = {};
      changeCart();
      message('Спасибо, ваш заказ успешно оформлен', `Номер заказа — ${order.id}.`);
    } finally {
      basket.inert = false;
    }
  }, 'Не удалось оформить заказ');
}

function renderBasket() {
  if (!cartCount()) return showTemplate('empty-cart', $('#cart-panel'));
  const items = cartItems();
  $('#cart-rows').innerHTML = items.map(({ id, quantity }) => {
    const { name, price } = product(id);
    return `<div class="cart-row">
      <input type="checkbox" data-select="${id}" aria-label="Выбрать ${escape(name)}" ${selected.has(id) ? 'checked' : ''}>
      <div class="product-photo">${photo(product(id))}</div>
      <span>${escape(name)}</span>${quantityButtons(id)}
      <strong>${rubles(price * quantity)}</strong>
      <button class="quiet" data-remove="${id}" aria-label="Удалить ${escape(name)}">× Удалить</button>
    </div>`;
  }).join('');
  const total = items.reduce((sum, { id, quantity }) => sum + product(id).price * quantity, 0);
  $('#cart-total').textContent = `Итого · ${cartCount()} шт. на ${rubles(total)}`;
  updateSelection();
}

function updateSelection() {
  const all = $('#select-all');
  all.checked = selected.size === cartItems().length;
  all.indeterminate = Boolean(selected.size && !all.checked);
  $('[data-remove-selected]').disabled = !selected.size;
}

main.onchange = ({ target }) => {
  if (target.id === 'select-all') {
    for (const box of main.querySelectorAll('[data-select]')) {
      box.checked = target.checked;
      const id = Number(box.dataset.select);
      if (box.checked) selected.add(id);
      else selected.delete(id);
    }
  } else if (target.matches('[data-select]')) {
    const id = Number(target.dataset.select);
    if (target.checked) selected.add(id);
    else selected.delete(id);
  } else return;
  updateSelection();
};

function updateCounter() {
  $('#cart-count').textContent = cartCount();
  $('#cart-count').hidden = !cartCount();
}

// Количество сохраняется сразу, а поля заказа остаются в DOM.
function changeCart() {
  if (cartCount()) localStorage.setItem(cartKey, JSON.stringify(cart));
  else localStorage.removeItem(cartKey);
  updateCounter();
  const focused = document.activeElement.dataset;
  if (path === '/cart') renderBasket();
  for (const element of document.querySelectorAll('[data-controls]')) {
    element.innerHTML = controls(Number(element.dataset.controls));
  }
  if (focused.qty) {
    const scope = dialog.open ? dialog : main;
    const selector = `[data-qty="${focused.qty}"]`;
    (scope.querySelector(selector + `[data-step="${focused.step}"]`) || scope.querySelector(selector))?.focus();
  }
}

function confirmRemove(ids) {
  const text = ids.length === 1 ? product(ids[0]).name : `Выбрано позиций: ${ids.length}`;
  showDialog('Вы уверены, что хотите удалить?', `
    <h2></h2><p>${escape(text)}</p>
    <form method="dialog" class="actions">
      <button class="quiet">Отмена</button>
      <button class="primary" data-confirm>Да, удалить</button>
    </form>
  `);
  $('[data-confirm]').onclick = () => {
    for (const id of ids) {
      delete cart[id];
      selected.delete(id);
    }
    changeCart();
  };
}

function productClick({ target }) {
  const button = target.closest('button');
  if (button?.dataset.qty) {
    const id = Number(button.dataset.qty);
    const next = (cart[id] ?? 0) + Number(button.dataset.step);
    if (!next && path === '/cart') return confirmRemove([id]);
    if (next) cart[id] = next;
    else delete cart[id];
    changeCart();
  } else if (button?.dataset.remove) confirmRemove([Number(button.dataset.remove)]);
  else if (button?.hasAttribute('data-remove-selected')) confirmRemove([...selected]);
  else if (!target.closest('a, [data-controls]')) showProduct(product(target.closest('[data-card]')?.dataset.card));
}

main.onclick = dialog.onclick = productClick;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey)) ?? {};
    return Object.fromEntries(Object.entries(saved).filter(([id, count]) =>
      product(id) && Number.isInteger(count) && count > 0 && count <= 999));
  } catch {
    return {};
  }
}

async function start() {
  ({ signedIn } = await api('/session'));
  if (!signedIn && (path === '/catalog' || path === '/cart')) return location.replace('/login');
  if (signedIn && path === '/login') return location.replace('/');
  if (path !== '/login') goods = await api('/goods');
  if (signedIn) cart = loadCart();

  $('#cart-link').hidden = logout.hidden = !signedIn;
  $('#login-link').hidden = signedIn;
  $(`header nav a[href="${path}"]`)?.setAttribute('aria-current', 'page');
  updateCounter();

  const page = path === '/' ? 'home' : path.slice(1);
  main.className = page + '-page';
  showTemplate(page + '-page');
  ({ home: renderHome, login: renderLogin, catalog: renderCatalog, cart: renderCart })[page]();
}

window.onpageshow = event => { if (event.persisted) location.reload(); };

start().catch(error => {
  main.innerHTML = `<div class="wrap page-error">
    <h1>Не удалось загрузить страницу</h1><p>${escape(error.message)}</p>
    <a class="primary" href="${path}">Повторить</a>
  </div>`;
});
