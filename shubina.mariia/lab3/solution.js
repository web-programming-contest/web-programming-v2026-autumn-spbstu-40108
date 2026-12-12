// Перемешивает массив алгоритмом Фишера — Йетса.
// Второй аргумент — функция-генератор случайных чисел: random() должна
// возвращать число от 0 (включительно) до 1 (не включая 1).
// По умолчанию используется Math.random.
// Возвращает НОВЫЙ массив, входной массив не изменяется.
export function shuffleArray(arr, random = Math.random) {
  if (typeof random !== 'function') {
    throw new TypeError('random должен быть функцией');
  }

  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1)); // случайный индекс от 0 до i
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
