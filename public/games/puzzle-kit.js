export const range = (n) => Array.from({ length: n }, (_, index) => index);
export const sum = (values) => values.reduce((total, value) => total + Number(value), 0);
export const equal = (first, second) => first.length === second.length && first.every((value, i) => value === second[i]);
export const unique = (values) => new Set(values).size === values.length;
export const keyFor = (a, b) => a < b ? `${a}:${b}` : `${b}:${a}`;
export const digits = (n) => range(n).map((i) => i + 1);

export function randomFor(id, level) {
  let state = 2166136261;
  for (const char of `${id}/${level}`) {
    state = Math.imul(state ^ char.charCodeAt(0), 16777619) >>> 0;
  }
  return (n) => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return Math.floor(((value ^ (value >>> 14)) >>> 0) / 4294967296 * n);
  };
}

export function shuffled(values, random) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function axes(width, height = width) {
  return [
    range(height).map((row) => range(width).map((col) => row * width + col)),
    range(width).map((col) => range(height).map((row) => row * width + col)),
  ];
}

export function neighbors(index, width, height = width, diagonals = false) {
  const x = index % width;
  const y = Math.floor(index / width);
  const offsets = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  if (diagonals) offsets.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
  return offsets.map(([dx, dy]) => [x + dx, y + dy])
    .filter(([col, row]) => col >= 0 && col < width && row >= 0 && row < height)
    .map(([col, row]) => col + row * width);
}

export function connected(nodes, adjacent) {
  if (!nodes.length) return false;
  const allowed = new Set(nodes);
  const seen = new Set([nodes[0]]);
  const queue = [nodes[0]];
  for (const node of queue) {
    for (const next of adjacent(node)) {
      if (!seen.has(next) && allowed.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return seen.size === allowed.size;
}

export function clueBoard(solution, width, given, options) {
  return {
    kind: 'grid', width, height: solution.length / width, solution,
    start: solution.map((value, i) => given.has(i) ? value : null),
    given, check: (values) => equal(values, solution), ...options,
  };
}

export function binaryBoard(solution, width, options) {
  return {
    ...clueBoard(solution, width, new Set(), options),
    start: solution.map(() => 0), ...options,
  };
}

export function choice(random, prompt, answer, candidates, hint) {
  const options = shuffled([...new Set([String(answer), ...candidates.map(String)])].slice(0, 4), random);
  return { kind: 'choice', prompt, options, solution: String(answer), hint, check: (value) => value === String(answer) };
}

export function counts(values, width, mark = 1) {
  const [rows, cols] = axes(width, values.length / width);
  const count = (line) => line.filter((i) => values[i] === mark).length;
  return { left: rows.map(count), top: cols.map(count) };
}

export function lineBetween(a, b, width) {
  const dx = (b % width) - (a % width);
  const dy = Math.floor(b / width) - Math.floor(a / width);
  if (dx !== 0 && dy !== 0 && Math.abs(dx) !== Math.abs(dy)) return [];
  return range(Math.max(Math.abs(dx), Math.abs(dy)) + 1)
    .map((i) => a + i * (Math.sign(dx) + width * Math.sign(dy)));
}
