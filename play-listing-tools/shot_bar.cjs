// Screenshots of Play The Bar layouts (v1.9) for a visual check.
const puppeteer = require('puppeteer-core');
(async () => { const br = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
  const pg = await br.newPage(); await pg.setViewport({ width: 360, height: 640, deviceScaleFactor: 2 });
  await pg.goto('file:///C:/Users/Adam/Documents/brass-blitz/index.html');
  for (const [inst, l] of [['btbn', 4], ['cornet', 4], ['cornet', 3]]) {
    await pg.evaluate((inst, l) => { S.pinst = inst; S.game = 'bar'; S.level = l; S.mode = 'gig'; start();
      for (let i = 0; i < 30; i++) { const q = barQ(l, null); if (q.ev.some(e => !e.rest && e.y <= 76) || inst === 'btbn') { G.q = q; break; } }
      draw(); G.q.marks = G.q.notes.map((i, k) => ({ i, t: k % 2 ? '✗' : '✓', c: k % 2 ? 'bad' : 'ok' })); barDraw(G.q); }, inst, l);
    await pg.screenshot({ path: process.argv[2] + `/lay-${inst}-${l}.png`, clip: { x: 0, y: 60, width: 360, height: 260 } }); }
  await br.close(); })();
