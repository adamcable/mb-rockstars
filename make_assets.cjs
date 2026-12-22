// BB Rockstars 1.10 (22 Dec 2026): the rock star icon (assets/bb-logo/bb-rockstar.svg) as the source images for @capacitor/assets,
// plus the Android 12+ launch icon. Flat colours. Older artwork: bb-logo.svg and make_assets.cjs.bak-20261222.
const sharp=require('sharp'),fs=require('fs'),path=require('path');
const GREEN='#38be70',DARK='#1b1b1b';
const SRC=fs.readFileSync(path.join(__dirname,'assets/bb-logo/bb-rockstar.svg'),'utf8');
const art=SRC.replace(/^<svg[^>]*>/,'').replace(/<rect width="1024" height="1024"[^>]*>/,'').replace('</svg>','');
const svg=(bg,a)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${bg?`<rect width="1024" height="1024" fill="${bg}"/>`:''}${a}</svg>`;
const O=path.join(__dirname,'assets');fs.mkdirSync(O,{recursive:true});const o=f=>path.join(O,f);
const star=s=>sharp(Buffer.from(svg(null,art)),{density:Math.ceil(72*s/1024)+1}).resize(s,s).png().toBuffer();
const on=async(W,bg,s,dy,f,extra)=>{const c=[{input:await star(s),left:Math.round((W-s)/2),top:Math.round((W-s)/2+dy)}];if(extra)c.push({input:Buffer.from(extra)});
 let i=sharp({create:{width:W,height:W,channels:4,background:bg}}).composite(c);if(f==='icon-only.png')i=sharp(await i.png().toBuffer()).removeAlpha();await i.png().toFile(o(f));};
(async()=>{
 const clear={r:0,g:0,b:0,alpha:0};
 await on(1024,GREEN,1024,0,'icon-only.png');
 await on(1024,clear,1000,0,'icon-foreground.png'); // ic_launcher.xml insets the picture to the visible 72 of 108dp, so draw it full size
 await sharp({create:{width:1024,height:1024,channels:4,background:GREEN}}).png().toFile(o('icon-background.png'));
 const W=2732,t=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}"><text x="${W/2}" y="${W/2+540}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="900" font-size="150" fill="#fff">BB <tspan fill="${GREEN}">Rockstars</tspan></text></svg>`;
 await on(W,DARK,1050,-150,'splash.png',t);fs.copyFileSync(o('splash.png'),o('splash-dark.png'));
 await on(1152,clear,790,0,'splash_icon.png'); // Android 12+ launch icon, inside the middle 2/3 circle
 const nodpi=path.join(__dirname,'android/app/src/main/res/drawable-nodpi');fs.mkdirSync(nodpi,{recursive:true});fs.renameSync(o('splash_icon.png'),path.join(nodpi,'splash_icon.png'));
 console.log('assets done');
})().catch(e=>{console.error(e);process.exit(1);});
