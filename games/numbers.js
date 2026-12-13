import { axes, binaryBoard, choice, clueBoard, connected, digits, equal, neighbors, range, shuffled, sum, unique } from './puzzle-kit.js';

const givenCells = (values, count, random) => new Set(shuffled(range(values.length), random).slice(0, count));
const filled = (values) => values.every(Number.isInteger);
const lineValues = (line, values) => line.map((i) => values[i]);

function visibility(row) {
  let tallest = 0;
  let visible = 0;
  for (const height of row) {
    if (height > tallest) visible++;
    tallest = Math.max(height, tallest);
  }
  return visible;
}

function irregularGroups(blocks, solution, width, random) {
  const regions = blocks.map((group) => [...group]);
  const nearby = (i) => neighbors(i, width);
  const candidates = shuffled(range(solution.length), random);
  let swaps = 0;
  for (const a of candidates) {
    const first = regions.find((group) => group.includes(a));
    for (const other of regions) {
      if (first === other) continue;
      const b = other.find((i) => solution[a] === solution[i]);
      const nextFirst = first.map((i) => i === a ? b : i);
      const nextOther = other.map((i) => i === b ? a : i);
      if (connected(nextFirst, nearby) && connected(nextOther, nearby)) {
        first[first.indexOf(a)] = b;
        other[other.indexOf(b)] = a;
        if (++swaps === 2) return regions;
        break;
      }
    }
  }
  return regions;
}

function sudoku(random, level, variant) {
  const skyline = variant === 'skyline' || variant === 'skyline-sudoku';
  const big = level >= 45 && variant !== 'sudoku-chaos';
  const width = big ? 6 : 4;
  const blockHeight = 2;
  const blockWidth = width / blockHeight;
  const palette = digits(width);
  const symbols = shuffled(palette, random);
  const rowOrder = range(width / blockHeight).flatMap((band) => shuffled(range(blockHeight), random)
    .map((row) => row + band * blockHeight));
  const colOrder = range(width / blockWidth).flatMap((stack) => shuffled(range(blockWidth), random)
    .map((col) => col + stack * blockWidth));
  const solution = rowOrder.flatMap((row) => colOrder.map((col) =>
    symbols[(row * blockWidth + Math.floor(row / blockHeight) + col) % width]));
  const [rows, cols] = axes(width);
  let groups = range(width).map((region) => {
    const top = Math.floor(region / (width / blockWidth)) * blockHeight;
    const left = (region % (width / blockWidth)) * blockWidth;
    return range(blockHeight * blockWidth)
      .map((i) => (top + Math.floor(i / blockWidth)) * width + left + i % blockWidth);
  });
  if (variant === 'sudoku-chaos') groups = irregularGroups(groups, solution, width, random);
  if (variant === 'skyline') groups = [];
  const regions = solution.map((_, i) => groups.findIndex((group) => group.includes(i)));
  const givens = Math.min(solution.length - 2, Math.round(solution.length * (0.62 - level / 400)));
  const opposite = (lines) => lines.map((line) => visibility(lineValues([...line].reverse(), solution)));
  const front = (lines) => lines.map((line) => visibility(lineValues(line, solution)));
  const parity = variant === 'sudoku-varianten' ? solution.map((n) => n % 2 ? 'U' : 'G') : null;
  const lines = groups.length ? 'Zeile, Spalte und Farbgebiet' : 'Zeile und Spalte';
  return clueBoard(solution, width, givenCells(solution, givens, random), {
    palette, regions, marks: parity,
    clues: skyline ? { left: front(rows), right: opposite(rows), top: front(cols), bottom: opposite(cols) } : null,
    prompt: `Verwende 1 bis ${width} einmal pro ${lines}.`,
    rules: skyline ? 'Randzahlen zeigen, wie viele Häuser du von dort siehst. Höhere Häuser verdecken niedrigere.' :
      parity ? 'G steht für gerade, U für ungerade.' : 'Wähle unten eine Zahl und tippe ein freies Feld an.',
    check: (values) => filled(values) && [...rows, ...cols, ...groups].every((line) => unique(lineValues(line, values))) &&
      (!parity || values.every((n, i) => (n % 2 ? 'U' : 'G') === parity[i])) &&
      (!skyline || [...rows, ...cols].every((line) => {
        const actual = lineValues(line, values);
        const expected = lineValues(line, solution);
        return visibility(actual) === visibility(expected) && visibility(actual.reverse()) === visibility(expected.reverse());
      })),
  });
}

