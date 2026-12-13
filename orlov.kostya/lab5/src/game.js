export const GRID_WIDTH = 22;
export const GRID_HEIGHT = 16;

export const DIRECTIONS = {
  ArrowUp: {x: 0, y: -1},
  w: {x: 0, y: -1},
  ArrowDown: {x: 0, y: 1},
  s: {x: 0, y: 1},
  ArrowLeft: {x: -1, y: 0},
  a: {x: -1, y: 0},
  ArrowRight: {x: 1, y: 0},
  d: {x: 1, y: 0},
};

export function createFood(snake) {
  const occupied = new Set(snake.map(({x, y}) => y * GRID_WIDTH + x));
  const available = [];

  for (let y = 0; y < GRID_HEIGHT; y += 1) {
    for (let x = 0; x < GRID_WIDTH; x += 1) {
      const position = y * GRID_WIDTH + x;
      if (!occupied.has(position)) {
        available.push({x, y});
      }
    }
  }

  if (available.length === 0) {
    return null;
  }

  return available[Math.floor(Math.random() * available.length)];
}

export function createNewGame() {
  const snake = [
    {x: 10, y: 8},
    {x: 10, y: 9},
    {x: 10, y: 10},
  ];
  return {
    snake,
    direction: {x: 0, y: -1},
    food: createFood(snake),
    score: 0,
    status: 'running',
  };
}

export function advanceGame(game) {
  if (game.status !== 'running') {
    return game;
  }

  const head = game.snake[0];
  const nextHead = {
    x: head.x + game.direction.x,
    y: head.y + game.direction.y,
  };
  const ateFood = nextHead.x === game.food?.x && nextHead.y === game.food?.y;
  const bodyToCheck = ateFood ? game.snake : game.snake.slice(0, -1);
  const hitsWall =
    nextHead.x < 0 ||
    nextHead.x >= GRID_WIDTH ||
    nextHead.y < 0 ||
    nextHead.y >= GRID_HEIGHT;
  const hitsSnake = bodyToCheck.some(
    (part) => part.x === nextHead.x && part.y === nextHead.y,
  );

  if (hitsWall || hitsSnake) {
    return {...game, status: 'over'};
  }

  const snake = [nextHead, ...game.snake.slice(0, ateFood ? undefined : -1)];
  const food = ateFood ? createFood(snake) : game.food;

  return {
    ...game,
    snake,
    food,
    score: game.score + (ateFood ? 10 : 0),
    status: food === null ? 'won' : 'running',
  };
}
