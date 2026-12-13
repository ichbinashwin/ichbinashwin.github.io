import { axes, binaryBoard, choice, connected, counts, equal, neighbors, range, shuffled } from './puzzle-kit.js';

const around = (i, n) => neighbors(i, n, n, true);
const selected = (values) => range(values.length).filter((i) => values[i] === 1);
const sameCounts = (a, b) => equal(a.left, b.left) && equal(a.top, b.top);
const separated = (items, n) => items.every((i) => around(i, n).every((j) => !items.includes(j)));
const distance = (a, b, n) => Math.abs(a % n - b % n) + Math.abs(Math.floor(a / n) - Math.floor(b / n));
const asMask = (length, positions) => range(length).map((i) => Number(positions.includes(i)));

function ships(random, level, islands) {
  const width = (islands ? 6 : 5) + Math.floor((level - 1) / 28);
  const fleet = [islands ? 3 : 2, 2, 1, ...(level > 12 ? [1] : []), ...(level > 42 ? [2] : []), ...(level > 73 ? [3] : [])]
    .sort((a, b) => b - a);
  const board = range(width ** 2);
  const layFleet = (index, occupied) => {
    if (index === fleet.length) return occupied;
    const size = fleet[index];
    const blocked = new Set(occupied.flatMap((i) => [i, ...around(i, width)]));
    for (const i of shuffled(board, random)) {
      for (const step of shuffled([1, width], random)) {
        const part = range(size).map((offset) => i + offset * step);
        if (part.at(-1) >= board.length || (step === 1 && i % width + size > width) || part.some((cell) => blocked.has(cell))) continue;
        const placed = layFleet(index + 1, [...occupied, ...part]);
        if (placed) return placed;
      }
    }
    return null;
  };
  const occupied = layFleet(0, []);
  const solution = asMask(board.length, occupied);
  const reefs = new Set(shuffled(board.filter((i) => !solution[i]), random).slice(0, islands ? width - 2 : 0));
  const givens = new Set([...reefs, ...shuffled(occupied, random).slice(0, level < 25 ? 2 : 1)]);
  const clues = counts(solution, width);
  return binaryBoard(solution, width, {
    given: givens, labels: board.map((i) => reefs.has(i) ? '🪸' : ''), start: solution.map((n, i) => givens.has(i) ? n : 0),
    clues, tokens: ['', '▰'],
    prompt: `Finde die Schiffe der Längen ${fleet.join(', ')}.`,
    rules: 'Die Randzahlen zählen Schiffsfelder. Schiffe sind gerade und berühren sich auch an den Ecken nicht.',
    check: (values) => {
      if (!sameCounts(counts(values, width), clues)) return false;
      const rest = new Set(selected(values));
      const lengths = [];
      while (rest.size) {
        const part = [rest.values().next().value];
        rest.delete(part[0]);
        for (const cell of part) {
          for (const adjacent of neighbors(cell, width)) if (rest.delete(adjacent)) part.push(adjacent);
        }
        if (!part.every((i) => i % width === part[0] % width) &&
          !part.every((i) => Math.floor(i / width) === Math.floor(part[0] / width))) return false;
        if (part.some((i) => around(i, width).some((j) => values[j] && !part.includes(j)))) return false;
        lengths.push(part.length);
      }
      return equal(lengths.sort((a, b) => b - a), fleet);
    },
  });
}

function tents(random, level) {
  const width = 5 + Math.floor((level - 1) / 26);
  const board = range(width ** 2);
  const order = shuffled(board, random);
  const camp = [];
  const trees = [];
  const goal = 3 + Math.floor((level - 1) / 13);
  for (const i of order) {
    if (trees.includes(i) || around(i, width).some((j) => camp.includes(j))) continue;
    const tree = shuffled(neighbors(i, width), random).find((j) => !camp.includes(j) && !trees.includes(j));
    if (tree === undefined) continue;
    camp.push(i);
    trees.push(tree);
    if (camp.length === goal) break;
  }
  const solution = asMask(board.length, camp);
  const clues = counts(solution, width);
  const match = (index, free) => index === trees.length ||
    neighbors(trees[index], width).some((i) => free.includes(i) && match(index + 1, free.filter((j) => i !== j)));
  return binaryBoard(solution, width, {
    labels: board.map((i) => trees.includes(i) ? '🌲' : ''), given: new Set(trees), clues, tokens: ['', '⛺'],
    prompt: 'Stelle neben jeden Baum genau ein Zelt.',
    rules: 'Zelte stehen waagerecht oder senkrecht neben ihrem Baum und berühren sich nie, auch nicht an Ecken. Die Randzahlen zählen die Zelte.',
    check: (values) => sameCounts(counts(values, width), clues) && separated(selected(values), width) && match(0, selected(values)),
  });
}

