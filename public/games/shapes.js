import { axes, binaryBoard, equal, keyFor, neighbors, range, shuffled } from './puzzle-kit.js';

const symbols = ['●', '▲', '■', '◆', '✚', '♥', '☀', '☾', '★', '♣'];

function pixelPuzzle(random, level) {
  const width = 3 + Math.floor((level - 1) / 30);
  const solution = range(width ** 2).map((i) => symbols[(i % width + Math.floor(i / width) * (1 + random(3))) % (width + 2)]);
  const cells = shuffled(range(solution.length), random).slice(0, Math.min(solution.length, 4 + Math.floor(level / 6)));
  const start = [...solution];
  shuffled(cells.map((i) => solution[i]), random).forEach((value, i) => { start[cells[i]] = value; });
  if (equal(start, solution)) {
    const second = start.findIndex((value) => value !== start[0]);
    [start[0], start[second]] = [start[second], start[0]];
  }
  return {
    kind: 'swap', width, height: width, solution, start, symbols,
    prompt: 'Baue das gleiche Muster wie im kleinen Vorbild.',
    rules: 'Tippe zwei Kacheln an, um ihre Plätze zu tauschen. Die Symbole helfen dir, die Farben zu unterscheiden.',
    check: (values) => equal(values, solution),
  };
}

function nonogram(random, level) {
  const width = 4 + Math.floor((level - 1) / 21);
  const board = range(width ** 2);
  const solution = board.map((i) => {
    const col = i % width;
    if (level < 18 && col >= width / 2) return 0;
    return random(100) < 48 ? 1 : 0;
  });
  if (level < 18) {
    for (const i of board) if (i % width < width / 2) solution[i + width - 1 - 2 * (i % width)] = solution[i];
  }
  if (!solution.some(Boolean)) solution[random(board.length)] = 1;
  const [rows, cols] = axes(width);
  function blocks(line, values) {
    const text = line.map((i) => values[i]).join('');
    return Array.from(text.matchAll(/1+/g), (match) => match[0].length).join(' ') || '0';
  }
  const clues = { top: cols.map((line) => blocks(line, solution)), left: rows.map((line) => blocks(line, solution)) };
  return binaryBoard(solution, width, {
    clues, stackedClues: true, tokens: ['', ''],
    prompt: 'Male das versteckte Pixelbild aus.',
    rules: 'Jede Randzahl zählt einen durchgehenden Block dunkler Felder. Zwischen zwei Blöcken liegt mindestens ein helles Feld.',
    check: (values) => rows.every((line, i) => blocks(line, values) === clues.left[i]) &&
      cols.every((line, i) => blocks(line, values) === clues.top[i]),
  });
}

function dominoes(random, level, id) {
  const figure = id === 'dominofigur';
  const tatami = id === 'tatami';
  const width = (level < 32 ? 4 : level < 71 ? 5 : 6);
  const height = width === 5 || (width === 6 && level < 92) ? 4 : width;
  const board = range(width * height);
  const squares = board.filter((i) => i % width < width - 1 && i < width * (height - 1))
    .map((i) => [i, i + 1, i + width, i + width + 1]);
  const noFourCorners = (pairs) => squares.every((square) => square.some((a) =>
    pairs.some((pair) => pair.includes(a) && pair.every((i) => square.includes(i)))));
  function tile(pairs, open) {
    if (!open.length) return !tatami || noFourCorners(pairs) ? pairs : null;
    const [a, ...remaining] = open;
    for (const b of shuffled(neighbors(a, width, height), random)) {
      if (!remaining.includes(b)) continue;
      const next = tile([...pairs, [a, b]], remaining.filter((i) => i !== b));
      if (next) return next;
    }
    return null;
  }
  const full = tile([], board);
  const carved = figure ? shuffled(full, random).slice(0, full.length - Math.max(1, Math.floor(full.length / 4))) : full;
  const nodes = carved.flat().sort((a, b) => a - b);
  const fixed = new Set(shuffled(carved, random).slice(0, Math.max(0, 3 - Math.floor(level / 20))).map(([a, b]) => keyFor(a, b)));
  const solution = Object.fromEntries(carved.map(([a, b]) => [keyFor(a, b), 1]));
  const labels = board.map(() => '');
  if (!figure && !tatami) for (const [a, b] of carved) {
    labels[a] = random(7);
    labels[b] = random(7);
  }
  const pieces = (pairs) => pairs.map(([a, b]) => [labels[a], labels[b]].sort().join('·')).sort();
  const wanted = figure || tatami ? null : pieces(carved);
  const edges = nodes.flatMap((a) => neighbors(a, width, height)
    .filter((b) => b > a && nodes.includes(b)).map((b) => [a, b]));
  return {
    kind: 'edges', topology: 'domino', width, height, unit: width, nodes, edges, solution, labels, fixed,
    start: Object.fromEntries([...fixed].map((key) => [key, 1])), pieces: wanted,
    prompt: figure ? 'Bedecke alle Felder der Figur mit Dominosteinen.' :
      tatami ? 'Lege Tatami-Matten, bis alle Felder bedeckt sind.' : 'Finde alle Dominosteine aus der Liste.',
    rules: figure ? 'Ein Stein bedeckt zwei benachbarte Felder. Tippe beide Felder an, um sie zu verbinden.' :
      tatami ? 'Jede Matte bedeckt zwei Nachbarfelder. An einem Gitterpunkt dürfen nie vier Mattenecken zusammentreffen.' :
        'Tippe zwei Nachbarfelder an. Jedes Feld gehört zu genau einem Stein, und jedes Zahlenpaar muss zur Liste passen.',
    check: (values) => {
      const pairs = edges.filter(([a, b]) => values[keyFor(a, b)]);
      const used = pairs.flat();
      return used.length === nodes.length && new Set(used).size === nodes.length &&
        (!tatami || noFourCorners(pairs)) && (!wanted || equal(pieces(pairs), wanted));
    },
  };
}

export const shapeGames = {
  puzzle: pixelPuzzle, schwarzfelder: nonogram,
  dominofigur: dominoes, dominosuche: dominoes, tatami: dominoes,
};
