import { choice, lineBetween, range, shuffled } from './puzzle-kit.js';

const banks = [
  ['Hase', 'Eule', 'Igel', 'Otter', 'Panda', 'Affe', 'Fisch', 'Zebra', 'Biber', 'Koala', 'Lama', 'Rabe',
    'Maus', 'Tiger', 'Katze', 'Hund', 'Ente', 'Wolf', 'Pferd', 'Schwan', 'Kuh', 'Fuchs', 'Biene',
    'Krabbe', 'Delfin', 'Pinguin', 'Kamel', 'Libelle', 'Wespe', 'Wurm'],
  ['Apfel', 'Birne', 'Banane', 'Kiwi', 'Mango', 'Melone', 'Kirsche', 'Pflaume', 'Orange', 'Gurke',
    'Tomate', 'Zitrone', 'Erbse', 'Dattel', 'Lauch', 'Olive', 'Paprika', 'Traube', 'Kakao', 'Weizen'],
  ['Sonne', 'Wolke', 'Hagel', 'Regen', 'Sturm', 'Nebel', 'Wind', 'Blitz', 'Donner', 'Schnee', 'Eis',
    'Wiese', 'Wald', 'Mond', 'Kosmos', 'Insel', 'Kliff', 'Strand', 'Berg', 'Hecke', 'Birke', 'Moos'],
  ['Faltboot', 'Tauchmaske', 'Schneeflocke', 'Schatzkarte', 'Purzelbaum', 'Zauberstab', 'Fahrradhelm',
    'Walnussbaum', 'Sommerferien', 'Drachenboot', 'Lagerfeuer', 'Bilderbuch', 'Sternschnuppe',
    'Wasserfall', 'Schmetterling', 'Leuchtturm', 'Eichhorn', 'Bienenstock', 'Schokoladeneis',
    'Kirschkuchen', 'Berggipfel', 'Regenbogen', 'Taschenlampe', 'Inselkarte', 'Buchstabensuppe',
    'Steinbruecke', 'Fuchsbau', 'Sternenhimmel', 'Buecherregal', 'Gummistiefel', 'Klassenfahrt',
    'Wolkenkratzer', 'Zirkuszelt', 'Pausenhof', 'Limonadenstand', 'Fensterbank', 'Vogelnest',
    'Kastanienbaum', 'Muschelsammlung', 'Abenteuerreise', 'Ritterburg', 'Sandschloss'],
];
const shortWords = banks.slice(0, 3).flat().map((word) => word.toLocaleUpperCase('de-DE'));

function anagram(random, level, id) {
  const long = id.endsWith('plus');
  const source = long ? banks[3].map((word) => word.toUpperCase()) : shortWords;
  const min = long ? 7 + Math.floor(level / 30) : Math.min(5, 3 + Math.floor(level / 25));
  const size = long ? Math.min(16, 8 + Math.floor(level / 10)) : Math.min(7, 4 + Math.floor(level / 22));
  const words = source.filter((word) => word.length >= min && word.length <= size);
  const word = words[random(words.length)];
  let tiles = shuffled([...word], random);
  if (tiles.join('') === word) tiles = [...tiles.slice(1), tiles[0]];
  return {
    kind: 'anagram', solution: word, tiles,
    prompt: 'Tippe die Buchstaben in der richtigen Reihenfolge an.',
    rules: 'Tippe auf einen Buchstaben im Lösungswort, um ihn zurückzulegen.',
    check: (order) => order.map((index) => tiles[index]).join('') === word,
  };
}

function wordSearch(random, level) {
  const width = 6 + Math.floor((level - 1) / 35);
  const theme = banks[random(3)].filter((word) => word.length <= width);
  const words = shuffled(theme, random).slice(0, 3 + Math.floor(level / 21)).map((word) => word.toUpperCase());
  const labels = Array(width ** 2).fill('');
  const placed = [];
  const dirs = level < 13 ? [[1, 0], [0, 1]] : [[1, 0], [0, 1], [1, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
  for (const word of words) {
    const starts = shuffled(range(labels.length), random);
    const directions = shuffled(dirs, random);
    const candidates = starts.flatMap((start) => directions.map(([dx, dy]) => {
      const col = start % width + dx * (word.length - 1);
      const row = Math.floor(start / width) + dy * (word.length - 1);
      if (col < 0 || col >= width || row < 0 || row >= width) return [];
      return lineBetween(start, row * width + col, width);
    }));
    const cells = candidates.find((candidate) => candidate.length === word.length &&
      candidate.every((cell, i) => !labels[cell] || labels[cell] === word[i]));
    if (!cells) continue;
    cells.forEach((cell, i) => { labels[cell] = word[i]; });
    placed.push({ word, cells });
  }
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  labels.forEach((label, i) => { if (!label) labels[i] = alphabet[random(alphabet.length)]; });
  return {
    kind: 'word', width, height: width, labels, solution: placed,
    prompt: 'Finde alle Wörter aus der Liste.',
    rules: 'Tippe zuerst den ersten, dann den letzten Buchstaben des Wortes.',
    check: (found) => placed.every(({ word }) => Object.hasOwn(found, word)),
  };
}

function wordChain(random, level) {
  const rounds = 2 + Math.floor(level / 20);
  let options = shortWords;
  while (true) {
    const linked = options.filter((word) => options.some((next) => next !== word && next.startsWith(word.at(-1))));
    if (linked.length === options.length) break;
    options = linked;
  }
  let current = options[random(options.length)];
  const questions = [];
  for (let step = 0; step < rounds; step++) {
    const from = current.at(-1);
    const pool = options.filter((word) => word.startsWith(from) && word !== current);
    const answer = pool[random(pool.length)];
    const distractors = shuffled(shortWords.filter((word) => !word.startsWith(from) && word !== current), random);
    questions.push(choice(random, `Welches Wort passt nach ${current}?`, answer, distractors,
      `Das neue Wort beginnt mit ${from}.`));
    current = answer;
  }
  return {
    kind: 'rounds', prompt: 'Verbinde die Wörter zu einer Kette.',
    rules: 'Der letzte Buchstabe eines Wortes ist der erste Buchstabe des nächsten.',
    questions, solution: questions.map((question) => question.solution),
    check: (answers) => questions.every((question, i) => question.check(answers[i])),
  };
}

export const wordGames = {
  wortsuche: wordSearch, buchstabenbund: wordChain,
  buchstabensalat: anagram, 'buchstabensalat-plus': anagram,
};
