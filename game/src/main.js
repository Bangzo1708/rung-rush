// Boot and the one loop: input is read every frame, the clock runs down in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between four screens: title, play, paused and game over.
//
// ?seed=N fixes the ladders dealt. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, FEEDBACK_SECONDS, STEP } from './config.js';
import { createRandom } from './random.js';
import { createGame, finishGame, skipLadder, submitGuess, takeHint, tick } from './engine.js';
import { ACTION_CONFIRM, ACTION_HINT, ACTION_PAUSE, ACTION_SKIP, ACTION_SUBMIT, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;
/** The stage is drawn at 1280x720 and scaled to fit the window. */
const STAGE_WIDTH = 1280;
const STAGE_HEIGHT = 720;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const app = document.getElementById('app');
const overlay = document.getElementById('overlay');
const status = document.getElementById('status');
const game = createGame(seed, createRandom(seed));
const renderer = createRenderer();

function fitStage() {
  const scale = Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT);
  app.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game, scene.screen, scene.best, '');
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(overlay);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let lastFeedback = null;
  let feedbackSince = 0;
  let buttonActions = 0;

  document.getElementById('hintBtn').addEventListener('click', () => {
    buttonActions |= ACTION_HINT;
  });
  document.getElementById('skipBtn').addEventListener('click', () => {
    buttonActions |= ACTION_SKIP;
  });

  // Screen readers (and anyone watching the page's text) hear the screen changes and each guess.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    const freshSeed = Math.floor(Math.random() * 4294967296);
    const fresh = createGame(freshSeed, createRandom(freshSeed));
    game.seed = freshSeed;
    game.ladders = fresh.ladders;
    game.ladderIndex = 0;
    game.current = fresh.current;
    game.history = fresh.history;
    game.climbs = 0;
    game.score = 0;
    game.timeLeft = fresh.timeLeft;
    game.golden = null;
    game.goldenCleared = 0;
    game.laddersDone = 0;
    game.wordsClimbed = 0;
    game.hintsUsed = 0;
    game.skipsUsed = 0;
    game.hintWord = null;
    game.feedback = null;
    game.feedbackKind = null;
    game.over = false;
    game.won = false;
    game.finalScore = 0;
    input.clearTyped();
    accumulator = 0;
    screen = SCREEN_PLAY;
    const ladder = game.ladders[0];
    announce(`Playing. Climb from ${ladder.start} to ${ladder.target}.`);
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (game.finalScore > best) {
      best = game.finalScore;
      saveBest(best);
    }
    announce(`Game over. Final score ${game.finalScore}. Best ${best}.`);
  }

  function submitTyped() {
    const typed = input.typed();
    if (typed.length !== 4) {
      game.feedback = 'Type a 4-letter word first.';
      game.feedbackKind = 'bad';
      return;
    }
    const out = submitGuess(game, typed);
    if (out.climbed) input.clearTyped();
    if (game.over) endGame();
    else if (out.climbed) announce(`${typed.toUpperCase()}. ${game.feedback ?? ''}`);
    else announce(game.feedback ?? '');
  }

  function handleActions() {
    const actions = input.takeActions() | buttonActions;
    buttonActions = 0;
    if (actions & ACTION_SUBMIT && screen === SCREEN_PLAY) submitTyped();
    if (actions & ACTION_HINT && screen === SCREEN_PLAY) {
      takeHint(game);
      announce(game.feedback ?? '');
    }
    if (actions & ACTION_SKIP && screen === SCREEN_PLAY) {
      skipLadder(game);
      input.clearTyped();
      if (game.over) endGame();
      else announce(game.feedback ?? '');
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function step() {
    if (screen === SCREEN_TITLE) return;
    tick(game, STEP);
    if (game.over) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    if (game.feedback !== lastFeedback) {
      lastFeedback = game.feedback;
      feedbackSince = now;
    } else if (game.feedback !== null && now - feedbackSince > FEEDBACK_SECONDS * 1000) {
      game.feedback = null;
      game.feedbackKind = null;
      lastFeedback = null;
    }
    renderer.draw(game, screen, best, input.typed());
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Rung Rush. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
