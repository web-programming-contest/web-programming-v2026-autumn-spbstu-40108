import {copyTemplate, fillProduct, get} from './common.js';

function startCarousel(selector, items) {
  const carousel = document.querySelector(selector);
  const list = carousel.querySelector('.carousel-list');

  function render() {
    list.textContent = '';
    for (const item of items.slice(0, 3)) {
      const card = copyTemplate('#card');
      fillProduct(card, item);
      list.append(card);
    }
  }

  function showNext() {
    items.push(items.shift());
    render();
  }

  function showPrev() {
    items.unshift(items.pop());
    render();
  }

  carousel.querySelector('.next').addEventListener('click', showNext);
  carousel.querySelector('.prev').addEventListener('click', showPrev);
  render();
}

const goods = await get('/goods');

startCarousel(
  '#hits',
  goods.filter((item) => item.isHit),
);
startCarousel(
  '#new-goods',
  goods.filter((item) => item.isNew),
);
