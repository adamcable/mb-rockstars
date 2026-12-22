// BB Rockstars simulator test driver (Claude, 15 Dec 2026).
// Only added to the app by .github/workflows/sim-test.yml; never part of a real build.
// It plays through every game the way a reviewer would. It asks the shell script (simtest.sh)
// for real touches by logging "AUTOTEST TAP x y", and for screenshots with "AUTOTEST SHOT name".
// If no real touch arrives (no tap tool, or iPad compatibility mode) it clicks from JavaScript instead.
(function(){
  const T0=performance.now();
  const LOG=(...a)=>console.log('AUTOTEST '+a.join(' ')+' @'+((performance.now()-T0)/1000).toFixed(1));
  // Watchdog: if the app's main thread is blocked for over a second, timers fire late; log it
  let step='start', lastBeat=performance.now(), stalls=0;
  setInterval(()=>{ const now=performance.now(), late=now-lastBeat-250; lastBeat=now;
    if(late>1000){ stalls++; LOG('STALL', Math.round(late)+'ms', 'during', step.replace(/\s+/g,'_')); } },250);
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  let fails=0, errors=0, realTaps=0, jsTaps=0, mode='probe';
  window.addEventListener('error',e=>{ errors++; LOG('ERROR', e.message, (e.filename||'').split('/').pop()+':'+e.lineno); });
  window.addEventListener('unhandledrejection',e=>{ errors++; LOG('ERROR rejection', String(e.reason)); });
  const fail=(...a)=>{ fails++; LOG('FAIL', ...a); };
  const appEl=()=>document.getElementById('app');
  const q=s=>document.querySelector(s);

  let clicked=null;
  document.addEventListener('click',e=>{ clicked=e.target; },true);

  async function shot(name){ LOG('SHOT', name); await sleep(1300); }

  async function waitFor(fn, ms, what){
    const t0=Date.now();
    while(Date.now()-t0<ms){ try{ const v=fn(); if(v) return v; }catch(e){} await sleep(80); }
    if(what) fail('timeout waiting for', what);
    return null;
  }

  async function tap(sel,label){
    const el=typeof sel==='string'?q(sel):sel;
    if(!el){ fail('missing', typeof sel==='string'?sel:'element', label||''); return false; }
    if(el.disabled){ fail('disabled', label||sel); return false; }
    const r0=el.getBoundingClientRect();
    if(r0.top<60 || r0.bottom>innerHeight-40){ el.scrollIntoView({block:'center'}); await sleep(350); }
    const r=el.getBoundingClientRect();
    if(!r.width||!r.height){ fail('invisible', label||sel); return false; }
    const x=Math.round(r.left+r.width/2), y=Math.round(r.top+r.height/2);
    if(mode!=='js'){
      clicked=null;
      LOG('TAP', x, y, (label||'').replace(/\s+/g,'_'));
      const hit=await waitFor(()=>clicked, mode==='probe'?10000:5000);
      if(hit){
        realTaps++;
        if(mode==='probe'){ mode='real'; LOG('MODE real touches'); }
        if(!(el===hit||el.contains(hit))) fail('touch at',x,y,'landed on', hit.tagName+'.'+hit.className, 'not', label||sel);
        return true;
      }
      if(mode==='probe'){ mode='js'; LOG('MODE javascript clicks (no real touch arrived)'); }
      else fail('real touch did not arrive for', label||sel);
    }
    jsTaps++; el.click(); return true;
  }

  function layoutCheck(where){
    const de=document.documentElement;
    if(de.scrollWidth>innerWidth+1) fail('page wider than screen on', where, de.scrollWidth, '>', innerWidth);
    document.querySelectorAll('img').forEach(i=>{ if(i.complete && !i.naturalWidth) fail('image did not load on', where, i.src.slice(0,60)); });
    const a=appEl(); if(!a||!a.innerText.trim()) fail('blank screen on', where);
  }

  // Answer the current question: right most of the time, wrong now and then
  async function answer(n){
    const g=G, cur=g.q, wrong=(n%6===4);
    if(cur.kind){
      const opts=[...document.querySelectorAll('.opt')];
      let i=cur.ans; if(wrong) i=(cur.ans+1)%opts.length;
      if(cur.kind==='rhythm'||cur.sched) await waitFor(()=>!cur.busy, 15000, 'sound to finish playing');
      return tap(`.opt[data-i="${i}"]`, `answer ${i}`);
    }
    if(g.game==='note'){
      let i=g.opts.indexOf(cur.name); if(wrong) i=(i+1)%g.opts.length;
      return tap(`.opt[data-i="${i}"]`, `note ${g.opts[i]}`);
    }
    if(slideInst(g.v)){
      const p=wrong ? (cur.pos.includes(7)?1:7) : cur.pos[0];
      return tap(`.pbtn[data-p="${p}"]`, `slide ${p}`);
    }
    const fing=wrong ? (cur.fings.includes('2')?'13':'2') : cur.fing;
    for(const v of fing.split('')) await tap(`.valve[data-v="${v}"]`, `valve ${v}`);
    return tap('#blow', 'blow');
  }

  async function playGame(game, level, gameMode, variant){
    LOG('STEP', game, 'level', level, gameMode, variant||''); step=game+' '+(variant||'');
    // Home shows one section at a time (three tabs), so open the tab this game is in
    if(!q(`[data-g="${game}"]`)){ await tap(`[data-tab="${tabOfGame(game)}"]`, `tab for ${game}`); await waitFor(()=>q(`[data-g="${game}"]`), 4000); }
    if(!await tap(`[data-g="${game}"]`, `game ${game}`)) return;
    await waitFor(()=>q('#go'), 4000, 'level screen for '+game);
    if(variant) await tap(`[data-vk="${variant}"]`, `variant ${variant}`);
    await tap(`[data-l="${level}"]`, `level ${level}`);
    await tap(`[data-m="${gameMode}"]`, `mode ${gameMode}`);
    layoutCheck('levels '+game);
    await shot(`${game}${variant?'-'+variant:''}-levels`);
    const tGo=performance.now();
    await tap('#go', 'play');
    if(!await waitFor(()=>G && q('#quit'), 20000, 'game to start: '+game)){ await shot(`${game}-stuck-start`); return recover(); }
    const startMs=Math.round(performance.now()-tGo);
    LOG(startMs>4000?'SLOWSTART':'INFO', 'play to first question took', startMs+'ms', game);
    const t0=Date.now(); let n=0, lastQ=null;
    while(G){
      if(Date.now()-t0>(gameMode==='gig'?110000:240000)){ fail('game never ended:', game); await shot(`${game}-stuck`); return recover(); }
      const cur=await waitFor(()=>G && !G.lock && G.q!==lastQ && G.q, 6000);
      if(!cur){ if(!G) break; if(G.lock) continue; fail('no new question in', game); await shot(`${game}-stuck-q`); return recover(); }
      lastQ=cur;
      if(n===1){ layoutCheck('play '+game); await shot(`${game}${variant?'-'+variant:''}-play`); if(!G) break; }
      await answer(n++);
      if(n===5){ await sleep(150); await shot(`${game}${variant?'-'+variant:''}-answered`); }
    }
    if(!await waitFor(()=>q('#again'), 8000, 'results screen for '+game)){ await shot(`${game}-no-results`); return recover(); }
    LOG('RESULT', game, 'answers', n, (q('.big')||{}).textContent);
    layoutCheck('results '+game);
    await shot(`${game}${variant?'-'+variant:''}-results`);
    await tap('#hm', 'levels');
    await waitFor(()=>q('#back'), 4000, 'level screen after results');
    await tap('#back', 'back to games');
    await waitFor(()=>q('[data-g]'), 4000, 'home after '+game);
  }
  function recover(){ try{ if(G){ stopBus(G.q); G=null; } document.querySelectorAll('.countdown').forEach(d=>d.remove()); showHome(); }catch(e){ fail('recover', e.message); } }

  async function run(){
    LOG('START', navigator.userAgent.replace(/\s+/g,'_'), innerWidth+'x'+innerHeight, 'dpr', devicePixelRatio);
    await sleep(4000);    // let the splash screen finish
    await shot('01-launch');
    if(!await waitFor(()=>q('[data-g]'), 10000, 'home screen')){ await shot('home-missing'); return done(); }
    layoutCheck('home');
    LOG('INFO games on home:', document.querySelectorAll('[data-g]').length);
    await tap('#av', 'avatar');
    await tap('#snd', 'sound off'); await tap('#snd', 'sound on');
    await tap('#pn', 'name');
    const inp=await waitFor(()=>q('#ni'), 3000, 'name box');
    if(inp){
      LOG('TYPE', 'Reviewer');
      await waitFor(()=>inp.value==='Reviewer', 6000);
      if(inp.value!=='Reviewer'){ LOG('INFO typing did not arrive, setting the name from JavaScript'); inp.value='Reviewer'; }
      await shot('02-rename');
      LOG('INFO name box focused:', document.activeElement===inp);
      inp.blur(); await sleep(400);
      if(q('#ni')===inp && inp.onblur){ LOG('INFO blur event did not fire, calling the handler'); inp.onblur(); await sleep(300); }
      if(!/Reviewer/.test((q('#pn')||{}).textContent||'')) fail('name did not save');
    }
    await shot('03-home');
    // Diagnostic: time every step of starting Time Signatures (22 Dec 2026)
    const wrap=(o,k,l)=>{ const f=o&&o[k]; if(typeof f!=='function') return LOG('INFO nowrap',l||k); o[k]=function(){ const t=performance.now(); try{ return f.apply(this,arguments); } finally{ const d=performance.now()-t; if(d>100) LOG('SLOWFN',(l||k),Math.round(d)+'ms','ended_'+new Date().toISOString().slice(11,19)); } }; };
    ['tsFit','barSVG','genBar','levels','showHome','start','draw','barDraw','resolve','rockstar','uiHTML','results','save'].forEach(k=>wrap(window,k));
    for(const g of ['time','key','sign','rest']) wrap(GAMES[g],'make','make-'+g);
    const AC=window.AudioContext||window.webkitAudioContext; if(AC) for(const k of ['resume','suspend','close','createGain','createOscillator','createBufferSource']) wrap(AC.prototype,k,'audio-'+k);
    let last=performance.now(); const beat=()=>{ const n=performance.now(); if(n-last>1000) LOG('FRAMEGAP',Math.round(n-last)+'ms','ended_'+new Date().toISOString().slice(11,19)); last=n; requestAnimationFrame(beat); }; beat();
    const plan=[['key',1,'practice'],['sign',1,'practice'],['time',1,'practice'],['key',2,'practice'],['sign',2,'practice'],['time',3,'practice'],['key',4,'practice'],['sign',4,'practice'],['rest',1,'practice'],['key',1,'practice'],['sign',1,'practice']];
    for(const p of plan){ try{ await playGame(...p); }catch(e){ fail('exception in', p[0], e.message); recover(); } }
    // quit in the middle of a game, then the Android-style back path
    try{
      if(!q('[data-g="key"]')){ await tap(`[data-tab="${tabOfGame('key')}"]`,'tab for key'); await waitFor(()=>q('[data-g="key"]'),4000); }
      await tap('[data-g="key"]','game key'); await waitFor(()=>q('#go'),4000,'key levels');
      await tap('[data-l="3"]','level 3'); await tap('[data-m="gig"]','mode gig'); await tap('#go','play');
      await waitFor(()=>G&&q('#quit'),6000,'gig start'); await sleep(1500);
      await tap('#quit','quit'); await waitFor(()=>!G&&q('#go'),3000,'levels after quit');
      await tap('#back','back'); await waitFor(()=>q('[data-g]'),3000,'home after quit');
    }catch(e){ fail('quit test', e.message); recover(); }
    await shot('99-home-end');
    done();
  }
  function done(){
    let saved=''; try{ saved=localStorage.getItem('brassblitz.v1')||''; }catch(e){}
    if(!saved) fail('progress was not saved to localStorage');
    LOG('DONE', 'fails', fails, 'errors', errors, 'stalls', stalls, 'realTaps', realTaps, 'jsTaps', jsTaps, 'saved', saved.length+'b');
  }
  if(document.readyState==='complete') run(); else window.addEventListener('load', run);
})();
