// The screenshot scenes behind ?shot=start|play|end. Each one plays the
// real rules forward from a fresh game with a fixed seed, steered by an
// autopilot that always climbs the next word on the shortest chain to the
// target, so the frame is what a short game really looks like and the same
// seed always gives the same frame.

import { nextStep, submitGuess } from './engine.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * How many climbs the play scene makes before it stops mid-ladder: four
 * climbs lands on ladder two with its golden rung armed, so the frame shows
 * the climbed words, the golden banner and the rungs still to go at once.
 */
const PLAY_CLIMBS = 4;

/** Climb `count` rungs with the autopilot, or until the game ends. */
function autopilotClimb(game, count) {
  let climbed = 0;
  while (!game.over && climbed < count) {
    const next = nextStep(game);
    if (next === null) break;
    const out = submitGuess(game, next);
    if (!out.climbed) break;
    climbed += 1;
  }
  return climbed;
}

/**
 * Set `game` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, game) {
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    autopilotClimb(game, PLAY_CLIMBS);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  autopilotClimb(game, 1000);
  return { screen: game.over ? SCREEN_OVER : SCREEN_PLAY, best: game.over ? game.finalScore : 0 };
}
