// The renderer: it paints the game into the page's DOM and nothing else.
// The page is a fixed 1280x720 stage scaled to the window; the left column
// always shows the rules, controls and the twist, so every screenshot of
// the game carries them. The renderer rebuilds a panel only when what it
// shows changed, tracked by a short signature string per panel.

import { GAME_SECONDS } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function el(id) {
  return document.getElementById(id);
}

/** Four letter tiles for `word`, each a span; empty slots show a dot. */
function tilesHtml(word, filled) {
  let out = '';
  for (let i = 0; i < 4; i += 1) {
    const ch = word[i] ?? '';
    out += `<span class="tile${filled && ch !== '' ? ' filled' : ''}">${ch === '' ? '·' : ch.toUpperCase()}</span>`;
  }
  return out;
}

function clockText(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function createRenderer() {
  const seen = new Map();

  function setHtml(id, signature, html) {
    if (seen.get(id) === signature) return;
    seen.set(id, signature);
    el(id).innerHTML = html;
  }

  function draw(game, screen, best, typed) {
    const ladder = game.ladders[game.ladderIndex] ?? null;

    el('score').textContent = String(game.over ? game.finalScore : game.score);
    el('best').textContent = String(best);
    el('ladderNo').textContent = ladder === null ? `${game.ladders.length}/${game.ladders.length}` : `${game.ladderIndex + 1}/${game.ladders.length}`;
    el('timerText').textContent = clockText(game.timeLeft);
    const bar = el('timerBar');
    bar.style.width = `${Math.max(0, Math.min(100, (game.timeLeft / GAME_SECONDS) * 100))}%`;
    bar.classList.toggle('low', game.timeLeft <= 30);

    if (ladder !== null) {
      const left = ladder.rungs - game.climbs;
      setHtml(
        'targetPanel',
        `${ladder.start}|${ladder.target}|${left}`,
        `<div class="target-word"><span class="label">FROM</span><span class="tiles">${tilesHtml(ladder.start, true)}</span></div>` +
          `<div class="target-arrow">→</div>` +
          `<div class="target-word"><span class="label">TO</span><span class="tiles">${tilesHtml(ladder.target, true)}</span></div>` +
          `<div class="rungs-left">${left === 0 ? 'Ladder done!' : `${left} rung${left === 1 ? '' : 's'} to go`}</div>`,
      );
    }

    const historySig = game.history.join(',') + '|' + game.current;
    let historyHtml = '';
    for (let i = 0; i < game.history.length; i += 1) {
      const word = game.history[i];
      const isCurrent = i === game.history.length - 1;
      historyHtml += `<div class="rung${isCurrent ? ' current' : ''}"><span class="rung-no">${i + 1}</span><span class="tiles">${tilesHtml(word, true)}</span>${isCurrent ? '<span class="you-are">you are here</span>' : ''}</div>`;
      if (i < game.history.length - 1) historyHtml += '<div class="rung-link">│</div>';
    }
    setHtml('history', historySig, historyHtml);

    setHtml('guessRow', typed, `<span class="label">YOUR GUESS — type 4 letters, ENTER to climb</span><span class="tiles guess">${tilesHtml(typed, true)}</span>`);

    const feedback = el('feedback');
    const feedbackSig = `${game.feedback ?? ''}|${game.feedbackKind ?? ''}`;
    if (seen.get('feedback') !== feedbackSig) {
      seen.set('feedback', feedbackSig);
      feedback.textContent = game.feedback ?? '';
      feedback.className = `feedback ${game.feedbackKind ?? ''}`;
    }

    const golden = el('golden');
    const goldenSig = game.golden === null ? 'off' : game.golden.letter;
    if (seen.get('golden') !== goldenSig) {
      seen.set('golden', goldenSig);
      if (game.golden === null) {
        golden.textContent = '';
        golden.className = 'golden hidden';
      } else {
        golden.innerHTML = `★ GOLDEN RUNG — your next word must hold the letter <b>${game.golden.letter.toUpperCase()}</b> ★`;
        golden.className = 'golden';
      }
    }

    const hint = el('hintWord');
    const hintSig = game.hintWord ?? '';
    if (seen.get('hintWord') !== hintSig) {
      seen.set('hintWord', hintSig);
      hint.textContent = game.hintWord === null ? '' : `Hint: try ${game.hintWord.toUpperCase()}`;
    }

    const overlay = el('overlay');
    const overlaySig = screen + '|' + (screen === SCREEN_OVER ? `${game.finalScore}|${game.wordsClimbed}|${game.goldenCleared}|${game.laddersDone}|${best}|${game.won}` : screen === SCREEN_TITLE ? String(best) : '');
    if (seen.get('overlay') !== overlaySig) {
      seen.set('overlay', overlaySig);
      if (screen === SCREEN_TITLE) {
        overlay.className = 'overlay';
        overlay.innerHTML =
          `<div class="card title-card">` +
          `<h1>RUNG RUSH</h1>` +
          `<p class="tagline">A word-ladder sprint. Climb from one word to another — one letter at a time.</p>` +
          `<div class="howto-big">` +
          `<h2>HOW TO PLAY</h2>` +
          `<ol>` +
          `<li><b>Climb the ladder:</b> each guess must be a real word that changes <b>exactly ONE letter</b> of the word you stand on.</li>` +
          `<li><b>Reach the target word</b> at the top before the 3-minute clock runs out. Five ladders, one game.</li>` +
          `<li><b>Golden rung:</b> halfway up each ladder a rung locks — your next word must hold the golden letter shown. Clearing it pays +25.</li>` +
          `</ol>` +
          `<p class="controls"><b>Controls:</b> type letters · <b>Backspace</b> delete · <b>Enter</b> climb · <b>Esc</b> pause. Mouse: click the Hint and Skip buttons.</p>` +
          `<p class="twist"><b>The twist:</b> the golden letter forces you off the shortest path — the best climbers find clever detours.</p>` +
          `</div>` +
          `<p class="start-prompt">Press <b>SPACE</b> or click to play</p>` +
          (best > 0 ? `<p class="best-line">Best score: ${best}</p>` : ``) +
          `</div>`;
      } else if (screen === SCREEN_PAUSED) {
        overlay.className = 'overlay';
        overlay.innerHTML = `<div class="card"><h1>PAUSED</h1><p class="start-prompt">Press <b>Esc</b> or <b>SPACE</b> to keep climbing</p></div>`;
      } else if (screen === SCREEN_OVER) {
        overlay.className = 'overlay';
        overlay.innerHTML =
          `<div class="card over-card">` +
          `<h1>${game.won ? 'ALL LADDERS CLIMBED!' : "TIME'S UP!"}</h1>` +
          `<p class="final-score">Final score: <b>${game.finalScore}</b></p>` +
          `<p class="breakdown">Word points ${game.score} · time bonus ${Math.floor(game.timeLeft) * 2} (${Math.floor(game.timeLeft)}s left × 2)</p>` +
          `<p class="breakdown">Ladders finished ${game.laddersDone}/${game.ladders.length} · words climbed ${game.wordsClimbed} · golden rungs ${game.goldenCleared} · hints ${game.hintsUsed} · skips ${game.skipsUsed}</p>` +
          `<p class="best-line">Best score: ${best}</p>` +
          `<p class="start-prompt">Press <b>SPACE</b> or click to climb again</p>` +
          `</div>`;
      } else {
        overlay.className = 'overlay hidden';
        overlay.innerHTML = '';
      }
    }
  }

  return { draw };
}
