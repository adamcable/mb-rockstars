// Takes App Store screenshots of the MB Rockstars game page at iPhone 6.9in and 6.5in sizes (Claude, 12 Dec 2026).
// Usage: node shots.cjs <outdir>
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const GAME = 'file:///C:/Users/Adam/Documents/brass-blitz/index.html';
const OUT = process.argv[2];
const SIZES = {
  'iphone-6.9': { width: 440, height: 956, dpr: 3 },  // 1320 x 2868
  'iphone-6.5': { width: 428, height: 926, dpr: 3 },  // 1284 x 2778
  'iphone-6.7': { width: 430, height: 932, dpr: 3 },  // 1290 x 2796
  'iphone-6.5-old': { width: 414, height: 896, dpr: 3 },  // 1242 x 2688
  'iphone-6.3': { width: 402, height: 874, dpr: 3 },  // 1206 x 2622 (Dynamic Island, medium)
  'iphone-6.1': { width: 393, height: 852, dpr: 3 },  // 1179 x 2556 (Dynamic Island, medium)
};
const SEED = {
  name: 'Rockstar', avatar: '🎺', coins: 214, xp: 1730, sound: true, game: 'note', level: 1, mode: 'gig', played: 23,
  clef: 'treble', inst: 'v3', trouble: {},
  best: { 'note-1': { score: 620, bpm: 31 }, 'note-2': { score: 410, bpm: 22 }, 'valve-1': { score: 540, bpm: 27 },
          'valve-2': { score: 300, bpm: 17 }, 'key-1': { score: 380, bpm: 20 } },
};

const SCENES = [
  ['01-home', `showHome()`],
  ['02-valve-rush-levels', `S.game='valve'; S.inst='v3'; S.mode='gig'; pickedLevel=2; S.level=2; levels()`],
  ['03-name-that-note', `S.game='note'; S.clef='treble'; S.level=2; S.mode='gig'; start(); G.score=340; G.streak=7; G.correct=11; G.total=12; G.t0=performance.now()-23000; draw()`],
  ['04-valve-rush', `S.game='valve'; S.inst='v3'; S.level=2; S.mode='practice'; start(); G.score=180; G.streak=4; G.correct=6; G.total=7; draw()`],
  ['05-trombone-slide', `S.game='valve'; S.inst='slide'; S.level=1; S.mode='practice'; start(); G.score=120; G.streak=3; G.correct=4; G.total=5; draw()`],
  ['06-key-signatures', `S.game='key'; S.level=2; S.mode='practice'; start(); G.score=150; G.streak=5; G.correct=5; G.total=6; draw()`],
  ['07-time-signatures', `S.game='time'; S.level=1; S.mode='gig'; start(); G.score=260; G.streak=6; G.correct=9; G.total=10; G.t0=performance.now()-31000; draw()`],
  ['08-results', `S.game='key'; S.level=2; S.mode='gig'; start(); G.score=520; G.correct=24; G.total=27; G.bestStreak=14;
     G.topics={'Sharp keys':{n:13,ok:13},'Flat keys':{n:14,ok:11}}; G.mix={'A♭ major\u0001E♭ major':2,'F major\u0001B♭ major':1};
     G.slow={'E major':5200}; G.t0=performance.now()-60000; finish(); document.querySelectorAll('.confetti').forEach(c=>c.remove())`],
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const errors = [];
  for (const [sz, v] of Object.entries(SIZES)) {
    for (const [name, code] of SCENES) {
      const page = await browser.newPage();
      page.on('pageerror', e => errors.push(`${sz}/${name}: ${e.message}`));
      await page.setViewport({ width: v.width, height: v.height, deviceScaleFactor: v.dpr, isMobile: true, hasTouch: true });
      await page.evaluateOnNewDocument(seed => { localStorage.setItem('brassblitz.v1', seed); }, JSON.stringify(SEED));
      await page.goto(GAME, { waitUntil: 'load' });
      await page.evaluate(code => { window.setTimeout = ((st) => (f, t, ...a) => st(f, t, ...a))(window.setTimeout); return (0, eval)(code); }, code);
      // stop gig clocks from ending the round while we shoot
      await new Promise(r => setTimeout(r, 400));
      await page.evaluate(() => { document.querySelectorAll('.countdown').forEach(d => d.remove()); window.scrollTo(0, 0); });
      fs.mkdirSync(path.join(OUT, sz), { recursive: true });
      await page.screenshot({ path: path.join(OUT, sz, `${name}.png`) });
      await page.close();
    }
  }
  await browser.close();
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
})();
