import {
  Car,
  findCarsByOwner,
  findModelsByMake,
  getUniqueOwners,
  groupCarsByMake,
  groupCarsByOwnerCount,
} from './model.js';

const storageKey = 'web-lab4-cars';
const seedCars = [
  new Car('Volvo', 'XC40', ['Анна', 'Nora']),
  new Car('Volvo', 'V60', ['Илья', 'Анна']),
  new Car('Lada', 'Niva', []),
];
const status = document.querySelector('#status');
const carList = document.querySelector('#car-list');
const carCount = document.querySelector('#car-count');
const emptyState = document.querySelector('#empty-state');
const ownerLookup = document.querySelector('#owner-lookup');
const makeLookup = document.querySelector('#make-lookup');
const lookupResult = document.querySelector('#lookup-result');
const cars = loadCars();

function loadCars() {
  try {
    const savedCars = window.localStorage.getItem(storageKey);
    if (savedCars === null) {
      return seedCars;
    }

    const records = JSON.parse(savedCars);
    if (!Array.isArray(records)) {
      return seedCars;
    }

    return records
      .filter(
        (record) =>
          typeof record.make === 'string' &&
          typeof record.model === 'string' &&
          Array.isArray(record.owners),
      )
      .map(
        (record) =>
          new Car(
            record.make,
            record.model,
            record.owners.filter((owner) => typeof owner === 'string'),
          ),
      );
  } catch {
    return seedCars;
  }
}

function saveCars() {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(cars));
    status.textContent = 'Список сохранен в этом браузере';
  } catch {
    status.textContent = 'Не удалось сохранить список в браузере';
  }
}

function scheduleChange(change, message) {
  status.textContent = 'Сохраняю изменения…';
  return new Promise((resolve) => {
    window.setTimeout(() => {
      change();
      saveCars();
      render();
      status.textContent = message;
      resolve();
    }, 180);
  });
}

function makeButton(label, className, action, testId) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  if (testId) {
    button.dataset.testid = testId;
  }
  button.addEventListener('click', action);
  return button;
}

function renderCar(car) {
  const card = document.createElement('article');
  card.className = 'car-card';
  card.dataset.testid = 'entity-card';

  const heading = document.createElement('div');
  heading.className = 'car-heading';
  const name = document.createElement('h3');
  name.textContent = `${car.make} ${car.model}`;
  let deletionScheduled = false;
  heading.append(
    name,
    makeButton(
      'Удалить автомобиль',
      'text-button delete-button',
      (event) => {
        if (deletionScheduled) {
          return;
        }

        deletionScheduled = true;
        event.currentTarget.disabled = true;
        scheduleChange(() => {
          const carIndex = cars.indexOf(car);
          if (carIndex !== -1) {
            cars.splice(carIndex, 1);
          }
        }, 'Автомобиль удален.');
      },
      'delete-entity',
    ),
  );

  const ownerHeading = document.createElement('p');
  ownerHeading.className = 'owner-heading';
  ownerHeading.textContent = `Владельцы · ${car.ownerCount}`;
  const ownerList = document.createElement('ul');
  ownerList.className = 'owner-list';

  if (car.ownerCount === 0) {
    const emptyOwner = document.createElement('li');
    emptyOwner.className = 'no-owner';
    emptyOwner.textContent = 'Владелец не указан';
    ownerList.append(emptyOwner);
  }

  car.owners.forEach((owner) => {
    const ownerItem = document.createElement('li');
    const ownerName = document.createElement('span');
    ownerName.textContent = owner;
    ownerItem.append(
      ownerName,
      makeButton('Удалить', 'text-button', () => {
        scheduleChange(() => car.removeOwner(owner), 'Владелец удален.');
      }),
    );
    ownerList.append(ownerItem);
  });

  const ownerForm = document.createElement('form');
  ownerForm.className = 'owner-form';
  const ownerInput = document.createElement('input');
  ownerInput.name = 'owner';
  ownerInput.placeholder = 'Имя владельца';
  ownerInput.setAttribute(
    'aria-label',
    `Имя владельца автомобиля ${car.make} ${car.model}`,
  );
  ownerInput.maxLength = 60;
  ownerInput.required = true;
  const addOwnerButton = document.createElement('button');
  addOwnerButton.type = 'submit';
  addOwnerButton.textContent = 'Добавить владельца';
  ownerForm.append(ownerInput, addOwnerButton);
  ownerForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const owner = ownerInput.value.trim();
    if (owner) {
      scheduleChange(() => car.addOwner(owner), 'Владелец добавлен.');
    }
  });

  card.append(heading, ownerHeading, ownerList, ownerForm);
  return card;
}

function updateSelect(select, values, placeholder, selectedValue) {
  const options = [
    new Option(placeholder, ''),
    ...values.map((value) => new Option(value, value)),
  ];
  select.replaceChildren(...options);
  select.value = values.includes(selectedValue) ? selectedValue : '';
}

function renderLookup() {
  const lines = [];
  const selectedOwner = ownerLookup.value;
  const selectedMake = makeLookup.value;
  const groupsByMake = groupCarsByMake(cars);
  const groupsByOwnerCount = groupCarsByOwnerCount(cars);

  if (selectedOwner) {
    const matches = findCarsByOwner(cars, selectedOwner);
    lines.push(
      matches.length
        ? `Автомобили ${selectedOwner}: ${matches.map((car) => `${car.make} ${car.model}`).join(', ')}`
        : 'Автомобили не найдены.',
    );
  }
  if (selectedMake) {
    const models = findModelsByMake(cars, selectedMake);
    lines.push(
      models.length
        ? `Модели ${selectedMake}: ${models.join(', ')}`
        : 'Модели не найдены.',
    );
  }

  const ownership = [...groupsByOwnerCount.entries()]
    .sort(([first], [second]) => first - second)
    .map(([count, matchingCars]) => `${count}: ${matchingCars.length}`)
    .join(' · ');
  lines.push(
    `${groupsByMake.size} марок · владельцы → автомобили: ${ownership || 'нет'}`,
  );
  lookupResult.textContent = lines.join('\n');
}

function formatCarCount(count) {
  const lastTwoDigits = count % 100;
  const lastDigit = count % 10;
  const noun =
    lastTwoDigits >= 11 && lastTwoDigits <= 14
      ? 'АВТОМОБИЛЕЙ'
      : lastDigit === 1
        ? 'АВТОМОБИЛЬ'
        : lastDigit >= 2 && lastDigit <= 4
          ? 'АВТОМОБИЛЯ'
          : 'АВТОМОБИЛЕЙ';
  return `${count} ${noun}`;
}

function render() {
  carList.replaceChildren(...cars.map(renderCar));
  carCount.textContent = formatCarCount(cars.length);
  emptyState.hidden = cars.length > 0;
  updateSelect(
    ownerLookup,
    getUniqueOwners(cars),
    'Все владельцы',
    ownerLookup.value,
  );
  updateSelect(
    makeLookup,
    [...groupCarsByMake(cars).keys()].sort((first, second) =>
      first.localeCompare(second, 'ru'),
    ),
    'Все марки',
    makeLookup.value,
  );
  renderLookup();
}

document.querySelector('#car-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const make = form.elements.make.value.trim();
  const model = form.elements.model.value.trim();
  if (!make || !model) {
    return;
  }

  scheduleChange(() => cars.push(new Car(make, model)), 'Автомобиль добавлен.');
  form.reset();
});

ownerLookup.addEventListener('change', renderLookup);
makeLookup.addEventListener('change', renderLookup);
render();
saveCars();
