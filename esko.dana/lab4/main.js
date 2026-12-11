import {Course} from './model.js';

const STORAGE_KEY = 'esko.dana.lab4.courses';
const DELAY = 300;

const form = document.querySelector('[data-testid="entity-form"]');
const list = document.querySelector('[data-testid="entity-list"]');
const emptyMessage = document.querySelector('.empty-message');
const statusLine = document.querySelector('.status');

let courses = loadCourses();
let isBusy = false;

// ---------- Хранилище ----------

// localStorage хранит строки, а JSON.parse возвращает обычные объекты
// без методов и геттера, поэтому заново создаём экземпляры Course.
function loadCourses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return [];
    }
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) {
      return [];
    }
    return data.map(
      (item) => new Course(item.courseId, item.title, item.students ?? []),
    );
  } catch {
    return [];
  }
}

function saveCourses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
}

// ---------- Проверка ввода ----------

function readId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('ID должен быть положительным целым числом.');
  }
  return id;
}

function readText(value, fieldName) {
  const text = String(value ?? '').trim();
  if (text === '') {
    throw new Error(`Заполните поле «${fieldName}».`);
  }
  return text;
}

// ---------- Асинхронные операции ----------

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function showStatus(message, isError = false) {
  statusLine.textContent = message;
  statusLine.classList.toggle('status-error', isError);
}

function setBusy(value) {
  isBusy = value;
  document.querySelectorAll('button').forEach((button) => {
    button.disabled = value;
  });
}

// Любое изменение: ждём таймер, меняем данные, сохраняем, перерисовываем.
// Ошибка внутри change() не ломает состояние: данные меняются только
// после успешных проверок.
async function runOperation(change, successMessage, onSuccess) {
  if (isBusy) {
    return;
  }
  setBusy(true);
  showStatus('Выполняется операция…');
  try {
    await delay(DELAY);
    change();
    saveCourses();
    render();
    if (onSuccess) {
      onSuccess();
    }
    showStatus(successMessage);
  } catch (error) {
    showStatus(error.message, true);
  } finally {
    setBusy(false);
  }
}

// ---------- Построение DOM ----------

// Текст вставляем через textContent: HTML из ввода не исполнится.
function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function createButton(text, className = '') {
  const button = createElement('button', className, text);
  button.type = 'button';
  button.disabled = isBusy;
  return button;
}

function createField(labelText, name, type) {
  const label = createElement('label', '', labelText);
  const input = document.createElement('input');
  input.name = name;
  input.type = type;
  input.required = true;
  if (type === 'number') {
    input.min = '1';
    input.step = '1';
  }
  label.append(input);
  return label;
}

function createStudentRow(course, student) {
  const row = createElement('li', 'student-row');
  const name = createElement(
    'span',
    'student-name',
    `${student.name} · ID: ${student.id}`,
  );

  const removeButton = createButton('Удалить студента', 'delete-button');
  removeButton.addEventListener('click', () => {
    void runOperation(() => {
      if (!course.removeStudent(student.id)) {
        throw new Error('Студента уже нет в курсе.');
      }
    }, 'Студент удалён.');
  });

  row.append(name, removeButton);
  return row;
}

function createStudentForm(course) {
  const studentForm = createElement('form', 'student-form');
  const submit = createButton('Добавить студента');
  submit.type = 'submit';

  studentForm.append(
    createField('ID студента', 'studentId', 'number'),
    createField('Имя студента', 'studentName', 'text'),
    submit,
  );

  studentForm.addEventListener('submit', (event) => {
    event.preventDefault();
    // FormData читаем сразу: после таймера форма уже будет перерисована.
    const data = new FormData(studentForm);

    void runOperation(() => {
      const student = {
        id: readId(data.get('studentId')),
        name: readText(data.get('studentName'), 'Имя студента'),
      };
      if (!course.addStudent(student)) {
        throw new Error('Студент с таким ID уже есть в этом курсе.');
      }
    }, 'Студент добавлен.');
  });

  return studentForm;
}

function createCourseCard(course) {
  const card = createElement('article', 'course-card');
  card.dataset.testid = 'entity-card';

  const header = createElement('div', 'course-header');
  const removeButton = createButton('Удалить курс', 'delete-button');
  removeButton.dataset.testid = 'delete-entity';
  removeButton.addEventListener('click', () => {
    void runOperation(() => {
      courses = courses.filter((item) => item.courseId !== course.courseId);
    }, 'Курс удалён.');
  });
  header.append(
    createElement('h3', 'course-title', course.title),
    removeButton,
  );

  const meta = createElement(
    'p',
    'course-meta',
    `ID курса: ${course.courseId} · Студентов: ${course.studentCount}`,
  );

  const studentList = createElement('ul', 'student-list');
  for (const student of course.students) {
    studentList.append(createStudentRow(course, student));
  }

  card.append(header, meta);
  if (course.studentCount === 0) {
    card.append(createElement('p', 'empty-message', 'Студентов пока нет.'));
  }
  card.append(studentList, createStudentForm(course));
  return card;
}

// Перерисовываем список целиком по текущему массиву courses.
function render() {
  list.replaceChildren();
  emptyMessage.hidden = courses.length > 0;
  for (const course of courses) {
    list.append(createCourseCard(course));
  }
}

// ---------- Форма создания курса ----------

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);

  void runOperation(
    () => {
      const courseId = readId(data.get('courseId'));
      const title = readText(data.get('title'), 'Название курса');
      if (courses.some((course) => course.courseId === courseId)) {
        throw new Error('Курс с таким ID уже существует.');
      }
      courses.push(new Course(courseId, title));
    },
    'Курс добавлен.',
    () => form.reset(),
  );
});

render();
