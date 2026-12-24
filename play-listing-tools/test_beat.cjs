// Find The Beat (v1.10.3): on 200 random bars per level, tapping exactly where a beat falls in time must count as right,
// and every number must sit on its own note's bar, inside the picture, clear of the other numbers. Usage: node test_beat.cjs
const pp=require('puppeteer-core');(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.setViewport({width:320,height:640});await p.goto('file:///C:/Users/Adam/Documents/brass-blitz/index.html');
const r=await p.evaluate(()=>{const bad={},add=k=>bad[k]=(bad[k]||0)+1;let n=0,mid=0,gap=99;S.sound=false;window.resolve=()=>{};S.game='beat';S.level=1;S.mode='practice';start();
 for(let l=1;l<=5;l++)for(let i=0;i<200;i++){const q=beatQ(l,null);G.q=q;G.lock=false;draw();n++;
  while(q.step<=q.n){const k=q.owners[q.step-1],e=q.ev[k],f=((q.step-1)*q.blen-e.at)/e.d;if(f)mid++;const bars=[...document.querySelectorAll('.hold')];if(bars.length!==q.ev.length){add('bar count');break;}
   const c=bars[k].getBoundingClientRect(),hit=document.querySelectorAll('.hit')[k].getBoundingClientRect(),x=hit.left+hit.width*(14.5/ (hit.width/c.width*bars[k].width.baseVal.value))*1+hit.width*f;
   const t=document.elementFromPoint(Math.min(x,innerWidth-1),c.top+c.height/2);const was=q.step;if(!t||!t.classList.contains('hit')){add('tap missed');break;}t.dispatchEvent(new MouseEvent('click',{bubbles:true}));
   if(q.step!==was+1||q.marks.length){add('right tap marked wrong L'+l);break;}}
  const pl=[...document.querySelectorAll('.bm rect')].map(x=>x.getBoundingClientRect()),sv=document.querySelector('.staff').getBoundingClientRect(),bars=[...document.querySelectorAll('.hold')].map(x=>x.getBoundingClientRect());
  if(pl.length!==q.n)add('numbers '+pl.length+'/'+q.n);
  pl.forEach((a,j)=>{const m=(a.left+a.right)/2,o=bars[q.owners[j]];if(m<o.left-1||m>o.right+1)add('number off its bar');{const k=sv.width/document.querySelector('.staff').viewBox.baseVal.width,g=Math.min(a.left-o.left,o.right-a.right,a.top-o.top,o.bottom-a.bottom)/k;gap=Math.min(gap,g);if(g<2.4)add('number touches its box');const d=document.querySelectorAll('.bm text')[j].getBoundingClientRect();if(d.left<a.left-.2||d.right>a.right+.2)add('digit wider than its marker');}if(a.right>sv.right||a.bottom>sv.bottom)add('cut off');pl.slice(j+1).forEach(c=>{if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>.5)add('numbers overlap');});});}
 return{n,mid,gap,bad};});
console.log(JSON.stringify(r),errs);await b.close();const ok=!errs.length&&!Object.keys(r.bad).length;console.log(ok?'ALL PASS':'FAULTS');process.exit(ok?0:1);})();
