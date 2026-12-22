// Store screenshots for BB Rockstars 1.10.2 (Claude, 22 Dec 2026; scenes from shots_160.cjs, five pages at a time). usage: node shots_1102.cjs <outdir>
const puppeteer=require('puppeteer-core'),path=require('path'),fs=require('fs');const OUT=process.argv[2];
const src=fs.readFileSync(path.join(__dirname,'shots_160.cjs'),'utf8');
const {SEED,SCENES,SIZES}=new Function(src.slice(src.indexOf('const SIZES'),src.indexOf('(async'))+';return {SEED,SCENES,SIZES}')();
const play=(a,b='')=>`${a}; start(); ${b}; draw()`;
SCENES.push(['16-tap-the-rhythm',play(`S.game='tap'; S.level=2; S.mode='practice'`,`G.score=170; G.streak=6; G.correct=6; G.total=6`)+`; G.q.marks=G.q.notes.map(i=>({i,t:'✓',c:'ok'})); tapDraw(G.q); document.querySelector('#thint').textContent='Spot on: every note in time!'; coachMood(true)`],
 ['17-play-the-bar',`navigator.mediaDevices.getUserMedia=()=>new Promise(()=>{}); S.game='bar'; S.pinst='cornet'; S.level=2; S.mode='practice'; start(); G.score=220; G.streak=7; G.correct=7; G.total=7; draw();
   G.q.marks=G.q.notes.map(i=>({i,t:'✓',c:'ok'})); barDraw(G.q); document.querySelector('#phint').textContent='Spot on: right notes, right rhythm!'; coachMood(true)`]);
const WANT=['01-home','03-name-that-note','04-valve-rush','05-trombone-slide','06-signs-symbols','07-road-map','08-read-the-part','12-results','16-tap-the-rhythm','17-play-the-bar'];
(async()=>{const br=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),err=[],q=[];
 for(const sz of ['phone','tablet7','iphone-6.9','iphone-6.5','iphone-6.3'])for(const s of SCENES)if(WANT.includes(s[0]))q.push([sz,...s]);
 await Promise.all(Array.from({length:1},async()=>{let j;while(j=q.shift()){const [sz,name,code]=j,v=SIZES[sz],p=await br.newPage();p.on('pageerror',e=>err.push(sz+'/'+name+': '+e.message));
  await p.setViewport({width:v.width,height:v.height,deviceScaleFactor:v.dpr,isMobile:true,hasTouch:true});
  await p.evaluateOnNewDocument((seed,rs)=>{localStorage.setItem('brassblitz.v1',seed);let s=rs;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}},JSON.stringify(SEED),[...name].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7));
  await p.goto('file:///C:/Users/Adam/Documents/brass-blitz/index.html');await p.evaluate(c=>(0,eval)(c),code);await new Promise(r=>setTimeout(r,500));
  await p.evaluate(()=>{document.querySelectorAll('.countdown,.confetti').forEach(d=>d.remove());scrollTo(0,0)});fs.mkdirSync(path.join(OUT,sz),{recursive:true});await p.screenshot({path:path.join(OUT,sz,name+'.png')});await p.close();}}));
 await br.close();console.log(err.join('\n')||'no page errors');})();
