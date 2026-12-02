// The game itself: ladders, guesses, the golden rung, the clock and the
// score. No DOM here and no input here — the engine only answers "what
// happened" so the renderer and the screenshot autopilot can share it.

import {
  GAME_SECONDS,
  LADDER_TIME_BONUS,
  LADDERS_PER_GAME,
  POINTS_GOLDEN,
  POINTS_HINT,
  POINTS_LADDER,
  POINTS_PER_SECOND_LEFT,
  POINTS_RUNG,
} from './config.js';
import { dealLadders, letterDistance, shortestPath, WORD_SET } from './words.js';

export const GUESS_OK = 'ok';
export const GUESS_NOT_WORD = 'not-word';
export const GUESS_TOO_FAR = 'too-far';
export const GUESS_SAME = 'same';
export const GUESS_NO_KEY = 'no-key';

/** A fresh game: five ladders dealt from the seed, clock full, score zero. */
export function createGame(seed, random) {
  const ladders = dealLadders(random, LADDERS_PER_GAME);
  return {
    seed,
    ladders,
    ladderIndex: 0,
    // The word the player stands on, and every word climbed this ladder.
    current: ladders.length > 0 ? ladders[0].start : '',
    history: ladders.length > 0 ? [ladders[0].start] : [],
    climbs: 0,
    score: 0,
    timeLeft: GAME_SECONDS,
    // The golden rung: once the player has climbed this far up a ladder,
    // the next word must hold the key letter. The letter is taken from the
    // first step of the shortest chain out of the word the player actually
    // stands on, so the rung is always clearable.
    golden: null,
    goldenCleared: 0,
    laddersDone: 0,
    wordsClimbed: 0,
    hintsUsed: 0,
    skipsUsed: 0,
    hintWord: null,
    feedback: null,
    feedbackKind: null,
    over: false,
    won: false,
    finalScore: 0,
  };
}

function ladderOf(game) {
  return game.ladders[game.ladderIndex] ?? null;
}

/** Arm the golden rung when the player reaches its rung on this ladder. */
function maybeArmGolden(game) {
  const ladder = ladderOf(game);
  if (ladder === null || game.golden !== null) return;
  if (game.climbs !== ladder.goldenIndex) return;
  const path = shortestPath(game.current, ladder.target);
  if (path === null || path.length < 2) return;
  const next = path[1];
  let keyLetter = null;
  for (let i = 0; i < game.current.length; i += 1) {
    if (game.current[i] !== next[i]) {
      keyLetter = next[i];
      break;
    }
  }
  if (keyLetter !== null) game.golden = { letter: keyLetter };
}

/** Move on to the next ladder, or finish the game when there is none. */
function advanceLadder(game, finished) {
  if (finished) {
    game.laddersDone += 1;
    game.score += POINTS_LADDER;
    game.timeLeft += LADDER_TIME_BONUS;
  }
  game.ladderIndex += 1;
  const next = ladderOf(game);
  if (next === undefined || next === null) {
    finishGame(game);
    return;
  }
  game.current = next.start;
  game.history = [next.start];
  game.climbs = 0;
  game.golden = null;
  game.hintWord = null;
}

/** The clock ran out or the last ladder fell: tot up the final score. */
export function finishGame(game) {
  if (game.over) return;
  game.over = true;
  game.won = game.ladderIndex >= game.ladders.length;
  game.timeLeft = Math.max(0, game.timeLeft);
  game.finalScore = game.score + Math.floor(game.timeLeft) * POINTS_PER_SECOND_LEFT;
}

/**
 * Try the typed word. It must be a word in the list, one letter away from
 * the word the player stands on, and — while a golden rung is armed — hold
 * the key letter. Returns why it failed, or 'ok' with the climb applied.
 */
export function submitGuess(game, rawWord) {
  const word = rawWord.toLowerCase();
  if (game.over) return { result: GUESS_OK, climbed: false };
  const ladder = ladderOf(game);
  if (ladder === null) return { result: GUESS_OK, climbed: false };
  if (word === game.current) {
    game.feedback = `That is the word you are standing on. Change ONE letter.`;
    game.feedbackKind = 'bad';
    return { result: GUESS_SAME, climbed: false };
  }
  if (word.length !== game.current.length || !WORD_SET.has(word)) {
    game.feedback = `"${word.toUpperCase()}" is not in the word list. Try another word.`;
    game.feedbackKind = 'bad';
    return { result: GUESS_NOT_WORD, climbed: false };
  }
  if (letterDistance(word, game.current) !== 1) {
    game.feedback = `Change exactly ONE letter of ${game.current.toUpperCase()}.`;
    game.feedbackKind = 'bad';
    return { result: GUESS_TOO_FAR, climbed: false };
  }
  if (game.golden !== null && !word.includes(game.golden.letter)) {
    game.feedback = `Golden rung! Your word must hold the letter "${game.golden.letter.toUpperCase()}".`;
    game.feedbackKind = 'bad';
    return { result: GUESS_NO_KEY, climbed: false };
  }
  const clearedGolden = game.golden !== null;
  game.current = word;
  game.history.push(word);
  game.climbs += 1;
  game.wordsClimbed += 1;
  game.score += POINTS_RUNG;
  game.hintWord = null;
  if (clearedGolden) {
    game.score += POINTS_GOLDEN;
    game.goldenCleared += 1;
    game.golden = null;
    game.feedback = `Golden rung cleared! +${POINTS_RUNG + POINTS_GOLDEN} points.`;
    game.feedbackKind = 'good';
  } else {
    game.feedback = `${word.toUpperCase()}! +${POINTS_RUNG} points.`;
    game.feedbackKind = 'good';
  }
  if (word === ladder.target) {
    game.feedback = `Ladder done! ${ladder.start.toUpperCase()} → ${ladder.target.toUpperCase()} — +${POINTS_LADDER} points, +${LADDER_TIME_BONUS}s.`;
    game.feedbackKind = 'good';
    advanceLadder(game, true);
    return { result: GUESS_OK, climbed: true, finishedLadder: true };
  }
  maybeArmGolden(game);
  return { result: GUESS_OK, climbed: true };
}

/**
 * A hint: the next word on the shortest chain from where the player stands
 * to the target. Costs points and shows the word; the player still types it.
 */
export function takeHint(game) {
  if (game.over) return null;
  const ladder = ladderOf(game);
  if (ladder === null) return null;
  const path = shortestPath(game.current, ladder.target);
  if (path === null || path.length < 2) return null;
  game.score = Math.max(0, game.score - POINTS_HINT);
  game.hintsUsed += 1;
  game.hintWord = path[1];
  game.feedback = `Hint: try ${path[1].toUpperCase()} (−${POINTS_HINT} points).`;
  game.feedbackKind = 'good';
  return path[1];
}

/** Give up this ladder and move to the next one, scoring nothing for it. */
export function skipLadder(game) {
  if (game.over) return;
  game.skipsUsed += 1;
  game.feedback = `Skipped to the next ladder.`;
  game.feedbackKind = 'bad';
  advanceLadder(game, false);
}

/** Run the clock down by `dt` seconds; the game ends when it hits zero. */
export function tick(game, dt) {
  if (game.over) return;
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    finishGame(game);
  }
}

/** The next word on the shortest chain, for the autopilot and the hint. */
export function nextStep(game) {
  const ladder = ladderOf(game);
  if (ladder === null) return null;
  const path = shortestPath(game.current, ladder.target);
  return path !== null && path.length >= 2 ? path[1] : null;
}
