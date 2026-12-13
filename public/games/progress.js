import { games } from './catalog.js';
import { maxLevel } from './puzzles.js';

const prefix = 'shragavi-knobelland-v1:';
const preference = prefix + 'saving';
const scores = new Map();
const known = new Set(games.map(({ id }) => id));
let enabled = false;

function clean(record) {
  return Object.fromEntries(Object.entries(record || {}).filter(([key, stars]) =>
    /^(?:[1-9][0-9]?|100)$/.test(key) && Number.isInteger(stars) && stars >= 1 && stars <= 3));
}

function read(id) {
  const raw = localStorage.getItem(prefix + id);
  try {
    return clean(JSON.parse(raw || '{}'));
  } catch {
    return {};
  }
}

function merge(a, b) {
  return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])]
    .map((level) => [level, Math.max(a[level] || 0, b[level] || 0)]));
}

try {
  enabled = localStorage.getItem(preference) === 'on';
  if (enabled) for (const { id } of games) scores.set(id, read(id));
} catch {
  enabled = false;
}

export const savingEnabled = () => enabled;
export const resultsFor = (id) => scores.get(id) || {};
export const scoreFor = (id) => Object.values(resultsFor(id)).reduce((total, stars) => total + stars, 0);
export const completed = (id) => Object.keys(resultsFor(id)).length;
export function openLevel(id) {
  let level = 1;
  const results = resultsFor(id);
  while (results[level] && level < maxLevel) level++;
  return level;
}

export function win(id, level, stars) {
  scores.set(id, merge(resultsFor(id), { [level]: stars }));
  if (!enabled) return;
  const persist = () => {
    try {
      if (!enabled || localStorage.getItem(preference) !== 'on') return;
      const best = merge(read(id), resultsFor(id));
      localStorage.setItem(prefix + id, JSON.stringify(best));
      scores.set(id, best);
    } catch {
      enabled = false;
      window.dispatchEvent(new Event('arcade-progress'));
    }
  };
  if (navigator.locks) void navigator.locks.request(prefix + 'progress', persist);
  else persist();
}

export function setSaving(value) {
  try {
    if (value) {
      for (const { id } of games) {
        const saved = merge(read(id), resultsFor(id));
        if (!Object.keys(saved).length) continue;
        localStorage.setItem(prefix + id, JSON.stringify(saved));
        scores.set(id, saved);
      }
      localStorage.setItem(preference, 'on');
    } else {
      localStorage.removeItem(preference);
      for (const { id } of games) localStorage.removeItem(prefix + id);
    }
    enabled = value;
    return true;
  } catch {
    enabled = false;
    return false;
  }
}

export function clearProgress() {
  const removed = setSaving(false);
  if (removed) scores.clear();
  return removed;
}

window.addEventListener('storage', (event) => {
  if (event.key === null || (event.key === preference && event.newValue !== 'on' && enabled)) {
    enabled = false;
    scores.clear();
  } else if (event.key === preference && event.newValue === 'on') {
    // Opt-in belongs to the tab that chose it. Other tabs can keep playing in memory.
    return;
  } else if (enabled && event.key?.startsWith(prefix)) {
    const id = event.key.slice(prefix.length);
    if (!known.has(id)) return;
    try {
      scores.set(id, event.newValue ? merge(read(id), resultsFor(id)) : {});
    } catch { enabled = false; }
  } else {
    return;
  }
  window.dispatchEvent(new Event('arcade-progress'));
});
