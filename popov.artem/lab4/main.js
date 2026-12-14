import {ClothingItem} from './model.js';

const form = document.querySelector('[data-testid="entity-form"]');
const list = document.querySelector('[data-testid="entity-list"]');

let items = JSON.parse(localStorage.getItem('clothingItems') ?? '[]').map(
  (item) => new ClothingItem(item.id, item.name, item.size, item.colors),
);

function saveItems() {
  localStorage.setItem('clothingItems', JSON.stringify(items));
}

function delay() {
  return new Promise((resolve) => {
    setTimeout(resolve, 300);
  });
}

async function updateItems(action) {
  await delay();
  action();
  saveItems();
  render();
}

function render() {
  list.replaceChildren();

  for (const item of items) {
    const card = document.createElement('article');
    card.className = 'card';
    card.dataset.testid = 'entity-card';

    card.innerHTML = `
      <h3></h3>
      <p class="size"></p>
      <p class="colors"></p>
      <p class="count"></p>

      <form class="color-form">
        <label>
          Цвет:
          <input type="text" name="color" required />
        </label>
        <button type="submit" value="add">Добавить цвет</button>
        <button type="submit" value="remove">Удалить цвет</button>
      </form>

      <button type="button" data-testid="delete-entity">
        Удалить товар
      </button>
    `;

    card.querySelector('h3').textContent = item.name;
    card.querySelector('.size').textContent = `Размер: ${item.size}`;
    card.querySelector('.colors').textContent =
      `Цвета: ${item.colors.join(', ') || 'Нет цветов'}`;
    card.querySelector('.count').textContent =
      `Количество цветов: ${item.colorsCount}`;

    const colorForm = card.querySelector('.color-form');

    colorForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const color = colorForm.querySelector('input').value.trim();

      if (!color) {
        return;
      }

      await updateItems(() => {
        if (event.submitter?.value === 'remove') {
          item.removeColor(color);
        } else {
          item.addColor(color);
        }
      });
    });

    card
      .querySelector('[data-testid="delete-entity"]')
      .addEventListener('click', async () => {
        await updateItems(() => {
          items = items.filter((product) => product.id !== item.id);
        });
      });

    list.append(card);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const data = new FormData(form);
  const id = Number(data.get('id'));
  const name = String(data.get('name')).trim();
  const size = String(data.get('size'));

  if (!name) {
    return;
  }

  await updateItems(() => {
    if (items.some((item) => item.id === id)) {
      alert('Товар с таким ID уже существует');
      return;
    }

    items.push(new ClothingItem(id, name, size));
    form.reset();
  });
});

render();
