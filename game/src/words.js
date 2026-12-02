// The word list and the ladder maker for Rung Rush.
//
// Every word is a common four-letter English word. The list is grouped by
// rhyme family on purpose: words that share three letters sit one change
// apart, which is what makes word ladders possible at all. A ladder is a
// start word and a target word picked so the shortest chain between them
// (each step changing exactly one letter, every step a word in this list)
// is three to five rungs long; the chain is found by breadth-first search,
// so every ladder the game deals is solvable by construction.

export const WORDS = [
  'bake', 'cake', 'fake', 'lake', 'make', 'sake', 'take', 'wake',
  'bale', 'dale', 'gale', 'hale', 'male', 'pale', 'sale', 'tale',
  'bane', 'cane', 'dane', 'lane', 'mane', 'pane', 'sane', 'wane',
  'bare', 'care', 'dare', 'fare', 'hare', 'mare', 'pare', 'ware',
  'bait', 'gait', 'wait', 'ball', 'call', 'fall', 'hall', 'mall',
  'tall', 'wall', 'band', 'hand', 'land', 'sand', 'wand', 'bank',
  'rank', 'sank', 'bark', 'dark', 'hark', 'lark', 'mark', 'park',
  'barn', 'darn', 'warn', 'yarn', 'base', 'case', 'ease', 'bath',
  'math', 'path', 'beam', 'seam', 'team', 'bean', 'dean', 'lean',
  'mean', 'wean', 'bear', 'dear', 'fear', 'gear', 'hear', 'near',
  'rear', 'tear', 'wear', 'beat', 'feat', 'heat', 'meat', 'neat',
  'seat', 'beef', 'deep', 'keep', 'seep', 'weep', 'beer', 'deer',
  'peer', 'seer', 'bell', 'fell', 'sell', 'tell', 'well', 'belt',
  'felt', 'melt', 'bend', 'lend', 'mend', 'send', 'tend', 'bent',
  'lent', 'rent', 'sent', 'went', 'best', 'jest', 'lest', 'nest',
  'pest', 'rest', 'test', 'vest', 'west', 'bike', 'like', 'bill',
  'dill', 'fill', 'hill', 'mill', 'pill', 'sill', 'will', 'bird',
  'bite', 'kite', 'site', 'blow', 'flow', 'glow', 'slow', 'blue',
  'clue', 'glue', 'boat', 'coat', 'goat', 'moat', 'body', 'boil',
  'coil', 'soil', 'toil', 'bold', 'cold', 'fold', 'gold', 'hold',
  'mold', 'sold', 'told', 'bolt', 'colt', 'jolt', 'bomb', 'bond',
  'fond', 'pond', 'bone', 'cone', 'done', 'gone', 'lone', 'none',
  'tone', 'zone', 'book', 'cook', 'hook', 'look', 'took', 'boom',
  'doom', 'room', 'boot', 'coot', 'foot', 'root', 'bore', 'core',
  'fore', 'gore', 'lore', 'more', 'pore', 'sore', 'tore', 'wore',
  'born', 'corn', 'horn', 'torn', 'worn', 'boss', 'loss', 'moss',
  'toss', 'both', 'bout', 'gout', 'pout', 'rout', 'bowl', 'bulk',
  'bull', 'full', 'pull', 'bump', 'dump', 'hump', 'jump', 'lump',
  'pump', 'burn', 'turn', 'bush', 'push', 'busy', 'butt', 'cage',
  'rage', 'sage', 'wage', 'came', 'dame', 'fame', 'game', 'lame',
  'name', 'same', 'tame', 'camp', 'damp', 'lamp', 'ramp', 'cape',
  'gape', 'carp', 'harp', 'cart', 'dart', 'hart', 'mart', 'part',
  'tart', 'cash', 'dash', 'hash', 'lash', 'mash', 'rash', 'cast',
  'fast', 'last', 'mast', 'past', 'vast', 'cave', 'gave', 'pave',
  'save', 'wave', 'cell', 'cent', 'chap', 'char', 'chat', 'chef',
  'chip', 'chop', 'cite', 'city', 'clam', 'clan', 'clap', 'claw',
  'clay', 'clip', 'club', 'coal', 'goal', 'code', 'mode', 'node',
  'rode', 'coin', 'join', 'loin', 'comb', 'come', 'dome', 'home',
  'cool', 'fool', 'pool', 'tool', 'wool', 'cope', 'hope', 'mope',
  'pope', 'rope', 'copy', 'cord', 'ford', 'lord', 'word', 'cost',
  'lost', 'most', 'post', 'cove', 'dove', 'love', 'move', 'wove',
  'crab', 'crew', 'crib', 'crop', 'cube', 'cuff', 'cull', 'cult',
  'cure', 'curl', 'cute', 'data', 'date', 'dawn', 'daze', 'dead',
  'deal', 'debt', 'deck', 'deed', 'deem', 'demo', 'dent', 'deny',
  'desk', 'dial', 'dice', 'died', 'diet', 'dime', 'dine', 'ding',
  'dirt', 'dish', 'dive', 'dock', 'does', 'doll', 'door', 'dose',
  'down', 'drag', 'draw', 'drew', 'drip', 'drop', 'drum', 'duck',
  'dude', 'dull', 'dune', 'dust', 'duty', 'each', 'earl', 'earn',
  'east', 'easy', 'edge', 'edit', 'else', 'emit', 'envy', 'epic',
  'even', 'ever', 'evil', 'exam', 'exit', 'face', 'fact', 'fade',
  'fail', 'fair', 'farm', 'fate', 'feed', 'feel', 'feet', 'fern',
  'file', 'film', 'find', 'fine', 'fire', 'firm', 'fish', 'fist',
  'flag', 'flap', 'flat', 'flaw', 'flee', 'flex', 'flip', 'foam',
  'foil', 'folk', 'food', 'fork', 'form', 'fort', 'free', 'frog',
  'from', 'fuel', 'fund', 'gain', 'gate', 'gene', 'gift', 'girl',
  'give', 'glad', 'golf', 'good', 'grab', 'gray', 'grey', 'grid',
  'grin', 'grip', 'grit', 'grow', 'hair', 'half', 'hang', 'hard',
  'harm', 'hate', 'have', 'hawk', 'head', 'heal', 'heel', 'held',
  'hell', 'help', 'herb', 'here', 'hero', 'hers', 'hide', 'high',
  'hint', 'hire', 'hole', 'holy', 'hose', 'host', 'hour', 'huge',
  'hunt', 'hurt', 'icon', 'idea', 'idle', 'inch', 'info', 'into',
  'iron', 'item', 'jazz', 'joke', 'junk', 'just', 'keen', 'kept',
  'kick', 'kill', 'kind', 'king', 'kiss', 'knee', 'knew', 'know',
  'lack', 'lady', 'late', 'lawn', 'lazy', 'lead', 'leaf', 'left',
  'lens', 'less', 'liar', 'life', 'lift', 'limb', 'line', 'link',
  'lion', 'list', 'live', 'load', 'loan', 'lock', 'long', 'lose',
  'loud', 'luck', 'lung',
];


