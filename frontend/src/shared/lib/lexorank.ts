const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";
const BASE = ALPHABET.length; // 36
const MID_CHAR = ALPHABET[Math.floor(BASE / 2)] ?? "i"; // 'i'

function charToIndex(char: string): number {
  const index = ALPHABET.indexOf(char);
  return index === -1 ? 0 : index;
}

/**
 * Генерирует строковый ранг Lexorank строго между prev и next.
 * Инвариант: результат всегда удовлетворяет prev < rank < next.
 */
export function generateRankBetween(
  prev: string | null,
  next: string | null,
): string {
  // 1. Пустая колонка
  if (prev === null && next === null) {
    return MID_CHAR;
  }

  // Защита на случай некорректных или одинаковых входных данных
  if (prev !== null && next !== null && prev >= next) {
    return `${prev}${MID_CHAR}`;
  }

  const left = prev ?? "";
  const right = next ?? "";
  let divergedFromRight = right === "";
  let result = "";

  // 2. Посимвольно ищем точку расхождения
  for (let i = 0; i < 64; i++) {
    const lo = i < left.length ? charToIndex(left[i]!) : 0;
    const hi =
      divergedFromRight || i >= right.length ? BASE : charToIndex(right[i]!);

    // Если между кодами символов есть хотя бы одна свободная буква — ставим середину и выходим
    if (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      result += ALPHABET[mid]!;
      return result;
    }

    // Если символы равны или стоят вплотную (например '0' и '1'):
    // копируем левый символ и переходим к следующему разряду
    result += ALPHABET[lo]!;

    // Как только мы записали символ строго меньше правого (lo < hi),
    // правая граница дальше не ограничивает длину нашего хвоста
    if (!divergedFromRight && lo < hi) {
      divergedFromRight = true;
    }
  }

  return `${result}${MID_CHAR}`;
}

/**
 * Удобная обертка для списка: вычисляет новый ранг при вставке на позицию targetIndex
 */
export function calculateRankForInsert<T extends { position: string }>(
  items: readonly T[],
  targetIndex: number,
): string {
  const prevItem = targetIndex > 0 ? items[targetIndex - 1] : undefined;
  const nextItem = targetIndex < items.length ? items[targetIndex] : undefined;

  return generateRankBetween(
    prevItem ? prevItem.position : null,
    nextItem ? nextItem.position : null,
  );
}
