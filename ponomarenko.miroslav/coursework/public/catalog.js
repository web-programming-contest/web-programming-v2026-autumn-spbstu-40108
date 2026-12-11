import {
  changeCount,
  copyTemplate,
  fillProduct,
  get,
  getCart,
} from './common.js';

const pageSize = 9;

const sorts = {
  new: (a, b) => new Date(b.date) - new Date(a.date),
  old: (a, b) => new Date(a.date) - new Date(b.date),
  popular: (a, b) => b.sales - a.sales,
  unpopular: (a, b) => a.sales - b.sales,
  cheap: (a, b) => a.price - b.price,
  expensive: (a, b) => b.price - a.price,
};

const cards = document.querySelector('#cards');
const pages = document.querySelector('#pages');
const filters = document.querySelector('#filters');
const popup = document.querySelector('#popup');

const goods = await get('/goods');
let filtered = goods;
let sort = 'new';
let page = 1;

function render() {
  const sorted = [...filtered].sort(sorts[sort]);
  const start = (page - 1) * pageSize;

  cards.textContent = '';
  for (const item of sorted.slice(start, start + pageSize)) {
    cards.append(createCard(item));
  }

  document.querySelector('#not-found').hidden = filtered.length > 0;
  renderPages();
}

function createCard(item) {
  const card = copyTemplate('#card');
  fillProduct(card, item);
  card.append(createBuy(item, ''));
  card
    .querySelector('.card-info')
    .addEventListener('click', () => openPopup(item));
  return card;
}

function createBuy(item, text) {
  const buy = copyTemplate('#buy');
  const add = buy.querySelector('.add');
  const count = getCart()[item.id];

  if (count) {
    add.textContent = `${text}${count} шт.`;
    add.classList.add('pink');
    buy.querySelector('.counter').hidden = false;
    buy.querySelector('.count').textContent = count;
  }

  add.addEventListener('click', () => changeCart(item, 1));
  buy.querySelector('.plus').addEventListener('click', () => {
    changeCart(item, 1);
  });
  buy.querySelector('.minus').addEventListener('click', () => {
    changeCart(item, -1);
  });
  return buy;
}

function changeCart(item, step) {
  changeCount(item.id, step);
  render();
  showPopupBuy(item);
}

function showPopupBuy(item) {
  const buy = createBuy(item, 'В корзине ');
  document.querySelector('#popup-buy').replaceChildren(buy);
}

function openPopup(item) {
  fillProduct(popup, item);
  document.querySelector('#description').textContent = item.description;
  showPopupBuy(item);

  const specs = document.querySelector('#specs');
  specs.textContent = '';
  for (const [name, value] of Object.entries(item.specs)) {
    const spec = copyTemplate('#spec');
    spec.querySelector('.spec-name').textContent = name;
    spec.querySelector('.spec-value').textContent = value;
    specs.append(spec);
  }

  popup.showModal();
}

function renderPages() {
  const last = Math.ceil(filtered.length / pageSize);
  pages.textContent = '';

  if (page > 1) {
    addPageButton('‹', page - 1);
  }
  for (let number = 1; number <= last && number <= 3; number++) {
    addPageButton(number, number);
  }
  if (last > 3) {
    pages.append('...');
    addPageButton(last, last);
  }
  if (page < last) {
    addPageButton('›', page + 1);
  }
}

function addPageButton(text, number) {
  const button = document.createElement('button');
  button.className = 'page';
  button.textContent = text;
  if (text === page) {
    button.classList.add('active');
  }
  button.addEventListener('click', () => {
    page = number;
    render();
    window.scrollTo(0, 0);
  });
  pages.append(button);
}

function addCheckboxes(name) {
  const values = new Set(goods.map((item) => item[name]));
  for (const value of values) {
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    label.className = 'check';
    checkbox.type = 'checkbox';
    checkbox.name = name;
    checkbox.value = value;
    label.append(checkbox, value);
    document.querySelector(`#${name}`).append(label);
  }
}

function applyFilters(event) {
  event.preventDefault();
  const data = new FormData(filters);
  const from = Number(data.get('from'));
  const to = Number(data.get('to')) || Infinity;
  const types = data.getAll('type');
  const colors = data.getAll('color');

  filtered = goods.filter((item) => item.price >= from && item.price <= to);
  if (types.length > 0) {
    filtered = filtered.filter((item) => types.includes(item.type));
  }
  if (colors.length > 0) {
    filtered = filtered.filter((item) => colors.includes(item.color));
  }

  page = 1;
  render();
}

function resetFilters() {
  filtered = goods;
  page = 1;
  render();
}

function changeSort(event) {
  document.querySelector('.chip.active').classList.remove('active');
  event.target.classList.add('active');
  sort = event.target.dataset.sort;
  page = 1;
  render();
}

for (const chip of document.querySelectorAll('.chip')) {
  chip.addEventListener('click', changeSort);
}
filters.addEventListener('submit', applyFilters);
filters.addEventListener('reset', resetFilters);

const prices = goods.map((item) => item.price);
filters.elements.from.placeholder = Math.min(...prices);
filters.elements.to.placeholder = Math.max(...prices);

addCheckboxes('type');
addCheckboxes('color');
render();
