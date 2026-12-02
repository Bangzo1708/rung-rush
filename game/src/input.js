// Keyboard and pointer input. Letters type into the guess, Backspace
// deletes, Enter submits; one-shot presses (start, restart, pause) are
// queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice. Hint and Skip are mouse
// buttons only on purpose: a typing game cannot spare plain letter keys
// for shortcuts — H, S and P are all letters a guess may need.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_HINT = 4;
export const ACTION_SKIP = 8;
export const ACTION_SUBMIT = 16;

const CONFIRM = new Set(['Space']);
const SUBMIT = new Set(['Enter']);
const PAUSE = new Set(['Escape']);
const LETTER = /^[a-z]$/i;

export function createInput(target) {
  let actions = 0;
  let typed = '';
  const listeners = [];

  function onKeyDown(event) {
    if (event.code === 'Backspace') {
      typed = typed.slice(0, -1);
      event.preventDefault();
      return;
    }
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
      event.preventDefault();
      return;
    }
    if (SUBMIT.has(event.code)) {
      if (!event.repeat) actions |= ACTION_SUBMIT;
      event.preventDefault();
      return;
    }
    if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
      event.preventDefault();
      return;
    }
    if (event.code.startsWith('Key') && LETTER.test(event.key) && typed.length < 4) {
      typed += event.key.toLowerCase();
      event.preventDefault();
    }
  }

  function onPointerDown() {
    actions |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', onKeyDown);
  target.addEventListener('pointerdown', onPointerDown);
  listeners.push(['keydown', onKeyDown]);
  listeners.push(['pointerdown', onPointerDown]);

  return {
    /** The letters typed so far, at most four. */
    typed() {
      return typed;
    },
    /** Forget the typed letters (after a submitted guess). */
    clearTyped() {
      typed = '';
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Stop listening (the page is going away). */
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('pointerdown', onPointerDown);
    },
  };
}