function magic(random, level) {
  const base = [8, 1, 6, 3, 5, 7, 4, 9, 2];
  const shift = Math.floor((level - 1) / 10) + random(3);
  const step = level >= 50 ? 2 + random(2) : 1;
  const variant = random(8);
  const solution = range(9).map((i) => {
    let x = i % 3;
    let y = Math.floor(i / 3);
    if (variant & 4) x = 2 - x;
    const turns = variant % 4;
    for (let turn = 0; turn < turns; turn++) [x, y] = [2 - y, x];
    return base[x + 3 * y] * step + shift;
  });
  const target = sum(solution.slice(0, 3));
  const lines = [...axes(3).flat(), [0, 4, 8], [2, 4, 6]];
  return clueBoard(solution, 3, givenCells(solution, Math.max(3, 6 - Math.floor(level / 24)), random), {
    palette: [...solution].sort((a, b) => a - b),
    prompt: `Jede Zeile, Spalte und Diagonale soll ${target} ergeben.`,
    rules: 'Verwende jede Zahl unten genau einmal.',
    check: (values) => filled(values) && unique(values) && lines.every((line) => sum(lineValues(line, values)) === target),
  });
}

function kakuro(random, level, plus) {
  const width = Math.min(7, (plus ? 5 : 3) + Math.floor((level - 1) / 30));
  const palette = digits(9);
  const sequence = shuffled(palette, random);
  const solution = range(width ** 2).map((i) => sequence[(i % width + Math.floor(i / width) * (level % 2 ? 2 : 1)) % 9]);
  const [rows, cols] = axes(width);
  const runs = [...rows, ...cols];
  const target = (line) => sum(lineValues(line, solution));
  return clueBoard(solution, width, givenCells(solution, Math.max(2, Math.floor(width ** 2 * (0.65 - level / 650))), random), {
    palette, clues: { left: rows.map(target), top: cols.map(target) },
    prompt: 'Fülle die Felder mit Ziffern von 1 bis 9.',
    rules: 'Die Randzahlen geben die Summe einer Zeile oder Spalte an. Eine Ziffer darf je Reihe nur einmal vorkommen.',
    check: (values) => filled(values) && runs.every((line) => {
      const current = lineValues(line, values);
      return unique(current) && sum(current) === target(line);
    }),
  });
}

function regions(random, level) {
  const width = 4 + Math.floor((level - 1) / 35);
  const palette = digits(6);
  const solution = range(width ** 2).map(() => 1 + random(6));
  const bands = axes(width)[0].flatMap((line, row) => {
    const split = 2 + random(width - 2);
    const groups = row % 2 ? [line.slice(0, split), line.slice(split)] : [line];
    return groups;
  });
  const targets = bands.map((line) => sum(lineValues(line, solution)));
  const revealed = new Set(bands.flatMap((line) => shuffled(line, random)
    .slice((line.length >= 4 && level > 32) ? 2 : 1)));
  const marks = solution.map((_, i) => bands.some(([first]) => first === i)
    ? 'Σ ' + targets[bands.findIndex(([first]) => first === i)] : '');
  return clueBoard(solution, width, revealed, {
    palette, marks, regions: solution.map((_, i) => bands.findIndex((line) => line.includes(i))),
    prompt: 'Erreiche in jedem farbigen Gebiet die angegebene Summe.',
    rules: 'Das kleine Σ im ersten Feld zeigt die Zielsumme für dieses Gebiet.',
    check: (values) => filled(values) && bands.every((line, i) => sum(lineValues(line, values)) === targets[i]),
  });
}

