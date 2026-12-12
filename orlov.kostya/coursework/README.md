# Gadget Hub

Курсовой проект интернет-магазина гаджетов. Реализация разделена на
React-фронтенд и Java Spring Boot API.

## Стек

- Frontend: React 18, React Router, Vite
- Backend: Java 21, Spring Boot 3.4, Maven
- Хранение: JSON-файлы для каталога и истории заказов
- Контейнеры: Docker Compose

## Запуск

### Docker

```bash
cd orlov.kostya/coursework
docker compose up --build
```

- Фронтенд: http://localhost:3000
- API: http://localhost:8080/api

Если проект запущен в WSL, а открываете его из Windows и `localhost:3000`
недоступен, узнайте адрес WSL командой `hostname -I` и откройте
`http://<адрес-WSL>:3000`.

### Локальный запуск

Backend:

```bash
cd orlov.kostya/coursework/backend
mvn spring-boot:run
```

Frontend:

```bash
cd orlov.kostya/coursework/frontend
npm install
npm run dev
```

## Пользователь для входа

- Логин: `admin`
- Пароль: `password`

Также доступен пользователь `demo` с паролем `demo`.

## Основные API

| Метод | Путь                 | Назначение                        |
| ----- | -------------------- | --------------------------------- |
| POST  | `/api/login`         | Вход пользователя                 |
| POST  | `/api/logout`        | Выход                             |
| GET   | `/api/me`            | Текущий пользователь              |
| GET   | `/api/goods`         | Каталог с фильтрами и сортировкой |
| GET   | `/api/goods/filters` | Доступные категории и цвета       |
| GET   | `/api/orders`        | История заказов пользователя      |
| POST  | `/api/orders`        | Создание заказа                   |
