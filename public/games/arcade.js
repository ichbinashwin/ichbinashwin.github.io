import { categories, games } from './catalog.js';
import { printBoard } from './boards.js';
import { makePuzzle, maxLevel } from './puzzles.js';
import { keyFor, lineBetween, range } from './puzzle-kit.js';
import { clearProgress, completed, openLevel, resultsFor, savingEnabled, scoreFor, setSaving, win } from './progress.js';

const byId = (id) => document.getElementById(id);
const catalog = byId('catalog');
const player = byId('player');
const privacy = byId('privacy');
const known = new Map(games.map((game) => [game.id, game]));
const number = new Intl.NumberFormat('de-DE');
let active = null;
let filter = 'all';
let lastCatalogTop = 0;
let fromCard = null;

const categoryLabel = (game) => categories[game.category];
const difficulty = (level) => level < 26 ? 'Einstieg' : level < 66 ? 'Knifflig' : 'Meisterstück';
const currentLevel = (id) => completed(id) === maxLevel ? 'Alle Level geschafft' : `Level ${openLevel(id)} / ${maxLevel}`;
const stars = (amount) => '★'.repeat(amount) + '☆'.repeat(3 - amount);

function renderCatalog() {
  const query = byId('game-search').value.trim().toLocaleLowerCase('de');
  const view = games.filter((game) => (filter === 'all' || game.category === filter) &&
    [game.title, game.description, categoryLabel(game)].some((value) => value.toLocaleLowerCase('de').includes(query)));
  const total = games.reduce((sum, game) => sum + scoreFor(game.id), 0);
  byId('total-score').innerHTML = `<span aria-hidden="true">★</span> ${number.format(total)} Sterne`;
  byId('catalog-count').textContent = view.length === 1 ? '1 Spiel' : `${view.length} Spiele`;
  byId('game-cards').innerHTML = view.map((game) => `<a class="game-card theme-${game.category}" href="#${game.id}" data-game="${game.id}">
      <div class="card-art"><span class="art-pattern" aria-hidden="true"></span><span class="game-icon" aria-hidden="true">${game.icon}</span>
      <span class="card-category">${categoryLabel(game)}</span><span class="play-icon" aria-hidden="true">↗</span></div>
      <div class="card-copy"><h3>${game.title}</h3><p>${game.description}</p>
      <div class="card-progress"><span>${currentLevel(game.id)}</span><span class="card-stars"><span aria-hidden="true">★</span> ${scoreFor(game.id)}</span></div>
      <progress max="${maxLevel}" value="${completed(game.id)}" aria-label="Geschaffte Level"></progress></div>
    </a>`).join('') || '<p class="empty">Kein Spiel gefunden. Probiere einen anderen Suchbegriff.</p>';
}

byId('categories').innerHTML = Object.entries(categories).map(([id, label]) =>
  `<button type="button" class="filter" data-filter="${id}" aria-pressed="${filter === id}">${label}</button>`).join('');