function sumSearch(random, level) {
  const width = 4 + Math.floor((level - 1) / 27);
  const numbers = range(width ** 2).map(() => 1 + random(5 + Math.floor(level / 12)));
  const count = 2 + Math.floor((level - 1) / 24);
  const selected = new Set(shuffled(range(numbers.length), random).slice(0, count));
  const solution = numbers.map((_, i) => Number(selected.has(i)));
  const target = sum(numbers.filter((_, i) => selected.has(i)));
  return binaryBoard(solution, width, {
    labels: numbers, tokens: ['', '✓'], tally: (values) => `Deine Summe: ${sum(numbers.filter((_, i) => values[i]))} / ${target}`,
    prompt: `Wähle genau ${count} Felder mit der Summe ${target}.`,
    rules: 'Tippe Zahlen an, um sie zur Summe hinzuzufügen oder wieder zu entfernen.',
    check: (values) => sum(values) === count && sum(numbers.filter((_, i) => values[i])) === target,
  });
}

function mathChoice(random, level, id) {
  const a = 2 + random(4 + Math.floor(level / 5));
  const b = 2 + random(4 + Math.floor(level / 9));
  if (id === 'zahlensymbol' || id === 'buchstabenziffern') {
    const symbols = id === 'zahlensymbol' ? ['◆', '●', '▲'] : ['A', 'B', 'C'];
    const times = level >= 45;
    const first = times ? b * 2 : a + b;
    const answer = times ? first + a : b + (level >= 23 ? a : 1);
    const prompt = times
      ? `${symbols[0]} = ${b} · ${symbols[1]} = ${a} · ${symbols[2]} = ${symbols[0]} × 2 + ${symbols[1]}. Was ist ${symbols[2]}?`
      : `${symbols[0]} = ${a} · ${symbols[0]} + ${symbols[1]} = ${first}. Was ist ${symbols[1]} + ${level >= 23 ? symbols[0] : '1'}?`;
    return choice(random, prompt, answer, [answer + 1, answer - 1, answer + a],
      times ? `Verdopple zuerst ${b} und addiere dann ${a}.` : `Ziehe zuerst ${a} von ${first} ab.`);
  }
  if (id === 'zahlenlogical') {
    const base = 2 + Math.floor(level / 35);
    const target = a * base;
    return choice(random,
      `Meine Zahl ist durch ${base} teilbar. Sie ist größer als ${target - base} und kleiner als ${target + base}. Wie heiße ich?`,
      target, [target + 1, target - 1, target + base], `Zähle in ${base}er-Schritten ab ${target - base}.`);
  }
  const step = level >= 25 && random(2) ? -b : b;
  const initial = a + (step < 0 ? b * 6 : 0);
  const sequence = range(5).map((i) => initial + i * step + (level >= 65 ? i * i : 0));
  const blank = 2 + random(3);
  const answer = sequence[blank];
  return choice(random, `Welche Zahl fehlt?  ${sequence.map((n, i) => i === blank ? '□' : n).join(' · ')}`,
    answer, [answer + 1, answer - 1, answer + 2], level >= 65 ? 'Die Abstände ändern sich jedes Mal um 2.' : `Der Abstand ist immer ${b}.`);
}

export const numberGames = {
  sudoku: (random, level) => sudoku(random, level, 'sudoku'),
  'sudoku-chaos': (random, level) => sudoku(random, level, 'sudoku-chaos'),
  'sudoku-varianten': (random, level) => sudoku(random, level, 'sudoku-varianten'),
  skyline: (random, level) => sudoku(random, level, 'skyline'),
  'skyline-sudoku': (random, level) => sudoku(random, level, 'skyline-sudoku'),
  magiequadrat: magic, kakuro: (random, level) => kakuro(random, level, false),
  'kakuro-plus': (random, level) => kakuro(random, level, true),
  gebietssumme: regions, summensuche: sumSearch,
  basic: mathChoice, zahlensymbol: mathChoice, buchstabenziffern: mathChoice, zahlenlogical: mathChoice,
};
