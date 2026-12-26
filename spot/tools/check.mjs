// 用法：node spot/tools/check.mjs origin/main [設定檔.json …]
// 用同一份假資料、同一個時間，把改動前後的天氣區塊各拍一張，有差別就列出來。
// 沒給設定檔時用 configs/ 的示範和下面幾種組合；上線中的朋友版本可另存成 JSON 傳進來，不要放進 repo。
import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright');
const spot=fileURLToPath(new URL('..',import.meta.url)),[base,...files]=process.argv.slice(2);
if(!base){console.error('請給要比對的分支，例如 origin/main');process.exit(2)}
const old=f=>{try{return execFileSync('git',['show',`${base}:spot/${f}`],{cwd:spot,stdio:['ignore','pipe','ignore'],maxBuffer:1e8})}catch{return null}};
if(!old('app.js')){console.log(base+' 還沒有 spot/，沒有舊畫面可比');process.exit(0)}
const P=[{g:'65000010',n:'河濱'},{g:'63000050',n:''}];
const cfgs=files.length?files.map(f=>[f,JSON.parse(readFileSync(f))]):[...readdirSync(spot+'configs').map(f=>[f,JSON.parse(readFileSync(spot+'configs/'+f))]),['只有地點',{v:1,places:P}],['風',{v:1,places:P,show:['wind']}],['時段',{v:1,places:P,watch:[{n:'通勤',from:7,to:9,days:'work'}]}]];
const TIMES=['2026-12-28T08:00:00+08:00','2026-12-25T20:00:00+08:00'];
function weather(now){const t0=Math.floor(Date.parse(now)/36e5)-3,WX=['晴','多雲','陰','短暫雨'];
  const hourly=Array.from({length:96},(_,i)=>{const d=new Date((t0+i+8)*36e5),h=d.getUTCHours(),k=i<36||h%3===0;return{t:d.toISOString().slice(0,19)+'+08:00',temp:k?14+Math.round(6*Math.sin((h-9)/24*6.283)):null,feels:k?12+Math.round(6*Math.sin((h-9)/24*6.283)):null,rh:k?70+h%7:null,pop:(Math.floor(i/12)*20)%90,wx:WX[Math.floor(i/9)%4],wind:h%3===0?2+h%5:null}});
  return{ok:true,now:{station:'測試',temp:15.2,low:12,high:18,stale:false,obs_time:now},alerts:{complete:true,typhoons:[],items:[{headline:'低溫特報',color:'黃色',expires:'2026-12-29T19:00:00+08:00',description:'測試'}]},forecast:{stale:false,fetched_at:now,hourly}}}
const serve=read=>new Promise(r=>{const s=createServer((q,a)=>{const f=q.url.split('?')[0].slice(1)||'index.html',b=read(f);a.statusCode=b?200:404;a.setHeader('Content-Type',f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css':f.endsWith('.js')?'text/javascript':'application/octet-stream');a.end(b||'')}).listen(0,()=>r(s))});
const servers=[await serve(old),await serve(f=>{try{return readFileSync(spot+f)}catch{return null}})];
const br=await chromium.launch(),out=mkdtempSync(join(tmpdir(),'spot-check-'));let bad=0;
for(const[name,config]of cfgs)for(const t of TIMES){
  const shot=await Promise.all(servers.map(async s=>{
    const p=await br.newPage({viewport:{width:390,height:844}});await p.clock.setFixedTime(new Date(t));
    // 網路字型載入時間不一，會讓同樣的畫面拍出來不同，所以改用本機字型
    await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
    await p.route('**/rest/v1/rpc/**',r=>r.fulfill({json:r.request().url().endsWith('spot_page')?{ok:true,version:1,draft:false,config}:weather(t)}));
    await p.goto(`http://localhost:${s.address().port}/?u=checkcheck`,{waitUntil:'load'});await p.waitForSelector('#list .day');await p.addStyleTag({content:'body{background:#fff!important}'});await p.waitForTimeout(200); // 圓角外的底色跟著品牌走，不算改版
   
    const b=await p.locator('#list').screenshot();await p.close();return b}));
  const ok=shot[0].equals(shot[1]);console.log(ok?'相同':'不同',name,t);
  if(!ok){bad++;shot.forEach((b,i)=>writeFileSync(join(out,`${bad}-${i?'new':'old'}.png`),b))}
}
await br.close();servers.forEach(s=>s.close());
if(bad){console.log(`有 ${bad} 個畫面改變，截圖在 ${out}`);process.exit(1)}
