const server = 'http://localhost:8080';

export async function get(path) {
  const response = await fetch(`${server}${path}`, {credentials: 'include'});
  return response.json();
}

export function post(path, data) {
  return fetch(`${server}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(data),
  });
}

export function getCart() {
  return JSON.parse(localStorage.getItem('cart')) ?? {};
}

export function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  showCartCount();
}

export function changeCount(id, step) {
  const cart = getCart();
  cart[id] = (cart[id] ?? 0) + step;
  if (cart[id] === 0) {
    delete cart[id];
  }
  saveCart(cart);
}

export function showCartCount() {
  let count = 0;
  for (const itemCount of Object.values(getCart())) {
    count += itemCount;
  }
  const badge = document.querySelector('#cart-count');
  badge.textContent = count;
  badge.hidden = count === 0;
}

export function copyTemplate(selector) {
  const template = document.querySelector(selector);
  return template.content.firstElementChild.cloneNode(true);
}

export function fillProduct(element, item) {
  element.querySelector('.photo').src = `images/image_${item.id}.png`;
  element.querySelector('.name').textContent = item.name;
  element.querySelector('.price').textContent = `${item.price} ₽`;
  element.querySelector('.rating').textContent =
    item.rating.toLocaleString('ru');
  element.querySelector('.new').hidden = !item.isNew;
  element.querySelector('.hit').hidden = !item.isHit;
}

export function isFormValid(form) {
  let isValid = true;
  for (const field of form.querySelectorAll('[required]')) {
    const isEmpty = field.value.trim() === '';
    field.classList.toggle('error', isEmpty);
    if (isEmpty) {
      isValid = false;
    }
  }
  return isValid;
}

async function logout() {
  await post('/logout');
  location.href = 'index.html';
}

function reloadOldPage(event) {
  if (event.persisted) {
    location.reload();
  }
}

const main = document.querySelector('main');
const logoutButton = document.querySelector('#logout');

logoutButton.addEventListener('click', logout);
window.addEventListener('pageshow', reloadOldPage);
showCartCount();

const {isAuthorized} = await get('/session');

if (isAuthorized) {
  logoutButton.hidden = false;
  document.querySelector('#cart-link').hidden = false;
  main.hidden = false;
} else {
  document.querySelector('#login-link').hidden = false;
  if (main.hidden) {
    location.href = 'login.html';
  }
}
