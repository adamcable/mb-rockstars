// Tests the uneven time signatures in Tap The Rhythm level 5 (v1.10.4): bar lengths, groups, clicks, count-in, and full rounds with simulated taps.
const puppeteer = require('puppeteer-core');
const OUT = process.argv[2];
(async () => {
  const br = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new',
    args: ['--autoplay-policy=no-user-gesture-required'] });
  const pg = await br.newPage(); await pg.setViewport({ width: 320, height: 568, deviceScaleFactor: 2 });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file:///C:/Users/Adam/Documents/brass-blitz/index.html');
  console.log(await pg.evaluate(() => { const n = {}, grp = {}, sigs = {}, bad = []; let prev = null;
    for (let i = 0; i < 6000; i++) { const q = tapQ(5, prev); if (!q) { bad.push('null'); continue; } prev = q;
      n[q.ts] = (n[q.ts] || 0) + 1; (sigs[q.ts] = sigs[q.ts] || new Set()).add(q.sig);
      const len = q.ev.reduce((a, e) => a + e.d, 0); if (len !== TS[q.ts].len) bad.push(q.sig + ' length ' + len);
      if (!topicTip(q.topic)) bad.push('no tip: ' + q.topic);
      if (q.grp) { const g = q.ts + ' ' + q.grp.join('+'); grp[g] = (grp[g] || 0) + 1; const u = q.ts === '5/4' ? 4 : 2; let b = 0;
        if (q.grp.reduce((a, x) => a + x, 0) !== TS[q.ts].beats) bad.push('groups ' + g);
        q.grp.forEach(x => { if (!q.ev.some(e => e.at === b * u)) bad.push('no note at group start ' + q.sig); b += x; }); }
      if (q.notes.length < 3) bad.push('few notes ' + q.sig); }
    const others = [1, 2, 3, 4].map(l => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(tapQ(l, null).ts); return l + ':' + [...s].join(' '); });
    return JSON.stringify({ n, grp, different: Object.fromEntries(Object.entries(sigs).map(([k, v]) => [k, v.size])), others, bad: bad.slice(0, 8), badCount: bad.length }, null, 1); }));
  let fails = 0; const seen = new Set();
  for (const [ts, mode] of [['7/8', 'perfect'], ['5/8', 'perfect'], ['5/4', 'perfect'], ['6/8', 'perfect'], ['7/8', 'sloppy']]) {
    await pg.reload();
    await pg.evaluate((ts) => { S.game = 'tap'; S.level = 5; S.mode = 'practice'; const keep = TP_LV[5].ts; TP_LV[5].ts = [ts]; start(); }, ts);
    const nm = ts.replace('/', '-') + '-' + mode; await pg.screenshot({ path: `${OUT}/${nm}-0.png` });
    const p = pg.evaluate((mode) => new Promise(done => { const q = G.q, cl = [], o = click; const y = () => document.querySelector('#tpad').offsetTop;
      const ys = new Set([y()]); click = (a, d, t, acc, v) => { cl.push(acc ? 'X' : '.'); return o(a, d, t, acc, v); };
      tapPlay(q, false); const iv = setInterval(() => ys.add(y()), 50);
      q.on.forEach((t, k) => { if (mode === 'sloppy' && k === 1) return; setTimeout(() => tapHit(q, performance.now()), (t - AC.currentTime) * 1000); });
      setTimeout(() => { clearInterval(iv); done({ sig: q.sig, grp: q.grp, clicks: cl.join(''), marks: q.marks.map(m => m.t).join(''), padY: [...ys], wide: document.documentElement.scrollWidth, hint: document.querySelector('#thint').innerText }); }, (q.end - AC.currentTime) * 1000 + 600); }), mode);
    await new Promise(r => setTimeout(r, 1500)); await pg.screenshot({ path: `${OUT}/${nm}-1.png` });
    const r = await p; await pg.screenshot({ path: `${OUT}/${nm}-2.png` });
    const good = !r.marks.includes('✗') === (mode === 'perfect') && r.wide <= 320 && r.padY.length === 1; if (!good) fails++;
    console.log(good ? 'ok  ' : 'FAIL', ts, mode, JSON.stringify(r)); }
  console.log(fails || errs.length ? 'PROBLEMS' : 'ALL PASS', errs); await br.close();
})();
