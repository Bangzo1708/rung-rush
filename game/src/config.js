// Every tuning number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** How many ladders a game deals, and how long the whole game lasts. */
export const LADDERS_PER_GAME = 5;
export const GAME_SECONDS = 180;
/** Extra seconds banked for finishing a ladder. */
export const LADDER_TIME_BONUS = 20;

/** Points: one rung climbed, a golden rung cleared, a ladder finished. */
export const POINTS_RUNG = 10;
export const POINTS_GOLDEN = 25;
export const POINTS_LADDER = 50;
/** A hint costs this many points; a finished game's leftover seconds are worth this each. */
export const POINTS_HINT = 5;
export const POINTS_PER_SECOND_LEFT = 2;

/** How many seconds the feedback line stays up after a wrong guess. */
export const FEEDBACK_SECONDS = 2.5;

export const PALETTE = {
  backdrop: '#141210',
  panel: '#221e1a',
  panelEdge: '#3a332c',
  ink: '#f5efe4',
  muted: '#b3a894',
  accent: '#ffb02e',
  gold: '#ffd94d',
  good: '#7ddc8a',
  bad: '#ff6b5e',
  tile: '#2e2822',
  tileEdge: '#57503f',
  tileHot: '#3d3423',
  bar: '#ffb02e',
  barBack: '#3a332c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'rung-rush.best';
