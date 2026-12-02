// Take the entry's screenshots: serves game/, renders each scene from
// shots.json in headless Chromium, and converts the frames to JPEGs in
// screenshots/. Run from this directory: `node take-shots.mjs`.
import { execFile, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8'));
const port = 8123;
const headlessShell = `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell`;
const shotsDir = join(here, 'screenshots');
mkdirSync(shotsDir, { recursive: true });

const server = spawn('node', ['serve.ts', '--port', String(port)], { cwd: here, stdio: 'ignore' });

function run(command, args) {
  return new Promise((resolve, reject) => {
    execFile(command, args, (err, stdout, stderr) => {
      if (err) reject(new Error(`${command} ${args.join(' ')}: ${stderr || err.message}`));
      else resolve(stdout);
    });
  });
}

async function waitForServer(tries = 30) {
  for (let i = 0; i < tries; i += 1) {
    try {
      await run('curl', ['-sf', `http://127.0.0.1:${port}/`]);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  throw new Error('the game server never came up');
}

try {
  if (!existsSync(headlessShell)) throw new Error(`no headless Chromium at ${headlessShell}`);
  await waitForServer();
  for (const shot of shots) {
    const png = join('/tmp', `${shot.name}.png`);
    const jpg = join(shotsDir, shot.name);
    await run(headlessShell, [
      '--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
      '--window-size=1280,720', '--virtual-time-budget=8000',
      `--screenshot=${png}`, `http://127.0.0.1:${port}/${shot.query}`,
    ]);
    await run('ffmpeg', ['-y', '-v', 'error', '-i', png, '-q:v', '5', jpg]);
    unlinkSync(png);
    const bytes = statSync(jpg).size;
    console.log(`${shot.name}: ${bytes} bytes${bytes > 262144 ? ' — OVER THE 256 KiB CAP' : ''}`);
  }
} finally {
  server.kill();
}
console.log('done');
