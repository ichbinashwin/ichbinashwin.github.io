import { binaryBoard, keyFor, neighbors, range, shuffled } from './puzzle-kit.js';

function maze(random, level, id) {
  const magic = id === 'magisches-labyrinth';
  const tunnel = id === 'tunnel';
  const sequence = id === 'richtiger-weg';
  const width = 4 + Math.floor((level - 1) / 22);
  const length = width ** 2;
  const start = random(width);
  const edges = new Set();
  const parents = new Map([[start, -1]]);
  const stack = [start];
  while (stack.length) {
    const current = stack.at(-1);
    const candidates = neighbors(current, width).filter((i) => !parents.has(i));
    if (!candidates.length) {
      stack.pop();
      continue;
    }
    const next = candidates[random(candidates.length)];
    stack.push(next);
    parents.set(next, current);
    edges.add(keyFor(current, next));
  }
  const routeTo = (goal) => {
    const route = [goal];
    while (route[0] !== start) route.unshift(parents.get(route[0]));
    return route;
  };
  const goals = shuffled(range(width).map((i) => length - width + i), random).map(routeTo);
  let solution = goals.sort((a, b) => b.length - a.length)[0];
  const goal = solution.at(-1);
  const labels = Array(length).fill('');
  labels[start] = '🚩';
  labels[goal] = magic ? '🚪' : '🏁';
  const keys = [];
  let portal = null;
  let codes = [];
  let walls = Array.from({ length }, (_, i) => neighbors(i, width).filter((j) => !edges.has(keyFor(i, j))));
  if (magic) {
    const positions = shuffled(solution.slice(1, -1), random).slice(0, 1 + Math.floor(level / 29));
    keys.push(...positions);
    for (const i of keys) labels[i] = '🔑';
  }
  if (tunnel && solution.length >= 5) {
    const first = 1 + random(Math.max(1, Math.floor(solution.length / 4)));
    const last = Math.min(solution.length - 2, first + 2 + random(Math.max(1, Math.floor(solution.length / 4))));
    const [a, b] = [solution[first], solution[last]];
    portal = [a, b];
    labels[a] = '🅰';
    labels[b] = '🅰';
    edges.delete(keyFor(a, solution[first + 1]));
    walls = Array.from({ length }, (_, i) => neighbors(i, width).filter((j) => !edges.has(keyFor(i, j))));
    edges.add(keyFor(a, b));
    solution = [...solution.slice(0, first + 1), ...solution.slice(last)];
  }
  if (sequence) {
    const symbols = ['●', '▲', '◆', '✚', '♥'];
    labels.forEach((value, i) => { if (!value) labels[i] = symbols[random(symbols.length)]; });
    codes = solution.slice(1, -1).map((i) => labels[i]);
  }
  const step = (route, next) => {
    if (!edges.has(keyFor(route.at(-1), next))) return false;
    if (next === goal) return keys.every((i) => route.includes(i)) && (!sequence || route.length === codes.length + 1);
    return !sequence || labels[next] === codes[route.length - 1];
  };
  return {
    kind: 'route', width, height: width, labels, walls, start: [start], goal, solution, step, portal, keys, codes,
    prompt: magic ? 'Sammle alle Schlüssel und erreiche die Tür.' :
      sequence ? 'Folge dem Geheimcode von der roten Flagge bis ins Ziel.' :
        tunnel ? 'Entdecke den Tunnel und erreiche die Zielflagge.' : 'Finde den Weg von der roten Flagge ins Ziel.',
    rules: tunnel ? 'Tippe ein benachbartes Feld an. Auf einem Portal kannst du zum anderen A springen.' :
      sequence ? 'Tippe auf Nachbarfelder in der Reihenfolge des Codes. Wände bleiben geschlossen.' :
        'Tippe Schritt für Schritt auf benachbarte Felder. Wände versperren den Weg.',
    check: (route) => route.at(-1) === goal && route[0] === start && route.slice(1).every((i, index) => step(route.slice(0, index + 1), i)),
  };
}