function starRows(width, each, random) {
  const groups = each === 1 ? range(width).map((i) => [i]) : range(width).flatMap((a) =>
    range(width).filter((b) => b > a + 1).map((b) => [a, b]));
  const tally = range(width).map(() => 0);
  const result = [];
  function place() {
    if (result.length === width) return true;
    const previous = result.at(-1) ?? [];
    for (const group of shuffled(groups, random)) {
      if (group.some((i) => tally[i] === each || previous.some((j) => Math.abs(i - j) <= 1))) continue;
      group.forEach((i) => tally[i]++);
      result.push(group);
      if (place()) return true;
      result.pop();
      group.forEach((i) => tally[i]--);
    }
    return false;
  }
  place();
  return result.flatMap((line, row) => line.map((col) => row * width + col));
}

function stars(random, level, double) {
  const width = double ? (level < 60 ? 8 : 9) : 5 + Math.floor((level - 1) / 28);
  const board = range(width ** 2);
  const each = double ? 2 : 1;
  const stars = starRows(width, each, random);
  const solution = asMask(board.length, stars);
  const regions = double ? null : board.map((i) => {
    if (stars.includes(i)) return stars.indexOf(i);
    return stars.reduce((closest, star, region) =>
      distance(i, star, width) < distance(i, stars[closest], width) ? region : closest, 0);
  });
  const givens = new Set(shuffled(stars, random).slice(0, Math.max(0, (double ? 8 : 3) - Math.floor(level / (double ? 14 : 22)))));
  const clues = counts(solution, width);
  return binaryBoard(solution, width, {
    regions, given: givens, start: solution.map((n, i) => givens.has(i) ? n : 0),
    clues, tokens: ['', '★'],
    prompt: double ? 'Setze zwei Sterne in jede Zeile und Spalte.' : 'Setze einen Stern pro Zeile, Spalte und Farbgebiet.',
    rules: 'Sterne dürfen sich auch an den Ecken nicht berühren.',
    check: (values) => sameCounts(counts(values, width), clues) && separated(selected(values), width) &&
      (double || new Set(selected(values).map((i) => regions[i])).size === width),
  });
}

function hitori(random, level) {
  const width = 4 + Math.floor((level - 1) / 25);
  const symbols = shuffled(range(width).map((i) => i + 1), random);
  const board = range(width ** 2);
  const numbers = board.map((i) => symbols[(i % width + Math.floor(i / width)) % width]);
  const solution = board.map(() => 0);
  let count = 0;
  for (const i of shuffled(board, random)) {
    if (neighbors(i, width).some((j) => solution[j])) continue;
    solution[i] = 1;
    if (!connected(board.filter((j) => !solution[j]), (j) => neighbors(j, width))) {
      solution[i] = 0;
      continue;
    }
    if (++count >= 2 + Math.floor(level / 12)) break;
  }
  const [rows, cols] = axes(width);
  for (const i of selected(solution)) {
    const candidates = [...rows[Math.floor(i / width)], ...cols[i % width]].filter((j) => !solution[j]);
    numbers[i] = numbers[candidates[random(candidates.length)]];
  }
  return binaryBoard(solution, width, {
    labels: numbers, tokens: ['', ''],
    prompt: 'Schwärze Zahlen, bis jede Zahl je Zeile und Spalte höchstens einmal übrig ist.',
    rules: 'Schwarze Felder dürfen keine Seiten teilen. Alle übrigen Felder müssen zusammenhängen.',
    check: (values) => [...rows, ...cols].every((line) => {
      const white = line.filter((i) => !values[i]).map((i) => numbers[i]);
      return new Set(white).size === white.length;
    }) && selected(values).every((i) => neighbors(i, width).every((j) => !values[j])) &&
      connected(board.filter((i) => !values[i]), (i) => neighbors(i, width)),
  });
}

function magnets(random, level) {
  const width = level < 30 ? 4 : level < 68 ? 6 : 8;
  const board = range(width ** 2);
  const vertical = Boolean(random(2));
  const pairs = board.filter((i) => (vertical ? Math.floor(i / width) : i % width) % 2 === 0)
    .map((i) => [i, i + (vertical ? width : 1)]);
  const solution = board.map(() => 0);
  const reverse = random(2);
  for (const [a, b] of pairs) {
    if (random(5) === 0) continue;
    solution[a] = (a % width + Math.floor(a / width) + reverse) % 2 ? '+' : '−';
    solution[b] = solution[a] === '+' ? '−' : '+';
  }
  if (solution.every((value) => !value)) [solution[pairs[0][0]], solution[pairs[0][1]]] = ['+', '−'];
  const positive = counts(solution, width, '+');
  const negative = counts(solution, width, '−');
  return binaryBoard(solution, width, {
    start: board.map(() => 0), palette: ['+', '−', 0], tokens: ['', ''],
    regions: board.map((i) => pairs.findIndex((pair) => pair.includes(i))),
    clues: { ...positive, right: negative.left, bottom: negative.top },
    prompt: 'Fülle die Magnetplatten mit Plus und Minus.',
    rules: 'Jede Platte ist leer oder trägt ein Plus und ein Minus. Gleiche Pole dürfen keine Seite teilen. Oben und links stehen die Pluszahlen, unten und rechts die Minuszahlen.',
    check: (values) => sameCounts(counts(values, width, '+'), positive) && sameCounts(counts(values, width, '−'), negative) &&
      pairs.every(([a, b]) => values[a] === 0 ? values[b] === 0 : values[b] && values[a] !== values[b]) &&
      board.every((i) => !values[i] || neighbors(i, width).every((j) => values[i] !== values[j])),
  });
}