export const WORD_SET = new Set(WORDS);

/** How many letters two same-length words differ in. */
export function letterDistance(a, b) {
  let n = 0;
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) n += 1;
  return n;
}

/** Every word in the list one letter away from `word`, in list order. */
export function neighbours(word) {
  const out = [];
  for (const candidate of WORDS) {
    if (candidate !== word && letterDistance(word, candidate) === 1) out.push(candidate);
  }
  return out;
}

/**
 * The shortest chain from `from` to `to` (both words inclusive), or null when
 * no chain exists. Breadth-first search over one-letter changes.
 */
export function shortestPath(from, to) {
  if (from === to) return [from];
  const cameFrom = new Map([[from, null]]);
  const queue = [from];
  while (queue.length > 0) {
    const current = queue.shift();
    for (const next of neighbours(current)) {
      if (cameFrom.has(next)) continue;
      cameFrom.set(next, current);
      if (next === to) {
        const path = [to];
        let at = current;
        while (at !== null) {
          path.unshift(at);
          at = cameFrom.get(at);
        }
        return path;
      }
      queue.push(next);
    }
  }
  return null;
}

/**
 * Deal `count` ladders from the seeded random source: each one a start word
 * and a target word whose shortest chain is 3 to 5 rungs, with distinct
 * starts. A ladder that cannot be dealt after many tries is skipped rather
 * than guessed at, so the game never hands the player an unsolvable one.
 */
export function dealLadders(random, count) {
  const ladders = [];
  const usedStarts = new Set();
  let tries = 0;
  while (ladders.length < count && tries < 400) {
    tries += 1;
    const start = WORDS[Math.floor(random() * WORDS.length)];
    if (usedStarts.has(start)) continue;
    // Walk a random chain of 3-5 steps out from the start and take its end:
    // the walk's length is an upper bound on the shortest chain, and the
    // search below measures the real one.
    const steps = 3 + Math.floor(random() * 3);
    let at = start;
    const walk = [start];
    let stuck = false;
    for (let i = 0; i < steps; i += 1) {
      const nexts = neighbours(at).filter((w) => !walk.includes(w));
      if (nexts.length === 0) {
        stuck = true;
        break;
      }
      at = nexts[Math.floor(random() * nexts.length)];
      walk.push(at);
    }
    if (stuck) continue;
    const target = walk[walk.length - 1];
    const path = shortestPath(start, target);
    if (path === null) continue;
    const rungs = path.length - 1;
    if (rungs < 3 || rungs > 5) continue;
    usedStarts.add(start);
    ladders.push({ start, target, path, rungs, goldenIndex: Math.floor(rungs / 2) });
  }
  return ladders;
}
