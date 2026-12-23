// Checks and pictures for 1.10.3: Find The Beat sound bars and the count-in. Usage: node shots_1103.cjs <out folder>
const pp=require('puppeteer-core');const O=process.argv[2];
(async()=>{const br=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',args:['--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.setViewport({width:360,height:640,deviceScaleFactor:1.5});await p.goto('file:///C:/Users/Adam/Documents/brass-blitz/index.html');
const shots=[];const snap=async n=>{shots.push(await p.screenshot({encoding:'base64'}));};
const beat=async(l,f,steps,wrong)=>{await p.reload();return p.evaluate((l,f,steps,wrong)=>{S.sound=false;S.game='beat';S.level=l;S.mode='practice';start();const t=new Function('q','return '+f);let q;for(let i=0;i<4000;i++){q=beatQ(l,null);if(t(q))break;}G.q=q;draw();for(let i=0;i<steps;i++)beatTap(q,q.owners[q.step-1]);if(wrong)beatTap(q,(q.owners[q.step-1]+1)%q.ev.length);},l,f,steps,wrong);};
await beat(1,'q.ts==="4/4"&&q.ev[0].d===8&&q.ev.length<5',0);await snap();
await beat(1,'q.ts==="4/4"&&q.ev[0].d===8&&q.ev.length<5',1);await snap();
await beat(1,'q.ts==="4/4"&&q.ev[0].d===8&&q.ev.length<5',0,true);await snap();
await beat(3,'q.topic==="Syncopation and the beat"&&q.ev.length>7&&q.ev.some(e=>e.rest)',2);await snap();
await beat(5,'q.ts==="12/8"&&q.ev.length>10',2,true);await snap();
await beat(5,'q.ts==="5/4"&&q.ev.length>12',2);await snap();
for(const [g,f] of [['tap','q.ts==="4/4"'],['tap','q.ts==="2/4"']]){
 await p.reload();await p.evaluate((g,f)=>{S.game=g;S.level=1;S.mode='practice';start();const t=new Function('q','return '+f);let q;for(let i=0;i<3000;i++){q=GAMES[g].make(1,null);if(t(q))break;}G.q=q;draw();},g,f);await snap();
 const pads=await p.evaluate(()=>{const y=()=>Math.round(document.querySelector('#tpad').getBoundingClientRect().top),a=[y()];tapPlay(G.q,false);a.push(y());window.__y=y;return a;});
 await p.waitForFunction(()=>document.querySelectorAll('.cin i.done').length===2,{timeout:8000});await snap();
 await p.waitForFunction(()=>document.querySelector('.tpad.live'),{timeout:8000});pads.push(await p.evaluate(()=>window.__y()));await snap();console.log(g,f,'pad top before/count/live',pads);}
const q=await br.newPage();await q.setViewport({width:1460,height:1300});await q.setContent('<body style="margin:0;background:#888;display:grid;grid-template-columns:repeat(6,1fr);gap:6px">'+shots.map(x=>'<img style="width:100%" src="data:image/png;base64,'+x+'">').join(''));await q.screenshot({path:O+'/sheet.png',fullPage:true});
console.log('errors',errs);await br.close();})();
