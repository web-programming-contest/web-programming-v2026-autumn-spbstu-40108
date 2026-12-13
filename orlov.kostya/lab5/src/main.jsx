import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {
  advanceGame,
  createNewGame,
  DIRECTIONS,
  GRID_HEIGHT,
  GRID_WIDTH,
} from './game.js';
import './styles.css';

function SnakeGame() {
  const [game, setGame] = useState(createNewGame);
  const currentGame = useRef(game);
  currentGame.current = game;

  useEffect(() => {
    if (game.status !== 'running') {
      return undefined;
    }

    const timerId = window.setInterval(() => {
      setGame(advanceGame);
    }, 145);

    return () => window.clearInterval(timerId);
  }, [game.status]);

  useEffect(() => {
    function handleKeyDown(event) {
      const direction =
        DIRECTIONS[event.key] ?? DIRECTIONS[event.key.toLowerCase()];
      if (!direction || currentGame.current.status !== 'running') {
        return;
      }

      event.preventDefault();
      setGame((previous) => {
        const isReverse =
          direction.x === -previous.direction.x &&
          direction.y === -previous.direction.y;
        return isReverse ? previous : {...previous, direction};
      });
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const snakePositions = new Map(
    game.snake.map((part, index) => [part.y * GRID_WIDTH + part.x, index]),
  );
  const cells = Array.from({length: GRID_WIDTH * GRID_HEIGHT}, (_, index) => {
    const snakeIndex = snakePositions.get(index);
    const isFood =
      game.food && game.food.y * GRID_WIDTH + game.food.x === index;
    const cellClasses = ['cell'];

    if (snakeIndex !== undefined) {
      cellClasses.push(snakeIndex === 0 ? 'snake-head' : 'snake-body');
    }
    if (isFood) {
      cellClasses.push('food');
    }

    return (
      <span className={cellClasses.join(' ')} key={index} aria-hidden="true" />
    );
  });

  function steer(direction) {
    if (currentGame.current.status !== 'running') {
      return;
    }
    setGame((previous) => {
      const nextDirection = DIRECTIONS[direction];
      const isReverse =
        nextDirection.x === -previous.direction.x &&
        nextDirection.y === -previous.direction.y;
      return isReverse ? previous : {...previous, direction: nextDirection};
    });
  }

  const statusMessage =
    game.status === 'over'
      ? 'Игра окончена'
      : game.status === 'won'
        ? 'Поле заполнено! Вы победили'
        : 'Игра идет';

  return (
    <main className="game-shell" data-testid="app">
      <header className="masthead">
        <a className="wordmark" href="./">
          АРКАДА<span> / 05</span>
        </a>
        <span className="course-label">ЛАБОРАТОРНАЯ РАБОТА · REACT</span>
      </header>

      <section className="game-layout" aria-label="Игра Змейка">
        <div className="game-copy">
          <p className="eyebrow">КЛАССИКА, КЛЕТКА ЗА КЛЕТКОЙ</p>
          <h1>Змейка</h1>
          <p className="description">Собирай еду, расти и не задевай стены.</p>
          <div className="score-panel">
            <span>СЧЕТ</span>
            <strong data-testid="game-score">
              {game.score.toString().padStart(3, '0')}
            </strong>
          </div>
          <button
            className="new-game"
            data-testid="game-restart"
            onClick={() => setGame(createNewGame())}
            type="button"
          >
            Новая игра <span aria-hidden="true">↗</span>
          </button>
          <p className="keyboard-hint">ХОД: СТРЕЛКИ ИЛИ WASD</p>
          <div className="direction-pad" aria-label="Управление направлением">
            <button
              type="button"
              aria-label="Вверх"
              onClick={() => steer('ArrowUp')}
            >
              ↑
            </button>
            <div>
              <button
                type="button"
                aria-label="Влево"
                onClick={() => steer('ArrowLeft')}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Вниз"
                onClick={() => steer('ArrowDown')}
              >
                ↓
              </button>
              <button
                type="button"
                aria-label="Вправо"
                onClick={() => steer('ArrowRight')}
              >
                →
              </button>
            </div>
          </div>
        </div>

        <div className="board-wrap">
          <div className="board-topline">
            <span>ПОЛЕ 22 × 16</span>
            <span>+10 ЗА ЕДУ</span>
          </div>
          <div
            className="board"
            data-testid="game-board"
            data-direction={
              game.direction.x > 0
                ? 'right'
                : game.direction.x < 0
                  ? 'left'
                  : game.direction.y > 0
                    ? 'down'
                    : 'up'
            }
            role="grid"
            aria-label={`Игровое поле. ${statusMessage}. Счет: ${game.score}`}
            aria-rowcount={GRID_HEIGHT}
            aria-colcount={GRID_WIDTH}
            style={{'--columns': GRID_WIDTH, '--rows': GRID_HEIGHT}}
          >
            {cells}
            {game.status !== 'running' && (
              <div className="game-over" role="status">
                <span>{game.status === 'won' ? 'ПОБЕДА' : 'КОНЕЦ ИГРЫ'}</span>
                <strong>{game.score} очков</strong>
              </div>
            )}
          </div>
          <div className="board-legend">
            <span>
              <i className="legend-snake" /> ЗМЕЙКА
            </span>
            <span>
              <i className="legend-food" /> ЕДА
            </span>
          </div>
        </div>
      </section>

      <footer>
        <span>WEB / ИНТЕРАКТИВНАЯ ИГРА</span>
        <span>СОБЕРИ ЕЩЕ ОДНУ</span>
      </footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<SnakeGame />);
