// v1.10: plays every level of every game to the results screen (alternate right/wrong answers), checks the star's reaction,
// saved progress, all 10 star looks, leftover emoji and small-phone layout. Usage: node test_all.cjs
const pp=require('puppeteer-core');const URL='file:///C:/Users/Adam/Documents/brass-blitz/index.html';
(async()=>{const br=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const bad=[];let n=0;
const open=async(w,h,seed)=>{const p=await br.newPage();p.on('pageerror',e=>bad.push('ERR '+e.message));await p.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await p.evaluateOnNewDocument(s=>{if(s)localStorage.setItem('brassblitz.v1',s);const st=window.setTimeout.bind(window);window.setTimeout=(f,t,...a)=>st(f,(t||0)/40,...a);navigator.mediaDevices&&(navigator.mediaDevices.getUserMedia=()=>new Promise(()=>{}))},seed);await p.goto(URL);return p;};
const first=await open(360,640);const jobs=await first.evaluate(()=>Object.entries(GAMES).flatMap(([k,g])=>g.levels.flatMap(l=>(k==='valve'?['v3','v4','slide','bass']:[null]).map(i=>[k,l.n,i]))));await first.close();
await Promise.all(Array.from({length:5},async(_,wk)=>{const p=await open(wk%2?320:360,640);let j;while(j=jobs.shift()){n++;const r=await p.evaluate(async([k,l,inst])=>{
  const EMO=/[\u{1F300}-\u{1FAFF}]/u,out=[];S.game=k;S.level=l;S.mode='practice';S.sound=false;if(inst)S.inst=inst;pickedLevel=l;levels();if(!document.querySelector('.lvhead .icon'))out.push('no icon');start();
  const over=()=>document.documentElement.scrollWidth-innerWidth;let moods=new Set(),i=0;
  while(G&&i++<60){const q=G.q,ok=i%2===1,t0=G.total;await new Promise(r=>setTimeout(r,1));if(over()>0)out.push('wide by '+over());if(EMO.test(app.innerText))out.push('emoji '+app.innerText.match(EMO)[0]);
   if(k==='tap')resolve(ok,'x',null,null);else if(k==='pitch')ok?resolve(true,'x'):pitchSkip(q);else if(k==='bar')ok?resolve(true,'x'):barSkip(q);
   else if(k==='beat'){let g=0;while(G&&G.q===q&&!G.lock&&g++<20)beatTap(q,ok?q.owners[q.step-1]:(q.owners[q.step-1]+1)%q.ev.length)}
   else if(k==='note')app.querySelectorAll('.opt')[G.opts.findIndex(o=>(o===q.name)===ok)].click();
   else if(k==='valve'&&document.querySelector('.pbtn'))app.querySelectorAll('.pbtn')[[1,2,3,4,5,6,7].find(x=>q.pos.includes(x)===ok)-1].click();
   else if(k==='valve'){if(ok)[...q.fing].forEach(v=>app.querySelector('[data-v="'+v+'"]').click());else if(q.fing==='')app.querySelector('[data-v="1"]').click();$('#blow').click();}
   else app.querySelectorAll('.opt')[ok?q.ans:(q.ans+1)%q.opts.length].click();
   if(!G||G.total!==t0+1){out.push('answer not counted at '+i);break;}
   const c=document.querySelector('#cstar').className;if(!c.includes(ok?'yes':'no'))out.push('mood '+c+' '+ok);moods.add(c);
   for(let w=0;w<300&&G&&G.lock;w++)await new Promise(r=>setTimeout(r,40));}
  for(let w=0;w<100&&G;w++)await new Promise(r=>setTimeout(r,40));
  if(!/Practice done!/.test(app.innerText))out.push('no results screen');if(over()>0)out.push('results wide');if(EMO.test(app.innerText))out.push('emoji on results');return out;},j);
  if(r.length)bad.push(j.join('/')+': '+[...new Set(r)].join('; '));}await p.close();}));
// an existing 1.9 player keeps everything
const old={name:'Sam',avatar:'🦊',coins:77,xp:1300,best:{'note-1':{score:500,bpm:20}},sound:false,played:9,game:'note',level:1,mode:'gig',clef:'treble',inst:'v3',trouble:{},tab:0};
const q=await open(320,568,JSON.stringify(old));const res=await q.evaluate(()=>{const t=app.innerText,o=[];for(const w of['Sam','77','Section Star','Carry on: Name That Note','1/5'])if(!t.includes(w))o.push('missing '+w);
 if(!app.querySelector('#av svg path').getAttribute('fill').startsWith('#ff7a6b'))o.push('look not kept');const seen=new Set();for(let i=0;i<10;i++){$('#av').click();seen.add($('#av').innerHTML)}if(seen.size!==10)o.push('looks '+seen.size);
 if(document.documentElement.scrollWidth>innerWidth)o.push('home wide at 320');$('#pn').click();$('#ni').value='Jo';$('#ni').blur();if(!app.innerText.includes('Jo'))o.push('rename');$('#snd').click();if(!S.sound)o.push('sound');return o;});
if(res.length)bad.push('saved player: '+res.join('; '));await br.close();console.log(n+' level runs');console.log(bad.length?bad.join('\n'):'ALL PASS');})();
