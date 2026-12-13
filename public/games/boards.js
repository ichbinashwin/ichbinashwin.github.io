import { keyFor, range } from './puzzle-kit.js';

const escapeText = (value) => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const place = (col, row) => `grid-column:${col};grid-row:${row}`;
const tag = (text) => `<span class="mini-tag">${escapeText(text)}</span>`;

function grid(puzzle, state) {
  const { width, height, clues, given, labels, marks, tokens, regions, kind } = puzzle;
  const isRoute = kind === 'route';
  const isWord = kind === 'word';
  const isSwap = kind === 'swap';
  const hasClue = (side) => Number(Boolean(clues?.[side]));
  const offsetX = 1 + hasClue('left');
  const offsetY = 1 + hasClue('top');
  const columns = width + hasClue('left') + hasClue('right');
  const rows = height + hasClue('top') + hasClue('bottom');
  const hint = `<div class="puzzle-grid ${isRoute ? 'maze-grid' : ''} ${puzzle.stackedClues ? 'stacked-clues' : ''}" style="--columns:${columns};--rows:${rows};--width:${width}">`;
  const clueTiles = Object.entries(clues ?? {}).map(([side, values]) => values.map((value, i) => {
    const horizontal = side === 'top' || side === 'bottom';
    const col = horizontal ? i + offsetX : side === 'left' ? 1 : columns;
    const row = horizontal ? side === 'top' ? 1 : rows : i + offsetY;
    return `<span class="clue clue-${side}" style="${place(col, row)}">${escapeText(value)}</span>`;
  }).join('')).join('');
  const wordCells = isWord ? new Set(Object.values(state.values).flat()) : null;
  const highlighted = puzzle.highlight?.(state.values) ?? [];
  const cells = range(width * height).map((i) => {
    const x = i % width;
    const y = Math.floor(i / width);
    const value = isRoute || isWord ? null : state.values[i];
    const label = labels?.[i];
    const cellMark = marks?.[i];
    const locked = given?.has(i);
    const selected = isWord || isSwap ? state.selected === i : isRoute && state.values.at(-1) === i;
    const marked = isWord ? wordCells.has(i) : isRoute ? state.values.includes(i) : tokens && value === 1;
    const token = tokens?.[value];
    const text = isRoute || isWord ? label : token ?? value;
    const wall = isRoute ? puzzle.walls[i] : [];
    const region = regions?.[i];
    const colors = region >= 0 ? region % 8 : isSwap ? puzzle.symbols.indexOf(value) : -1;
    const borders = region >= 0 ? [
      x > 0 && regions[i - 1] !== region && 'region-left',
      y > 0 && regions[i - width] !== region && 'region-top',
      x < width - 1 && regions[i + 1] !== region && 'region-right',
      y < height - 1 && regions[i + width] !== region && 'region-bottom',
    ].filter(Boolean) : [];
    const classes = ['cell', ...borders, locked && 'given', selected && 'selected', marked && 'marked',
      highlighted.includes(i) && 'lit', colors >= 0 && `tint-${colors}`, label && tokens && marked && 'has-label',
      x === 0 || wall.includes(i - 1) ? 'wall-left' : '', x === width - 1 || wall.includes(i + 1) ? 'wall-right' : '',
      y === 0 || wall.includes(i - width) ? 'wall-top' : '', y === height - 1 || wall.includes(i + width) ? 'wall-bottom' : '',
    ].filter(Boolean).join(' ');
    const face = isRoute || isWord ? escapeText(text) : [
      escapeText(label && !marked ? label : text), label && marked && token ? `<small>${escapeText(label)}</small>` : '',
      label && marked && !token && !text ? escapeText(label) : '',
    ].join('');
    const description = `Zeile ${y + 1}, Spalte ${x + 1}${label ? ', ' + label : ''}${cellMark ? ', ' + cellMark : ''}${region >= 0 ? ', Gebiet ' + (region + 1) : ''}${text && text !== label ? ', ' + text : ''}`;
    return `<button class="${classes}" style="${place(x + offsetX, y + offsetY)}" type="button" data-cell="${i}" aria-label="${escapeText(description)}" aria-pressed="${Boolean(selected || marked)}" ${locked ? 'disabled' : ''}>${face}${cellMark ? `<small class="cell-mark">${escapeText(cellMark)}</small>` : ''}</button>`;
  }).join('');
  const outside = [
    isWord ? `<div class="tags">${puzzle.solution.map(({ word }) =>
      `<span class="mini-tag ${state.values[word] ? 'found' : ''}">${state.values[word] ? '✓ ' : ''}${word}</span>`).join('')}</div>` : '',
    isRoute && puzzle.codes.length ? `<div class="code-strip" aria-label="Geheimcode">${puzzle.codes.map((symbol, i) =>
      `<span class="mini-tag ${i < state.values.length - 1 ? 'found' : ''}">${symbol}</span>`).join('')}</div>` : '',
    isRoute && puzzle.keys.length ? `<p class="tally">🔑 ${puzzle.keys.filter((i) => state.values.includes(i)).length} / ${puzzle.keys.length}</p>` : '',
    isSwap ? `<div class="preview"><span>Vorbild</span><div class="preview-grid" style="--width:${width}" aria-label="Vorbild">${puzzle.solution.map((value) =>
      `<span class="tint-${puzzle.symbols.indexOf(value)}">${value}</span>`).join('')}</div></div>` : '',
  ].join('');
  const palette = puzzle.palette ? `<div class="palette" aria-label="Spielsteine">${[...puzzle.palette, ...(puzzle.palette.includes(0) ? [] : [null])].map((value, i) => {
    const actual = value === null ? 'Radierer' : value === 0 ? 'Leer' : value;
    return `<button type="button" class="tile" data-palette="${i}" aria-pressed="${state.brush === value}" aria-label="${actual}">${value == null || value === 0 ? '⌫' : value}</button>`;
  }).join('')}</div>` : '';
  return outside + hint + clueTiles + cells + '</div>' + palette +
    (puzzle.tally ? `<p class="tally" aria-live="polite">${escapeText(puzzle.tally(state.values))}</p>` : '');
}

