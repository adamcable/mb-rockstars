// Tests Tap The Rhythm (v1.8): builds questions on every level, then plays bars with simulated taps.
const puppeteer = require('puppeteer-core');
const OUT = process.argv[2];
(async () => {
  const br = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new',
    args: ['--autoplay-policy=no-user-gesture-required'] });
  const pg = await br.newPage(); await pg.setViewport({ width: 360, height: 640, deviceScaleFactor: 2 });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file:///C:/Users/Adam/Documents/brass-blitz/index.html');
  if (!process.argv[3]) console.log(await pg.evaluate(() => { const r = {};
    for (let l = 1; l <= 5; l++) { let prev = null, topics = {}, bad = 0; for (let i = 0; i < 300; i++) { const q = tapQ(l, prev); if (!q) { bad++; continue; } topics[q.topic] = (topics[q.topic] || 0) + 1; prev = q; } r[l] = { bad, topics }; }
    return JSON.stringify(r, null, 1); }));
  // home screen with the new card
  await pg.evaluate(() => { S.tab = 1; home && home(); }).catch(() => {});
  await pg.screenshot({ path: OUT + '/home.png' });
  async function run(level, mode) { await new Promise(r => setTimeout(r, 3000));
    await pg.evaluate((level) => { S.game = 'tap'; S.level = level; S.mode = 'practice'; start(); }, level);
    await pg.screenshot({ path: `${OUT}/L${level}-${mode}-0.png` });
    const res = await pg.evaluate((mode) => new Promise(done => {
      const q = G.q; tapPlay(q, false);
      q.on.forEach((t, k) => { if (mode === 'none') return; if (mode === 'sloppy' && k === 1) return;
        const jitter = mode === 'lag' ? 0.08 : mode === 'sloppy' && k === 0 ? -0.25 : 0;
        setTimeout(() => tapHit(q, performance.now()), (t + jitter - AC.currentTime) * 1000); });
      if (mode === 'extra') setTimeout(() => tapHit(q, performance.now()), (q.end - 0.02 - AC.currentTime) * 1000);
      setTimeout(() => done({ sig: q.sig, state: q.state, marks: q.marks.map(m => m.t).join(''), hint: document.querySelector('#thint') && document.querySelector('#thint').innerText,
        stage: document.querySelector('#stage').className, lat: AC.outputLatency, ts: !!AC.getOutputTimestamp }), (q.end - AC.currentTime) * 1000 + 700);
    }), mode);
    await pg.screenshot({ path: `${OUT}/L${level}-${mode}-1.png` });
    console.log(level, mode, JSON.stringify(res));
  }
  if (!process.argv[3]) for (const l of [1, 2, 3, 4, 5]) await run(l, 'perfect');
  await run(1, 'none'); await run(5, 'sloppy');
  // listen-first demo
  await pg.evaluate(() => { S.game = 'tap'; S.level = 5; S.mode = 'gig'; start(); tapPlay(G.q, true); });
  await new Promise(r => setTimeout(r, 1200)); await pg.screenshot({ path: OUT + '/demo.png' });
  console.log('errors', errs);
  await br.close();
})();
