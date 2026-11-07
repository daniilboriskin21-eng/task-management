// Алфавит из 36 символов (цифры 0-9 и строчные латинские буквы a-z)
const BASE = '0123456789abcdefghijklmnopqrstuvwxyz';
const MIN_CHAR = BASE[0]!; // '0'
const MAX_CHAR = BASE[BASE.length - 1]!; // 'z'
const MID_CHAR = BASE[Math.floor(BASE.length / 2)]!; // 'i' (середина)

export class LexoRank {
  // Начальный ранг для первой карточки в пустой колонке
  static initial(): string {
    return 'h0';
  }

  // Генерация ранга между двумя существующими (prev < rank < next)
  static between(prev: string | null | undefined, next: string | null | undefined): string {
    // 1. Если список был пуст
    if (!prev && !next) {
      return this.initial();
    }

    // 2. Вставка в самый конец списка (после prev)
    if (prev && !next) {
      return this.after(prev);
    }

    // 3. Вставка в самое начало списка (перед next)
    if (!prev && next) {
      return this.before(next);
    }

    // 4. Вставка строго между prev и next
    const p = prev!;
    const n = next!;

    if (p >= n) {
      throw new Error(`Invalid bounds: prev (${p}) must be strictly less than next (${n})`);
    }

    let i = 0;
    let rank = '';

    // Ищем общий префикс
    while (i < p.length && i < n.length && p[i] === n[i]) {
      rank += p[i];
      i++;
    }

    const pChar = p[i] || MIN_CHAR;
    const nChar = n[i] || MAX_CHAR;

    const pIndex = BASE.indexOf(pChar);
    const nIndex = BASE.indexOf(nChar);

    const diff = nIndex - pIndex;

    // Если между символами есть свободное место (например, '0' и '2')
    if (diff > 1) {
      const midIndex = Math.floor((pIndex + nIndex) / 2);
      return rank + BASE[midIndex];
    }

    // Если символы соседние (например, '0' и '1') — берем pChar и углубляемся в следующий разряд
    rank += pChar;
    const nextPrev = p.slice(i + 1);

    // Добавляем промежуточный символ для следующего разряда
    return rank + this.between(nextPrev, null);
  }

  // Генерация ранга после prev
  private static after(prev: string): string {
    const lastChar = prev[prev.length - 1]!;
    const index = BASE.indexOf(lastChar);

    // Если последний символ не максимальный — просто инкрементируем его
    if (index < BASE.length - 1) {
      return prev.slice(0, -1) + BASE[index + 1];
    }

    // Если уперлись в 'z' — добавляем разряд
    return prev + MID_CHAR;
  }

  // Генерация ранга перед next
  private static before(next: string): string {
    const firstChar = next[0]!;
    const index = BASE.indexOf(firstChar);

    if (index > 0) {
      return BASE[Math.floor(index / 2)] + next.slice(1);
    }

    // Если первый символ уже минимальный ('0') — вставляем разряд посередине
    return '0' + MID_CHAR;
  }
}