function printEdges(puzzle, state) {
  const { width, height, topology, unit, nodes, labels, edges, fixed } = puzzle;
  const loop = topology === 'loop';
  const bridge = topology === 'bridges';
  const countX = loop ? width : width - 1;
  const countY = loop ? height : height - 1;
  const x = (n) => (n % unit / countX) * 100;
  const y = (n) => (Math.floor(n / unit) / countY) * 100;
  const mark = (left, top) => `left:${left}%;top:${top}%`;
  const drawn = edges.map(([a, b]) => {
    const key = keyFor(a, b);
    const count = state.values[key] ?? 0;
    const horizontal = y(a) === y(b);
    const midpoint = mark((x(a) + x(b)) / 2, (y(a) + y(b)) / 2);
    const extent = Math.abs(horizontal ? x(a) - x(b) : y(a) - y(b));
    const className = `segment ${horizontal ? 'horizontal' : 'vertical'} ${count === 2 ? 'double' : count ? 'drawn' : ''} ${fixed?.has(key) ? 'fixed' : ''}`;
    const style = `${midpoint};--extent:${extent}%`;
    const coordinate = `Zeile ${Math.floor(a / unit) + 1}, Spalte ${a % unit + 1}`;
    return loop ? `<button class="${className}" type="button" style="${style}" data-edge="${key}" aria-label="${coordinate}, Kante ${horizontal ? 'rechts' : 'unten'}" aria-pressed="${Boolean(count)}"></button>`
      : count ? `<span class="${className}" style="${style}" aria-hidden="true"></span>` : '';
  }).join('');
  const dots = loop ? range(unit ** 2).map((i) => `<span class="dot" style="${mark(x(i), y(i))}" aria-hidden="true"></span>`).join('') :
    nodes.map((i) => {
      const connected = Object.entries(state.values).some(([edge, value]) => value && edge.split(':').map(Number).includes(i));
      return `<button class="edge-node ${state.selected === i ? 'selected' : ''} ${connected ? 'linked' : ''}" type="button" style="${mark(x(i), y(i))}" data-node="${i}" aria-label="Zeile ${Math.floor(i / unit) + 1}, Spalte ${i % unit + 1}${labels[i] === '' ? '' : ', ' + labels[i]}" aria-pressed="${state.selected === i}">${escapeText(labels[i])}</button>`;
    }).join('');
  const numbers = loop ? labels.map((value, i) => `<span class="loop-number" style="${mark((i % width + 0.5) / width * 100, (Math.floor(i / width) + 0.5) / height * 100)}">${escapeText(value)}</span>`).join('') : '';
  return `${puzzle.pieces ? `<div class="tags" aria-label="Gesuchte Dominosteine">${puzzle.pieces.map(tag).join('')}</div>` : ''}
    <div class="edge-board ${topology}" style="--x:${countX};--y:${countY}" role="group" aria-label="${loop ? 'Schleifenbrett' : bridge ? 'Inseln' : 'Domino-Felder'}">${numbers}${drawn}${dots}</div>`;
}

export function printBoard(puzzle, state) {
  if (['grid', 'route', 'word', 'swap'].includes(puzzle.kind)) return grid(puzzle, state);
  if (puzzle.kind === 'edges') return printEdges(puzzle, state);
  if (puzzle.kind === 'anagram') return `
    <div class="letter-answer" aria-label="Lösungswort">${range(puzzle.tiles.length).map((_, i) => {
      const index = state.values[i];
      return `<button type="button" class="tile answer-tile" data-letter-remove="${i}" ${index === undefined ? 'disabled' : ''} aria-label="${index === undefined ? 'Buchstabe ' + (i + 1) + ' frei' : puzzle.tiles[index] + ' zurücklegen'}">${puzzle.tiles[index] ?? ''}</button>`;
    }).join('')}</div>
    <div class="palette" aria-label="Buchstaben">${puzzle.tiles.map((letter, i) =>
      `<button type="button" class="tile letter-tile" data-letter="${i}" ${state.values.includes(i) ? 'disabled' : ''}>${letter}</button>`).join('')}</div>`;
  const question = puzzle.kind === 'rounds' ? puzzle.questions[state.round] : puzzle;
  if (!question) return '';
  const [title, ...clues] = question.prompt.split('\n');
  return `${puzzle.kind === 'rounds' ? `<p class="tally">Wort ${state.round + 1} von ${puzzle.questions.length}</p>` : ''}
    <h3 class="question">${escapeText(title)}</h3>
    ${clues.length ? `<ul class="clue-list">${clues.map((clue) => '<li>' + escapeText(clue) + '</li>').join('')}</ul>` : ''}
    <div class="choices">${question.options.map((value, i) =>
      `<button class="choice" type="button" data-choice="${i}">${escapeText(value)}</button>`).join('')}</div>`;
}
