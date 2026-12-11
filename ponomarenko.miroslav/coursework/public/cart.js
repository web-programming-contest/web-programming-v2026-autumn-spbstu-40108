import {
  changeCount,
  copyTemplate,
  get,
  getCart,
  isFormValid,
  post,
  saveCart,
  showCartCount,
} from './common.js';

const list = document.querySelector('#cart-list');
const selectAll = document.querySelector('#select-all');
const orderForm = document.querySelector('#order-form');
const deleteDialog = document.querySelector('#delete-dialog');
const cartTab = document.querySelector('#cart-tab');
const historyTab = document.querySelector('#history-tab');
const cartSection = document.querySelector('#cart-section');
const historySection = document.querySelector('#history');

const words = {one: 'товар', few: 'товара', many: 'товаров'};
const goods = await get('/goods');
let idsToDelete = [];

function render() {
  const cart = getCart();
  const items = goods.filter((item) => cart[item.id]);

  list.textContent = '';
  for (const item of items) {
    list.append(createRow(item));
  }

  selectAll.checked = false;
  document.querySelector('#empty-cart').hidden = items.length > 0;
  document.querySelector('#full-cart').hidden = items.length === 0;
  showTotal();
}

function createRow(item) {
  const row = copyTemplate('#row');
  row.querySelector('.select').value = item.id;
  row.querySelector('.photo').src = `images/image_${item.id}.png`;
  row.querySelector('.name').textContent = item.name;
  row.querySelector('.plus').addEventListener('click', () => {
    changeRow(row, item, 1);
  });
  row.querySelector('.minus').addEventListener('click', () => {
    changeRow(row, item, -1);
  });
  row.querySelector('.delete').addEventListener('click', () => {
    askDelete([item.id]);
  });
  showRow(row, item);
  return row;
}

function showRow(row, item) {
  const count = getCart()[item.id];
  row.querySelector('.count').textContent = count;
  row.querySelector('.sum').textContent = `${item.price * count} ₽`;
  row.querySelector('.minus').disabled = count === 1;
}

function changeRow(row, item, step) {
  changeCount(item.id, step);
  showRow(row, item);
  showTotal();
}

function showTotal() {
  const cart = getCart();
  let count = 0;
  let sum = 0;
  for (const item of goods) {
    const itemCount = cart[item.id] ?? 0;
    count += itemCount;
    sum += item.price * itemCount;
  }
  document.querySelector('#total').textContent =
    `${getCountText(count)} на ${sum} ₽`;
}

function getCountText(count) {
  const form = new Intl.PluralRules('ru').select(count);
  return `${count} ${words[form]}`;
}

function changeAllCheckboxes() {
  for (const checkbox of list.querySelectorAll('.select')) {
    checkbox.checked = selectAll.checked;
  }
}

function deleteSelected() {
  const checked = list.querySelectorAll('.select:checked');
  if (checked.length > 0) {
    askDelete([...checked].map((checkbox) => checkbox.value));
  }
}

function askDelete(ids) {
  idsToDelete = ids;
  deleteDialog.showModal();
}

function confirmDelete() {
  const cart = getCart();
  for (const id of idsToDelete) {
    delete cart[id];
  }
  saveCart(cart);
  render();
}

function showAddress() {
  const isDelivery = orderForm.elements.delivery.value === 'Доставка';
  document.querySelector('#address-field').hidden = !isDelivery;
  document.querySelector('#address').required = isDelivery;
  document.querySelector('#address').disabled = !isDelivery;
}

async function sendOrder(event) {
  event.preventDefault();
  if (!isFormValid(orderForm)) {
    return;
  }

  const form = Object.fromEntries(new FormData(orderForm));
  const response = await post('/orders', {cart: getCart(), form});
  if (!response.ok) {
    location.href = 'login.html';
    return;
  }

  const order = await response.json();
  localStorage.removeItem('cart');
  showCartCount();
  orderForm.reset();
  showAddress();
  render();
  document.querySelector('#order-number').textContent =
    `Номер заказа ${order.number}.`;
  document.querySelector('#success-dialog').showModal();
}

function showCart() {
  cartTab.classList.add('active');
  historyTab.classList.remove('active');
  cartSection.hidden = false;
  historySection.hidden = true;
}

async function showHistory() {
  historyTab.classList.add('active');
  cartTab.classList.remove('active');
  cartSection.hidden = true;
  historySection.hidden = false;

  const orders = await get('/orders');
  historySection.textContent = '';
  for (const order of orders.reverse()) {
    const row = copyTemplate('#order');
    row.querySelector('.order-name').textContent =
      `№ ${order.number} от ${order.date}`;
    row.querySelector('.order-count').textContent = getCountText(order.count);
    row.querySelector('.order-total').textContent = `${order.total} ₽`;
    historySection.append(row);
  }
}

selectAll.addEventListener('change', changeAllCheckboxes);
document
  .querySelector('#delete-selected')
  .addEventListener('click', deleteSelected);
document
  .querySelector('#confirm-delete')
  .addEventListener('click', confirmDelete);
orderForm.addEventListener('change', showAddress);
orderForm.addEventListener('submit', sendOrder);
cartTab.addEventListener('click', showCart);
historyTab.addEventListener('click', showHistory);

showAddress();
render();