function loop(random, level) {
  const width = 3 + Math.floor((level - 1) / 26);
  const count = width ** 2;
  const unit = width + 1;
  const shape = new Set([random(count)]);
  const all = range(count);
  const cellSides = (i) => {
    const corner = i + Math.floor(i / width);
    return [[corner, corner + 1], [corner + 1, corner + unit + 1], [corner + unit, corner + unit + 1], [corner, corner + unit]];
  };
  const outline = () => {
    const edges = new Set();
    for (const i of shape) for (const [a, b] of cellSides(i)) {
      const key = keyFor(a, b);
      if (!edges.delete(key)) edges.add(key);
    }
    return edges;
  };
  function oneLoop(lines) {
    if (!lines.size) return false;
    const adjacent = new Map();
    for (const value of lines) {
      const [a, b] = value.split(':').map(Number);
      adjacent.set(a, [...(adjacent.get(a) ?? []), b]);
      adjacent.set(b, [...(adjacent.get(b) ?? []), a]);
    }
    if ([...adjacent.values()].some((items) => items.length !== 2)) return false;
    const start = adjacent.keys().next().value;
    const seen = new Set();
    const walk = [start];
    for (const i of walk) {
      if (seen.has(i)) continue;
      seen.add(i);
      walk.push(...adjacent.get(i));
    }
    return seen.size === adjacent.size;
  }
  const target = 3 + Math.floor((level - 1) / 8);
  while (shape.size < target) {
    const candidates = new Set([...shape].flatMap((i) => neighbors(i, width)).filter((i) => !shape.has(i)));
    const size = shape.size;
    for (const i of shuffled([...candidates], random)) {
      shape.add(i);
      if (oneLoop(outline())) break;
      shape.delete(i);
    }
    if (shape.size === size) break;
  }
  const solution = Object.fromEntries([...outline()].map((key) => [key, 1]));
  const labels = all.map((i) => cellSides(i).filter(([a, b]) => solution[keyFor(a, b)]).length);
  for (const i of shuffled(all, random).slice(0, Math.floor(level * count / 330))) labels[i] = '';
  const edges = range(unit ** 2).flatMap((a) => neighbors(a, unit).filter((b) => b > a).map((b) => [a, b]));
  return {
    kind: 'edges', topology: 'loop', width, height: width, unit, solution, edges, labels,
    prompt: 'Zeichne eine einzige geschlossene Schleife.',
    rules: 'Tippe auf die Kanten zwischen den Punkten. Jede Zahl gibt an, wie viele ihrer vier Kanten zur Schleife gehören.',
    check: (values) => {
      const lines = new Set(Object.keys(values).filter((key) => values[key]));
      return oneLoop(lines) && labels.every((label, i) => label === '' || label ===
        cellSides(i).filter(([a, b]) => lines.has(keyFor(a, b))).length);
    },
  };
}

function laser(random, level) {
  const width = 5 + Math.floor((level - 1) / 25);
  const board = range(width ** 2);
  const count = 2 + Math.floor((level - 1) / 24);
  const sourceRow = random(width - 1);
  const rows = shuffled(range(width).filter((i) => i !== sourceRow && (count % 2 === 0 || i < width - 1)), random).slice(0, Math.floor(count / 2));
  const cols = shuffled(range(width - 2).map((i) => i + 1), random).slice(0, Math.ceil(count / 2)).sort((a, b) => a - b);
  const source = sourceRow * width;
  let row = sourceRow;
  const mirrors = [];
  const solution = board.map(() => 0);
  for (const [index, col] of cols.entries()) {
    const nextRow = rows[index];
    const a = row * width + col;
    mirrors.push(a);
    if (nextRow === undefined) {
      solution[a] = row < width - 1 ? '╲' : '╱';
      break;
    }
    const b = nextRow * width + col;
    mirrors.push(b);
    solution[a] = solution[b] = nextRow > row ? '╲' : '╱';
    row = nextRow;
  }
  const last = mirrors.at(-1);
  const goal = count % 2 ? (solution[last] === '╲' ? width - 1 : 0) * width + last % width :
    row * width + width - 1;
  const decoys = shuffled(board.filter((i) => i > width && i < (width - 1) * width &&
    i % width !== width - 1 && i % width !== 0 && !mirrors.includes(i) && i !== goal), random)
    .slice(0, Math.floor((level - 1) / 18));
  const slots = new Set([...mirrors, ...decoys]);
  const beam = (values) => {
    const trail = [source];
    let x = 0;
    let y = sourceRow;
    let dx = 1;
    let dy = 0;
    const seen = new Set();
    while (true) {
      x += dx;
      y += dy;
      if (x < 0 || y < 0 || x >= width || y >= width) break;
      const i = y * width + x;
      if (i === goal) return { trail: [...trail, i], hit: true };
      const key = `${i}:${dx}:${dy}`;
      if (seen.has(key)) break;
      seen.add(key);
      trail.push(i);
      if (values[i] === '╲') [dx, dy] = [dy, dx];
      if (values[i] === '╱') [dx, dy] = [-dy, -dx];
    }
    return { trail, hit: false };
  };
  return binaryBoard(solution, width, {
    given: new Set(board.filter((i) => !slots.has(i))),
    labels: board.map((i) => i === source ? '⚡' : i === goal ? '🎯' : slots.has(i) ? '·' : ''),
    palette: ['╱', '╲', 0], tokens: ['', ''], highlight: (values) => beam(values).trail,
    prompt: 'Lenke den Lichtstrahl von der Batterie zur Zielscheibe.',
    rules: 'Wähle einen Spiegel und setze ihn auf ein Feld mit Punkt. Die Spur zeigt dir, wohin das Licht läuft.',
    check: (values) => beam(values).hit,
  });
}