byId('categories').addEventListener('click', (event) => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  filter = button.dataset.filter;
  for (const option of byId('categories').children) option.setAttribute('aria-pressed', String(option === button));
  renderCatalog();
});
byId('game-search').addEventListener('input', renderCatalog);
byId('game-cards').addEventListener('click', (event) => {
  const link = event.target.closest('[data-game]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  lastCatalogTop = scrollY;
  fromCard = link.dataset.game;
});

function initialValues(puzzle) {
  if (puzzle.start) return structuredClone(puzzle.start);
  if (['word', 'edges'].includes(puzzle.kind)) return {};
  return [];
}

function start(game, level) {
  const puzzle = makePuzzle(game.id, level);
  active = { game, level, puzzle, values: initialValues(puzzle), brush: puzzle.palette?.[0], selected: null,
    history: [], hints: 0, round: 0, outcome: 0 };
  const path = game.id;
  const previous = resultsFor(path)[level] || 0;
  player.innerHTML = `<a class="back-link" href="#">← Alle Spiele</a>
    <section class="play-banner theme-${game.category}" aria-labelledby="game-title">
      <span class="banner-icon" aria-hidden="true">${game.icon}</span>
      <div><p>${categoryLabel(game)}</p><h1 id="game-title" tabindex="-1">${game.title}</h1></div>
      <div class="banner-score" id="game-score"></div>
    </section>
    <div class="play-layout">
      <section class="play-card" aria-label="Rätsel">
        <div class="play-meta"><span class="level-pill">Level ${level} / ${maxLevel}</span><span class="difficulty">${difficulty(level)}</span></div>
        ${puzzle.kind === 'choice' ? '' : `<h2 class="instructions">${puzzle.prompt}</h2>`}
        ${puzzle.rules ? `<p class="rules">${puzzle.rules}</p>` : ''}
        <div class="play-board" id="play-board"></div>
        <div class="feedback" id="feedback" role="status" aria-live="polite"></div>
        <div class="play-actions" id="play-actions">
          ${['choice', 'rounds'].includes(puzzle.kind) ? '' : '<button type="button" class="button button-dark" data-action="check">Prüfen <span aria-hidden="true">✓</span></button>'}
          <button type="button" class="button button-outline" data-action="hint">Tipp</button>
          ${['choice','rounds'].includes(puzzle.kind) ? '' : '<button type="button" class="button button-outline" data-action="undo" disabled>Rückgängig</button>'}
        </div>
      </section>
      <aside class="journey" aria-labelledby="journey-heading">
        <div class="journey-header"><h2 id="journey-heading">Dein Levelpfad</h2><p id="journey-count"></p></div>
        <progress id="journey-progress" max="${maxLevel}" value="${completed(path)}" aria-label="Geschaffte Level"></progress>
        <p class="best-result" id="best-result">${previous ? `Dein Bestwert <strong>${stars(previous)}</strong>` : 'Schaffe das Rätsel, um weiterzukommen.'}</p>
        <div class="levels" id="level-list" aria-label="Level wählen"></div>
      </aside>
    </div>`;
  refreshBoard();
  refreshProgress();
}

function levelHref(id, level) {
  return `#${id}/${level}`;
}

function refreshProgress() {
  if (!active) return;
  const { game, level } = active;
  const id = game.id;
  const done = completed(id);
  const open = openLevel(id);
  const results = resultsFor(id);
  const best = results[level] || 0;
  byId('game-score').innerHTML = `<span aria-hidden="true">★</span><strong>${scoreFor(id)}</strong><small>Sterne</small>`;
  byId('journey-count').textContent = `${done} von ${maxLevel} geschafft`;
  byId('journey-progress').value = done;
  byId('best-result').innerHTML = best ? `Dein Bestwert <strong aria-label="${best} von 3 Sternen">${stars(best)}</strong>` :
    'Schaffe das Rätsel, um weiterzukommen.';
  byId('level-list').innerHTML = range(maxLevel).map((i) => {
    const n = i + 1;
    const current = n === level;
    const won = results[n];
    const className = `level-link ${won ? 'won' : ''} ${current ? 'current' : ''}`;
    const label = `Level ${n}${n > open ? ', gesperrt' : won ? ', ' + won + ' Sterne' : ''}`;
    return n <= open
      ? `<a class="${className}" href="${levelHref(id, n)}" aria-label="${label}" ${current ? 'aria-current="step"' : ''}>${n}</a>`
      : `<span class="${className} locked" aria-label="${label}">${n}</span>`;
  }).join('');
  const list = byId('level-list');
  const current = list.querySelector('.current');
  if (current) list.scrollTop = Math.max(0, current.offsetTop - list.offsetTop - list.clientHeight / 2);
}

function refreshBoard(focus = null) {
  const target = byId('play-board');
  const { puzzle, outcome, history } = active;
  target.innerHTML = printBoard(puzzle, active);
  target.inert = Boolean(outcome);
  const undo = player.querySelector('[data-action="undo"]');
  if (undo) undo.disabled = !history.length;
  if (focus && !outcome) {
    const item = target.querySelector(focus);
    (item && !item.disabled ? item : target.querySelector('button:not(:disabled)'))?.focus({ preventScroll: true });
  }
}

function say(text, tone = '') {
  const status = byId('feedback');
  status.dataset.tone = tone;
  status.textContent = text;
}

function remember() {
  const { values, selected, history } = active;
  history.push({ values: structuredClone(values), selected });
}

function victory() {
  const { game, level, hints, outcome } = active;
  if (outcome) return;
  const amount = Math.max(1, 3 - hints);
  active.outcome = amount;
  win(game.id, level, amount);
  refreshProgress();
  refreshBoard();
  const status = byId('feedback');
  status.dataset.tone = 'win';
  status.innerHTML = `<span class="win-stars" aria-label="${amount} von 3 Sternen">${stars(amount)}</span><strong>${level === maxLevel ? 'Level 100 geschafft!' : 'Geschafft!'}</strong>`;
  byId('play-actions').innerHTML = `${level < maxLevel ? `<a class="button button-dark" href="${levelHref(game.id, level + 1)}">Nächstes Level →</a>` :
    '<a class="button button-dark" href="#">Alle Spiele</a>'}
    <button class="button button-outline" type="button" data-action="replay">Nochmal spielen</button>
    ${savingEnabled() ? '' : '<button class="quiet-action" type="button" data-action="privacy">Fortschritt speichern</button>'}`;
  byId('play-actions').querySelector('a').focus({ preventScroll: true });
}

function check() {
  if (active.puzzle.check(active.values)) victory();
  else say('Fast! Schau nochmal auf die Hinweise oder hol dir einen Tipp.', 'try');
}

function useHint() {
  const state = active;
  const { puzzle } = state;
  if (puzzle.kind === 'choice' || puzzle.kind === 'rounds') {
    const question = puzzle.kind === 'choice' ? puzzle : puzzle.questions[state.round];
    const reuse = state.hintRound === state.round;
    state.hintRound = state.round;
    state.hints++;
    say(reuse ? `Die gesuchte Antwort ist ${question.solution}.` : question.hint, 'hint');
    return;
  }
  if (puzzle.check(state.values)) {
    check();
    return;
  }
  remember();
  state.hints++;
  let message = 'Ein richtiger Zug ist eingetragen.';
  if (puzzle.kind === 'word') {
    const next = puzzle.solution.find(({ word }) => !state.values[word]);
    state.values[next.word] = next.cells;
    message = `Gefunden: ${next.word}.`;
  } else if (puzzle.kind === 'anagram') {
    const at = [...puzzle.solution].findIndex((letter, i) => puzzle.tiles[state.values[i]] !== letter);
    const correct = state.values.slice(0, at);
    const next = puzzle.tiles.findIndex((letter, i) => letter === puzzle.solution[at] && !correct.includes(i));
    state.values = [...correct, next];
  } else if (puzzle.kind === 'route') {
    const wrong = state.values.findIndex((value, i) => value !== puzzle.solution[i]);
    state.values = puzzle.solution.slice(0, (wrong >= 0 ? wrong : state.values.length) + 1);
  } else if (puzzle.kind === 'edges') {
    const desired = puzzle.edges.find(([a, b]) => {
      const key = keyFor(a, b);
      return (state.values[key] || 0) !== (puzzle.solution[key] || 0);
    });
    const key = keyFor(...desired);
    if (puzzle.solution[key]) {
      if (puzzle.topology === 'domino') {
        for (const adjacent of Object.keys(state.values)) {
          if (adjacent.split(':').some((i) => desired.includes(Number(i)))) delete state.values[adjacent];
        }
      }
      state.values[key] = puzzle.solution[key];
    } else delete state.values[key];
  } else {
    const at = puzzle.solution.findIndex((value, i) => value !== state.values[i]);
    if (puzzle.kind === 'swap') {
      const other = state.values.findIndex((value, i) => value === puzzle.solution[at] && value !== puzzle.solution[i]);
      [state.values[at], state.values[other]] = [state.values[other], state.values[at]];
    } else state.values[at] = puzzle.solution[at];
  }
  state.selected = null;
  refreshBoard();
  say(message, 'hint');
}

function tapCell(i) {
  const state = active;
  const { puzzle } = state;
  if (puzzle.kind === 'route') {
    if (state.values.at(-2) === i && !puzzle.keys.includes(state.values.at(-1))) {
      remember();
      state.values.pop();
    } else if (puzzle.step(state.values, i)) {
      remember();
      state.values.push(i);
    } else return 'Tippe auf ein erreichbares Nachbarfeld.';
  } else if (puzzle.kind === 'word') {
    if (state.selected === null || state.selected === i) {
      state.selected = state.selected === i ? null : i;
      return '';
    }
    const cells = lineBetween(state.selected, i, puzzle.width);
    const text = cells.map((cell) => puzzle.labels[cell]).join('');
    const word = puzzle.solution.find((item) => item.word === text && !state.values[text]);
    if (word) {
      remember();
      state.values[text] = cells;
    }
    state.selected = null;
    return word ? `Gefunden: ${text}.` : 'Wähle den ersten und letzten Buchstaben eines neuen Wortes.';
  } else if (puzzle.kind === 'swap') {
    if (state.selected !== null && state.selected !== i) {
      remember();
      const a = state.selected;
      [state.values[a], state.values[i]] = [state.values[i], state.values[a]];
      state.selected = null;
    } else state.selected = state.selected === i ? null : i;
  } else {
    remember();
    state.values[i] = puzzle.palette ? state.brush : Number(!state.values[i]);
  }
  return '';
}

function tapEdge(key) {
  const { puzzle, values } = active;
  if (puzzle.fixed?.has(key)) return 'Dieser Stein liegt schon fest.';
  remember();
  const result = ((values[key] || 0) + 1) % ((puzzle.maximum || 1) + 1);
  if (result) {
    if (puzzle.topology === 'domino') {
      const endpoints = key.split(':');
      const conflicts = Object.keys(values).filter((other) => other.split(':').some((i) => endpoints.includes(i)));
      if (conflicts.some((other) => puzzle.fixed.has(other))) {
        active.history.pop();
        return 'Ein Feld gehört schon zu einem festen Stein.';
      }
      for (const other of conflicts) delete values[other];
    }
    values[key] = result;
  } else delete values[key];
  return '';
}

function tapNode(node) {
  const first = active.selected;
  if (first === null || first === node) {
    active.selected = first === node ? null : node;
    return '';
  }
  const key = keyFor(first, node);
  active.selected = null;
  if (!active.puzzle.edges.some(([a, b]) => keyFor(a, b) === key)) return 'Wähle zwei direkt benachbarte Felder.';
  return tapEdge(key);
}

player.addEventListener('click', (event) => {
  const action = event.target.closest('button');
  if (!action || !active) return;
  const { game, level, puzzle } = active;
  if (action.dataset.action === 'privacy') return openPrivacy();
  if (action.dataset.action === 'replay') {
    start(game, level);
    byId('game-title').focus({ preventScroll: true });
    return;
  }
  if (active.outcome) return;
  if (action.dataset.action === 'check') return check();
  if (action.dataset.action === 'hint') return useHint();
  if (action.dataset.action === 'undo') {
    Object.assign(active, active.history.pop(), { selected: null });
    say('Der letzte Zug ist rückgängig.');
    refreshBoard();
    if (action.disabled) player.querySelector('[data-action="hint"]').focus();
    return;
  }
  if (action.dataset.choice !== undefined) {
    const question = puzzle.kind === 'rounds' ? puzzle.questions[active.round] : puzzle;
    const answer = question.options[Number(action.dataset.choice)];
    if (!question.check(answer)) return say('Versuch es nochmal. Du kannst einen Tipp holen.', 'try');
    if (puzzle.kind === 'choice') return victory();
    active.values.push(answer);
    if (puzzle.check(active.values)) return victory();
    active.round++;
    refreshBoard('[data-choice="0"]');
    say('Richtig! Knüpfe weiter.');
    return;
  }
  let message = '';
  let focus = null;
  for (const [attribute, value] of Object.entries(action.dataset)) {
    focus = `[data-${attribute.replace(/[A-Z]/g, (char) => '-' + char.toLowerCase())}="${value}"]`;
    if (attribute === 'cell') message = tapCell(Number(value));
    if (attribute === 'node') message = tapNode(Number(value));
    if (attribute === 'edge') message = tapEdge(value);
    if (attribute === 'palette') active.brush = puzzle.palette.concat(null)[Number(value)];
    if (attribute === 'letter' || attribute === 'letterRemove') {
      remember();
      if (attribute === 'letter') active.values.push(Number(value));
      else active.values.splice(Number(value), 1);
    }
  }
  refreshBoard(focus);
  say(message);
  if ((puzzle.kind === 'route' || puzzle.kind === 'word') && puzzle.check(active.values)) victory();
});

function navigate(initial = false) {
  const parts = location.hash.slice(1).split('/');
  const game = known.get(parts[0]);
  if (!game) {
    catalog.hidden = false;
    player.hidden = true;
    active = null;
    renderCatalog();
    if (parts[0] === 'spiele') {
      byId('spiele').scrollIntoView();
      byId('spiele').focus({ preventScroll: true });
    } else if (parts[0] === 'main') {
      return;
    } else if (!initial) {
      const card = fromCard && catalog.querySelector(`[data-game="${fromCard}"]`);
      scrollTo(0, lastCatalogTop);
      (card || byId('spiele')).focus({ preventScroll: true });
    }
    document.title = 'Knobelland · Shragavi';
    return;
  }
  catalog.hidden = true;
  player.hidden = false;
  const requested = /^\d+$/.test(parts[1] ?? '') ? Number(parts[1]) : openLevel(game.id);
  const level = Math.min(Math.max(1, requested), openLevel(game.id));
  start(game, level);
  document.title = `${game.title} · Knobelland`;
  scrollTo(0, 0);
  byId('game-title').focus({ preventScroll: true });
  if (requested > level) say('Dieses Level wartet noch auf dich. Spiele zuerst hier weiter.', 'hint');
}

function updatePrivacy(note = '') {
  byId('privacy-status').textContent = note || (savingEnabled() ?
    'Das Speichern ist in diesem Browser eingeschaltet.' : 'Das Speichern ist aus. Du spielst in diesem Tab.');
}

function openPrivacy() {
  byId('delete-confirmation').hidden = true;
  updatePrivacy();
  if (!privacy.open) privacy.showModal();
}

byId('privacy-open').addEventListener('click', openPrivacy);
byId('saving-shortcut').addEventListener('click', openPrivacy);
byId('save-progress').addEventListener('click', () => {
  updatePrivacy(setSaving(true) ? 'Deine Sterne werden jetzt in diesem Browser gespeichert.' :
    'Der Browser blockiert das Speichern. Du kannst in diesem Tab weiterspielen.');
  if (active) refreshProgress(); else renderCatalog();
});
byId('session-progress').addEventListener('click', () => {
  updatePrivacy(setSaving(false) ? 'Speichern ist aus. Deine Sterne bleiben bis zum Schließen in diesem Tab.' :
    'Der Browser blockiert den Zugriff auf den Speicher. Du kannst in diesem Tab weiterspielen.');
});
byId('delete-progress').addEventListener('click', () => {
  byId('delete-confirmation').hidden = false;
  byId('cancel-delete').focus();
});
byId('cancel-delete').addEventListener('click', () => {
  byId('delete-confirmation').hidden = true;
  byId('delete-progress').focus();
});
byId('confirm-delete').addEventListener('click', () => {
  byId('delete-confirmation').hidden = true;
  const removed = clearProgress();
  updatePrivacy(removed ? 'Dein Fortschritt wurde gelöscht.' : 'Der gespeicherte Fortschritt konnte nicht gelöscht werden.');
  byId('delete-progress').focus();
  if (removed) navigate(true);
});

window.addEventListener('arcade-progress', () => {
  if (privacy.open) updatePrivacy();
  if (active && active.level <= openLevel(active.game.id)) refreshProgress();
  else if (active) navigate(true);
  else renderCatalog();
});
window.addEventListener('hashchange', () => navigate());
navigate(true);