function mapSearch(random, level, seismic) {
  const width = 4 + Math.floor((level - 1) / 25);
  const board = range(width ** 2);
  const target = random(board.length);
  const labels = board.map(() => '');
  let rules;
  let candidates = [];
  if (seismic) {
    let remaining = [...board];
    const stationPool = shuffled(board.filter((i) => i !== target), random);
    for (const i of stationPool) {
      const signal = distance(target, i, width);
      const filtered = remaining.filter((cell) => distance(cell, i, width) === signal);
      if (filtered.length === remaining.length) continue;
      labels[i] = '📡' + signal;
      remaining = filtered;
      if (remaining.length === 1) break;
    }
    candidates = remaining;
    rules = 'Die Zahl an jeder Messstation gibt den Abstand zum Beben an. Zähle waagerechte und senkrechte Schritte.';
  } else {
    const row = Math.floor(target / width);
    const col = target % width;
    candidates = [target];
    const landmark = random(board.length);
    labels[landmark] = '🌴';
    if (level < 25 || landmark === target) {
      rules = `Die Schatzkarte sagt: ${String.fromCharCode(65 + col)}${row + 1}.`;
    } else {
      const dx = col - landmark % width;
      const dy = row - Math.floor(landmark / width);
      const steps = [dy && `${Math.abs(dy)} nach ${dy > 0 ? 'unten' : 'oben'}`, dx && `${Math.abs(dx)} nach ${dx > 0 ? 'rechts' : 'links'}`].filter(Boolean);
      rules = `Gehe von der Palme ${steps.join(' und ')}.`;
    }
  }
  const solution = asMask(board.length, [target]);
  return binaryBoard(solution, width, {
    labels, tokens: ['', seismic ? '🌋' : '💎'],
    clues: seismic ? null : { top: range(width).map((i) => String.fromCharCode(65 + i)), left: range(width).map((i) => i + 1) },
    tally: (values) => selected(values).length ? `Markiert: ${selected(values).length}` : '',
    prompt: seismic ? 'Markiere das Feld, in dem das Beben begann.' : 'Markiere das Feld mit dem vergrabenen Schatz.',
    rules, check: (values) => selected(values).length === 1 && candidates.includes(selected(values)[0]),
  });
}

function deduction(random, level, id) {
  const animals = id === 'logical-anti';
  const pool = animals ? ['Fuchs', 'Eule', 'Igel', 'Otter', 'Hase', 'Dachs', 'Rabe', 'Luchs'] :
    ['Mila', 'Nuri', 'Jona', 'Lina', 'Sam', 'Emil', 'Toni', 'Kaya'];
  const artifacts = ['Münze', 'Kanne', 'Kette', 'Uhr', 'Lupe', 'Schale'];
  const count = 3 + Math.floor((level - 1) / 32);
  const order = shuffled(pool, random).slice(0, count);
  const position = random(count);
  const statements = animals ? order.slice(1).map((name, i) => `${order[i]} kommt vor ${name} an.`) :
    order.slice(1).map((name, i) => `${order[i]} hat das Fundstück direkt links von ${name}.`);
  const clues = shuffled(statements, random);
  const question = animals ? `Wer kommt auf Platz ${position + 1} an?` :
    `Die Fundstücke stehen von links nach rechts: ${artifacts.slice(0, count).join(', ')}. Wem gehört die ${artifacts[position]}?`;
  return choice(random, [question, ...clues].join('\n'), order[position], order.filter((name) => name !== order[position]),
    animals ? 'Lege die Tiere zuerst in die richtige Reihenfolge.' : 'Beginne ganz links und ordne alle Namen entlang der Reihe.');
}

export const logicGames = {
  marinespiel: (random, level) => ships(random, level, false),
  'marinespiel-inseln': (random, level) => ships(random, level, true),
  zeltlager: tents, hitori, magnetplatte: magnets,
  sternenhimmel: (random, level) => stars(random, level, false),
  doppelstern: (random, level) => stars(random, level, true),
  seismic: (random, level) => mapSearch(random, level, true),
  schatzsuche: (random, level) => mapSearch(random, level, false),
  'logical-anti': deduction, 'logical-antiquitaeten': deduction,
};