export function linkNodes(links, start) {
  const seen = new Set([start]);
  const queue = [start];
  for (const node of queue) {
    for (const [a, b] of links) {
      const next = a === node ? b : b === node ? a : null;
      if (next !== null && !seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return seen;
}

function bridges(random, level) {
  const width = 5 + Math.floor((level - 1) / 25);
  const spots = range(width).filter((i) => i % 2 === 0);
  const possible = spots.flatMap((row) => spots.map((col) => row * width + col));
  const nodes = [...possible];
  const edgesFor = (nodes) => nodes.flatMap((a) => {
    const right = nodes.find((b) => b > a && Math.floor(b / width) === Math.floor(a / width));
    const below = nodes.find((b) => b > a && b % width === a % width);
    return [right, below].filter((b) => b !== undefined).map((b) => [a, b]);
  });
  const drops = level < 20 ? 2 : 1 + random(spots.length);
  for (const node of shuffled(possible, random).slice(0, drops)) {
    const next = nodes.filter((i) => i !== node);
    if (linkNodes(edgesFor(next), next[0]).size === next.length) nodes.splice(nodes.indexOf(node), 1);
  }
  const edges = edgesFor(nodes);
  function crosses([a, b], [c, d]) {
    const row = (i) => Math.floor(i / width);
    const col = (i) => i % width;
    if (row(a) !== row(b)) return row(c) === row(d) && crosses([c, d], [a, b]);
    return col(c) === col(d) && col(a) < col(c) && col(c) < col(b) && row(c) < row(a) && row(a) < row(d);
  }
  const laid = [];
  const solution = {};
  const tally = (values) => {
    const labels = range(width ** 2).map(() => 0);
    for (const [a, b] of edges) {
      labels[a] += values[keyFor(a, b)] || 0;
      labels[b] += values[keyFor(a, b)] || 0;
    }
    return labels;
  };
  for (const pair of shuffled(edges, random)) {
    if (laid.some((existing) => crosses(pair, existing))) continue;
    const [a, b] = pair;
    if (linkNodes(laid, a).has(b) && random(4) !== 0) continue;
    laid.push(pair);
    solution[keyFor(a, b)] = 1 + random(2);
  }
  // With holes, a crossing may block a spanning tree. Use an intact lattice in that case.
  if (linkNodes(laid, nodes[0]).size !== nodes.length) {
    return rectangularBridges(width, random, edgesFor);
  }
  const target = tally(solution);
  return {
    kind: 'edges', topology: 'bridges', width, height: width, unit: width, nodes, edges, solution, labels: target, maximum: 2,
    prompt: 'Verbinde alle Inseln zu einem Brückennetz.',
    rules: 'Tippe zwischen zwei Inseln für eine Brücke, zweimal für zwei. Die Inselzahlen nennen die nötige Anzahl. Brücken kreuzen sich nie.',
    check: (values) => {
      const current = tally(values);
      const built = edges.filter(([a, b]) => values[keyFor(a, b)]);
      return nodes.every((i) => target[i] === current[i]) && linkNodes(built, nodes[0]).size === nodes.length &&
        !built.some((pair, i) => built.slice(i + 1).some((other) => crosses(pair, other)));
    },
  };
}

function rectangularBridges(width, random, edgesFor) {
  const nodes = range(width ** 2).filter((i) => i % width % 2 === 0 && Math.floor(i / width) % 2 === 0);
  const edges = edgesFor(nodes);
  const solution = Object.fromEntries(edges.map(([a, b]) => [keyFor(a, b), 1 + random(2)]));
  const labels = range(width ** 2).map((i) => edges.reduce((total, [a, b]) => total +
    (a === i || b === i ? solution[keyFor(a, b)] : 0), 0));
  return {
    kind: 'edges', topology: 'bridges', width, height: width, unit: width, nodes, edges, solution, labels, maximum: 2,
    prompt: 'Verbinde alle Inseln zu einem Brückennetz.',
    rules: 'Tippe zwischen zwei Inseln für eine Brücke, zweimal für zwei. Die Inselzahlen nennen die nötige Anzahl.',
    check: (values) => nodes.every((i) => edges.reduce((total, [a, b]) => total +
      (a === i || b === i ? values[keyFor(a, b)] || 0 : 0), 0) === labels[i]) &&
      linkNodes(edges.filter(([a, b]) => values[keyFor(a, b)]), nodes[0]).size === nodes.length,
  };
}

export const pathGames = {
  'kreativ-labyrinth': maze, 'magisches-labyrinth': maze, tunnel: maze, 'richtiger-weg': maze,
  slitherlink: loop, laserstrahl: laser, brueckenbau: bridges,
};
