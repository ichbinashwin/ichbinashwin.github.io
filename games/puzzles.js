import { randomFor } from './puzzle-kit.js';
import { logicGames } from './logic.js';
import { numberGames } from './numbers.js';
import { pathGames } from './paths.js';
import { shapeGames } from './shapes.js';
import { wordGames } from './words.js';

const generators = { ...logicGames, ...numberGames, ...pathGames, ...shapeGames, ...wordGames };
export const maxLevel = 100;

export function makePuzzle(id, level) {
  return generators[id](randomFor(id, level), level, id);
}
