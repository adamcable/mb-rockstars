// Store screenshots of MB Rockstars 1.6.0 (Claude, 20 Dec 2026; from shots_153.cjs) for Google Play (phone, 7in tablet) and the App Store (6 iPhone sizes).
// Usage: node shots_160.cjs <outdir> [scene ...]   -> <outdir>/<size>/<scene>.png
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const GAME = 'file:///C:/Users/Adam/Documents/brass-blitz/index.html';
const OUT = process.argv[2];
const ONLY = process.argv.slice(3);
const SIZES = {
  phone:     { width: 360, height: 640, dpr: 3 },   // 1080 x 1920
  tablet7:   { width: 600, height: 960, dpr: 2 },   // 1200 x 1920
  'iphone-6.9': { width: 440, height: 956, dpr: 3 },  // 1320 x 2868
  'iphone-6.7': { width: 430, height: 932, dpr: 3 },  // 1290 x 2796
  'iphone-6.5': { width: 428, height: 926, dpr: 3 },  // 1284 x 2778
  'iphone-6.5-old': { width: 414, height: 896, dpr: 3 },  // 1242 x 2688
  'iphone-6.3': { width: 402, height: 874, dpr: 3 },  // 1206 x 2622
  'iphone-6.1': { width: 393, height: 852, dpr: 3 },  // 1179 x 2556
};
const b = (score, bpm) => ({ score, bpm });
const SEED = {
  name: 'Rockstar', avatar: '🎺', coins: 486, xp: 2140, sound: true, game: 'valve', level: 3, mode: 'gig', played: 41, mb: 1,
  clef: 'treble', inst: 'v3', trouble: {}, tab: 0,
  best: { 'note-1': b(620, 31), 'note-2': b(410, 22), 'note-3': b(280, 15), 'find-1': b(450, 24), 'find-2': b(260, 14),
          'valve-1': b(540, 27), 'valve-2': b(300, 17), 'valve-3': b(220, 12), 'key-1': b(380, 20), 'key-2': b(240, 13),
          'length-1': b(500, 26), 'length-2': b(330, 18), 'rest-1': b(420, 22), 'time-1': b(360, 19), 'rhythm-1': b(210, 9),
          'sign-1': b(470, 25), 'sign-2': b(350, 19), 'sign-3': b(260, 14), 'phrase-1': b(390, 21), 'road-1': b(310, 16),
          'road-2': b(240, 12), 'hear-1': b(200, 9), 'read-1': b(280, 14), 'pitch-1': b(260, 11), 'beat-1': b(330, 15) },
};
const play = (setup, extra = '') => `${setup}; start(); ${extra}; draw()`;
const SCENES = [
  ['01-home', `S.tab=0; showHome()`],
  ['02-home-expression', `S.tab=2; showHome()`],
  ['03-name-that-note', play(`S.game='note'; S.clef='treble'; S.level=2; S.mode='gig'`, `G.score=340; G.streak=7; G.correct=11; G.total=12; G.t0=performance.now()-23000`)],
  ['04-valve-rush', play(`S.game='valve'; S.inst='v3'; S.level=2; S.mode='practice'`, `G.score=180; G.streak=4; G.correct=6; G.total=7`)],
  ['05-trombone-slide', play(`S.game='valve'; S.inst='slide'; S.level=1; S.mode='practice'`, `G.score=120; G.streak=3; G.correct=4; G.total=5`)],
  ['06-signs-symbols', play(`S.game='sign'; S.level=1; S.mode='gig'`, `G.score=290; G.streak=6; G.correct=10; G.total=11; G.t0=performance.now()-27000`)],
  ['07-road-map', play(`S.game='road'; S.level=4; S.mode='practice'`, `G.score=160; G.streak=3; G.correct=5; G.total=6`)],
  ['08-read-the-part', play(`S.game='read'; S.level=4; S.mode='practice'`, `G.score=210; G.streak=5; G.correct=7; G.total=8`)],
  ['09-hear-it', play(`S.game='hear'; S.level=1; S.mode='practice'`, `G.score=140; G.streak=4; G.correct=5; G.total=5`)],
  ['10-phrasing', play(`S.game='phrase'; S.level=1; S.mode='practice'`, `G.score=150; G.streak=5; G.correct=6; G.total=6`)],
  ['11-key-signatures', play(`S.game='key'; S.level=2; S.mode='practice'`, `G.score=150; G.streak=5; G.correct=5; G.total=6`)],
  ['12-results', `S.game='key'; S.level=2; S.mode='gig'; start(); G.score=520; G.correct=24; G.total=27; G.bestStreak=14;
     G.topics={'Sharp keys':{n:13,ok:13},'Flat keys':{n:14,ok:11}}; G.mix={'A♭ major\u0001E♭ major':2,'F major\u0001B♭ major':1};
     G.slow={'E major':5200}; G.t0=performance.now()-60000; finish(); document.querySelectorAll('.confetti').forEach(c=>c.remove())`],
  ['14-play-the-note', `navigator.mediaDevices.getUserMedia=()=>new Promise(()=>{}); S.game='pitch'; S.pinst='cornet'; S.level=1; S.mode='practice'; start();
     G.score=150; G.streak=5; G.correct=5; G.total=5; draw(); const q=G.q;
     document.querySelector('#tread').innerHTML="You're playing "+accHTML(q.name)+"<small>in tune</small>";
     const n=document.querySelector('#needle'); n.className='on ok'; n.style.left='53%'`],
  ['15-find-the-beat', `S.game='beat'; S.level=3; S.mode='practice'; start(); G.score=120; G.streak=4; G.correct=4; G.total=4; draw(); beatTap(G.q,G.q.owners[1])`],
  ['13-levels', `S.game='road'; S.mode='gig'; pickedLevel=2; S.level=2; levels()`],
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const errors = [];
  for (const [sz, v] of Object.entries(SIZES)) {
    for (const [name, code] of SCENES) {
      if (ONLY.length && !ONLY.includes(name)) continue;
      const page = await browser.newPage();
      page.on('pageerror', e => errors.push(`${sz}/${name}: ${e.message}`));
      await page.setViewport({ width: v.width, height: v.height, deviceScaleFactor: v.dpr, isMobile: true, hasTouch: true });
      // same random questions at every size, so the sets match
      await page.evaluateOnNewDocument((seed, rs) => {
        localStorage.setItem('brassblitz.v1', seed);
        let s = rs; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
      }, JSON.stringify(SEED), [...name].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, +(process.env.RSEED || 7)));
      await page.goto(GAME, { waitUntil: 'load' });
      await page.evaluate(code => (0, eval)(code), code);
      await new Promise(r => setTimeout(r, 500));
      await page.evaluate(() => { document.querySelectorAll('.countdown').forEach(d => d.remove()); window.scrollTo(0, 0); });
      fs.mkdirSync(path.join(OUT, sz), { recursive: true });
      await page.screenshot({ path: path.join(OUT, sz, `${name}.png`) });
      await page.close();
    }
  }
  await browser.close();
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
})();
