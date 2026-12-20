// Tests Play The Bar (v1.9): feeds a synthetic brass-like tone into the mic analyser and checks the marking.
const puppeteer = require('puppeteer-core');
const OUT = process.argv[2];
(async () => {
  const br = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--autoplay-policy=no-user-gesture-required'] });
  const pg = await br.newPage(); await pg.setViewport({ width: 360, height: 640, deviceScaleFactor: 2 });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file:///C:/Users/Adam/Documents/brass-blitz/index.html');
  console.log(await pg.evaluate(() => { const r = {}; for (const inst of ['cornet', 'btbn', 'bbass']) { S.pinst = inst;
    for (let l = 1; l <= 4; l++) { let bad = 0, prev = null; for (let i = 0; i < 200; i++) { const q = barQ(l, prev); if (!q) bad++; else prev = q; } r[inst + l] = bad; } } return JSON.stringify(r); }));
  async function run(inst, level, mode) {
    await new Promise(r => setTimeout(r, 3500));
    const res = await pg.evaluate((inst, level, mode) => new Promise(done => {
      S.pinst = inst; S.game = 'bar'; S.level = level; S.mode = 'practice'; start();
      const a = ac(true); MIC.an = a.createAnalyser(); MIC.an.fftSize = 8192; MIC.buf = new Float32Array(8192); MIC.stream = {getTracks:()=>[]};
      const q = G.q; barDraw(q);
      setTimeout(() => { barPlay(q, false); if (mode.startsWith('bleed')) { const g = a.createGain(); g.gain.value = 3; q.bus.connect(g); g.connect(MIC.an); }
        const mk = (midi, t, d) => { const f = 440 * Math.pow(2, (midi - 69) / 12), o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain();
          o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = f; o2.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.3, t + 0.02);
          g.gain.setValueAtTime(0.3, t + d - 0.05); g.gain.linearRampToValueAtTime(0, t + d - 0.02); o.connect(g); o2.connect(g); g.connect(MIC.an); o.start(t); o2.start(t); o.stop(t + d); o2.stop(t + d); };
        const lat = 0.03;   // pretend mic delay
        if (mode !== 'none' && mode !== 'bleednone') q.notes.forEach((i, k) => { const e = q.ev[i]; let t = q.on[k] + lat, m = e.snd, d = e.d * q.sx;
          if (mode === 'wrong' && k === 1) m += 2; if (mode === 'late' && k === 2) t += 0.25;
          if (mode === 'late' && k === 1) d = Math.min(d, 0.25 + d - 0.1);
          if (mode === 'oct' ) m -= 12;
          mk(m, t, d); });
        setTimeout(() => done({ sig: q.sig, marks: q.marks.map(m => m.t).join(''), hint: $('#phint').innerText.replace(/\n/g, ' | '), frames: q.frames.length,
          voiced: q.frames.filter(f => f.m != null).length }), (q.end - a.currentTime) * 1000 + 1200);
      }, 300);
    }), inst, level, mode);
    await pg.screenshot({ path: `${OUT}/bar-${inst}-L${level}-${mode}.png` });
    console.log(inst, level, mode, JSON.stringify(res));
  }
  await run('cornet', 3, 'bleed'); await run('bbass', 2, 'bleed'); await run('cornet', 2, 'bleednone'); if (process.argv[3]) { console.log('errors', errs); await br.close(); return; }
  await run('bbass', 4, 'perfect');
  await run('cornet', 2, 'wrong'); await run('cornet', 1, 'late'); await run('cornet', 1, 'none'); await run('cornet', 2, 'oct');
  console.log('errors', errs); await br.close();
})();
