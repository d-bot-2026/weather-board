// 用法：node spot/tools/brand.mjs。讀 brand.js，更新 index.html 的標題與分享資訊，重畫 icon.png、其他配色的 icon-*.png 和 og.png
import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('..',import.meta.url));
const {chromium}=createRequire(import.meta.url)('playwright');
const B=new Function('document',readFileSync(dir+'brand.js','utf8')+';return BRAND')({});
const L=B.looks[B.look],e=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const head=`<title>${e(B.name)}</title>
<meta property="og:title" content="${e(B.name)}（${e(B.status)}）">
<meta name="apple-mobile-web-app-title" content="${e(B.short)}">
<meta name="description" content="${e(B.desc)}">
<meta property="og:description" content="${e(B.desc)}">
<meta property="og:image" content="${B.base}og.png">
<meta property="og:type" content="website">
<meta name="theme-color" content="${L.bg[0]}" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="${L.bg[1]}" media="(prefers-color-scheme: dark)">`;
const f=dir+'index.html',h=readFileSync(f,'utf8');
writeFileSync(f,h.replace(/(<!-- brand:start[^>]*-->\n)[\s\S]*?(<!-- brand:end -->)/,(_,a,b)=>a+head+'\n'+b));
const br=await chromium.launch(),p=await br.newPage();
await p.setViewportSize({width:180,height:180});
for(const k in B.looks){
  await p.setContent(`<style>body{margin:0}svg{display:block;width:180px;height:180px}</style>${B.svg(B.looks[k])}`);
  await p.screenshot({path:dir+(k===B.look?'icon':'icon-'+k)+'.png'});
}
await p.setViewportSize({width:1200,height:630});
await p.setContent(`<style>body{margin:0;background:${L.bg[0]};color:${L.ink[0]};font-family:'Noto Sans TC','Noto Sans CJK TC',sans-serif;height:630px;display:grid;grid-template-columns:300px 1fr;gap:64px;align-items:center;padding:0 90px;box-sizing:border-box}svg{width:300px;height:300px;border-radius:66px}h1{font-size:72px;line-height:1.25;margin:0;font-weight:900}p{font-size:32px;margin:22px 0 0;font-weight:500}</style><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@500;900&display=swap">${B.svg(L)}<div><h1>${e(B.tagline).replace('，','，<br>')}</h1><p>${e(B.name)} ${e(B.en)}，${e(B.status)}</p></div>`,{waitUntil:'networkidle'});
await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:dir+'og.png'});
await br.close();
