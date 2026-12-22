// Draws thousands of random road maps and written parts and measures whether any sign, word or mark overlaps another,
// a slur crosses a note, or a mark sits on a stave line. Usage: node test_notation.cjs [path to index.html]
const pp=require('puppeteer-core');const F=process.argv[2]||'C:/Users/Adam/Documents/brass-blitz/index.html';
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const p=await b.newPage();await p.goto('file:///'+F);
const r=await p.evaluate(()=>{const host=document.createElement('div');host.style.cssText='position:absolute;left:0;top:0;width:338px';document.body.append(host);const bad={},n={};
 const add=(k,h)=>{(bad[k]=bad[k]||{c:0,h}).c++;};
 const box=e=>{const q=e.getBBox();let x=q.x,y=q.y,w=q.width,h=q.height;if(e.tagName==='text'){y+=h*.2;h*=.6;}return[x,y,x+w,y+h];};
 const hit=(a,c)=>Math.min(a[2],c[2])-Math.max(a[0],c[0])>.3&&Math.min(a[3],c[3])-Math.max(a[1],c[1])>.3;
 const check=(kind,svg)=>{n[kind]=(n[kind]||0)+1;host.innerHTML=svg;const s=host.firstElementChild,vb=s.viewBox.baseVal;
  const M=[...s.querySelectorAll('text:not(.numt),.sgn,.volta,.artl,.ferm,.hair,.breath,.numc,.bpc')].filter(e=>!e.closest('.ts')).map(e=>({e,k:e.getAttribute('class')||e.tagName,b:box(e)}));
  M.forEach((m,i)=>{if(m.b[0]<vb.x-.5||m.b[1]<vb.y-.5||m.b[2]>vb.x+vb.width+.5||m.b[3]>vb.y+vb.height+.5)add(kind+': '+m.k+' cut off',svg);
   M.slice(i+1).forEach(o=>{const inside=(m.k==='volta'&&o.k==='vtxt');if(!inside&&hit(m.b,o.b))add(kind+': '+[m.k,o.k].sort().join(' x '),svg);});
   s.querySelectorAll('.stem').forEach(t=>{if(['ferm','dyn','dirx','hair','tempo'].includes(m.k)){const q=t.getBBox();if(hit(m.b,[q.x-1,q.y,q.x+1,q.y+q.height]))add(kind+': '+m.k+' x stem',svg);}});});
  s.querySelectorAll('.slur').forEach(c=>{const L=c.getTotalLength();s.querySelectorAll('ellipse').forEach(e=>{const cx=+e.getAttribute('cx'),cy=+e.getAttribute('cy');for(let t=0;t<=1;t+=.02){const q=c.getPointAtLength(L*t);if(((q.x-cx)/9.6)**2+((q.y-cy)/7)**2<1){add(kind+': slur through a note',svg);break;}}});});
  s.querySelectorAll('.artl').forEach(e=>{if(e.tagName==='line'){const y=+e.getAttribute('y1');if([76,92,108,124,140].includes(y))add(kind+': dash on a stave line',svg);}});};
 for(let l=1;l<=5;l++)for(let i=0;i<500;i++)check('road',roadSVG(roadModel(l)));
 const real=partSVG;let cap=[];window.partSVG=(a,o)=>{const v=real(a,o);cap.push(v);return v;};
 for(const g of ['read','phrase','sign','hear'])for(const l of GAMES[g].levels){for(let i=0;i<250;i++){cap=[];const q=GAMES[g].make(l.n,null);const st=(q.stage||'')+(q.opts||[]).join('');cap.filter(v=>st.includes(v)).forEach(v=>check(g,v));}}
 return{n,bad};});
console.log(JSON.stringify(r.n));const k=Object.keys(r.bad);k.forEach(x=>console.log(x,r.bad[x].c));
if(k.length){await p.evaluate(h=>{document.documentElement.style.cssText=document.body.style.cssText='height:auto';document.body.innerHTML='<div style="display:grid;grid-template-columns:repeat(3,330px);gap:8px;background:#999;padding:8px;width:1010px">'+h.map(([t,v])=>'<div style="background:#fff;font:12px sans-serif">'+t+v+'</div>').join('')+'</div>'},k.map(x=>[x,r.bad[x].h]));await p.setViewport({width:1030,height:900});await p.screenshot({path:process.argv[3]||'notation-faults.png'});}
console.log(k.length?'FAULTS '+k.length:'NO OVERLAPS');await b.close();process.exit(k.length?1:0)})()
