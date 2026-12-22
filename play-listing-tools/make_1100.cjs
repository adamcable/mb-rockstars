// Store pictures for 1.10.0 in the rock star look (Claude, 22 Dec 2026). Usage: node make_1100.cjs <rawdir> <outdir>
const sharp=require('../node_modules/sharp'),fs=require('fs'),path=require('path');const [RAW,OUT]=process.argv.slice(2),A=path.join(__dirname,'../assets');
const G='#38be70',INK='#1b1b1b',GOLD='#ffb81f',DG='#2fb064',FONT='Segoe UI, Arial, sans-serif';
const st=(cx,cy,r)=>{let p='';for(let i=0;i<10;i++){const a=(-90+i*36)*Math.PI/180,q=i%2?r*.55:r;p+=(i?'L':'M')+(cx+q*Math.cos(a))+' '+(cy+q*Math.sin(a));}return `<path d="${p}Z" fill="${DG}"/>`;};
const CAP={'01-home':['17 music games','for brass bands'],'03-name-that-note':['Name the note','against the clock'],'04-valve-rush':['Press the right','valves, then blow'],'05-trombone-slide':['Trombone? Pick','the slide position'],'06-signs-symbols':['Learn dynamics','and Italian terms'],
 '07-road-map':['Follow repeats,','D.C. and D.S.'],'08-read-the-part':['Read a real part','before you play it'],'12-results':['See exactly what','to work on next'],'16-tap-the-rhythm':['Tap the rhythm','in time'],'17-play-the-bar':['Play the bar: the','mic checks you']};
const PLAY=['01-home','17-play-the-bar','04-valve-rush','03-name-that-note','16-tap-the-rhythm','06-signs-symbols','08-read-the-part','12-results'],APPS=[...PLAY.slice(0,7),'07-road-map','05-trombone-slide','12-results'];
const round=async(f,w,r)=>{const i=await sharp(f).resize(w).png().toBuffer(),{height:h}=await sharp(i).metadata();return{h,b:await sharp(i).composite([{input:Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}"/></svg>`),blend:'dest-in'}]).png().toBuffer()};};
const cap=async(f,l,out,W,H,frac)=>{const k=W/1080,sw=Math.round(W*frac),s=await round(f,sw,Math.round(56*k)),top=Math.round(H-s.h-60*k),left=Math.round((W-sw)/2),z=Math.round(92*k),m=top/2,e=14*k;
 const bg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${G}"/>${st(W*.06,H*.2,W*.16)}${st(W*.95,H*.08,W*.14)}${st(W*.97,H*.72,W*.2)}${st(W*.02,H*.86,W*.12)}
 <text x="${W/2}" y="${m-.12*z}" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="${z}" fill="${INK}">${l[0]}</text><text x="${W/2}" y="${m+1.03*z}" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="${z}" fill="${INK}">${l[1]}</text>
 <rect x="${left-e}" y="${top-e}" width="${sw+2*e}" height="${s.h+2*e}" rx="${68*k}" fill="${INK}"/></svg>`;await sharp(Buffer.from(bg)).composite([{input:s.b,left,top}]).removeAlpha().png().toFile(out);};
const mk=d=>(fs.mkdirSync(d,{recursive:true}),d);
(async()=>{const P=mk(path.join(OUT,'play')),J=[];const nm=(i,n)=>String(i+1).padStart(2,'0')+n.slice(2)+'.png';
 J.push(sharp(path.join(A,'icon-only.png')).resize(512,512).png().toFile(path.join(P,'bb-app-icon-512.png')));
 PLAY.forEach((n,i)=>{J.push(cap(`${RAW}/phone/${n}.png`,CAP[n],path.join(P,'bb-phone-'+nm(i,n)),1080,1920,.74),sharp(`${RAW}/tablet7/${n}.png`).removeAlpha().png().toFile(path.join(P,'bb-tab7-'+nm(i,n))));});
 for(const [sz,W,H] of [['iphone-6.9',1320,2868],['iphone-6.5',1284,2778],['iphone-6.3',1206,2622]]){const d=mk(path.join(OUT,'apple',sz));APPS.forEach((n,i)=>J.push(cap(`${RAW}/${sz}/${n}.png`,CAP[n],path.join(d,nm(i,n)),W,H,.78)));}
 const s=await round(`${RAW}/phone/01-home.png`,250,30),star=await sharp(path.join(A,'icon-foreground.png')).resize(330).png().toBuffer();
 J.push(sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500"><rect width="1024" height="500" fill="${G}"/>${st(60,60,90)}${st(560,440,80)}${st(690,60,60)}
 <text x="352" y="218" font-family="${FONT}" font-weight="900" font-size="58" fill="${INK}">BB Rockstars</text><text x="354" y="270" font-family="${FONT}" font-weight="700" font-size="28" fill="${INK}">17 music theory games</text><text x="354" y="308" font-family="${FONT}" font-weight="700" font-size="28" fill="${INK}">for brass band players</text>
 <rect x="734" y="42" width="266" height="500" rx="38" fill="${INK}"/></svg>`)).composite([{input:star,left:14,top:85},{input:await sharp(s.b).extract({left:0,top:0,width:250,height:444}).png().toBuffer(),left:742,top:50}]).removeAlpha().jpeg({quality:93}).toFile(path.join(P,'bb-feature-graphic.jpg')));
 await Promise.all(J);console.log('done');})();
