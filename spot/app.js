'use strict';
const MAX=3,API='https://irjlmimefhijhogznxyq.supabase.co/rest/v1/rpc/',KEY='sb_publishable_b_NSM-IbOEo3A6Omg9C00w_fzW9j_pg';
// 週末以外的放假日，依行政院人事行政總處行事曆，每年要更新
const OFF=['2027-01-01','2027-02-04','2027-02-05','2027-02-08','2027-02-09','2027-02-10','2027-03-01','2027-04-05','2027-04-06','2027-04-30','2027-06-09','2027-09-15','2027-09-28','2027-10-11','2027-10-25','2027-12-24','2027-12-31'];

const $=i=>document.getElementById(i),H=36e5,D=864e5,WD='日一二三四五六',pad=n=>String(n).padStart(2,'0');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k){try{return JSON.parse(localStorage.getItem('spot_'+k))}catch{return null}},set(k,v){try{localStorage.setItem('spot_'+k,JSON.stringify(v))}catch{}}};
const TOWN={};for(const[c,l]of Object.entries(PLACES))for(const[g,t]of l)TOWN[g]=[c,t];
const full=g=>TOWN[g].join('');

/* ---------- 三種網址 ----------
   沒有參數：介紹與需求表
   ?u=代號：朋友的專屬頁，設定與版本存在 weather-lab，用 spot_page 讀；&v=2 預覽還沒上線的版本；demo- 開頭的讀 configs/
   ?p=地點代碼#n=名稱：收件匣連不上時的備用版。名稱放在 # 後面，不會送到伺服器 */
const clean=l=>{const seen=new Set();return(Array.isArray(l)?l:[]).filter(x=>x&&TOWN[x.g]&&!seen.has(x.g)&&seen.add(x.g)).slice(0,MAX).map(x=>({g:x.g,n:String(x.n||'').trim().slice(0,8)}))};
const same=(a,b)=>a.map(x=>x.g).join()===b.map(x=>x.g).join();
const Q=new URLSearchParams(location.search);
const BOOT=(()=>{const n=(new URLSearchParams(location.hash.slice(1)).get('n')||'').split(',');return clean((Q.get('p')||'').split(',').map((g,i)=>({g,n:n[i]})))})();
const path=l=>'?p='+l.map(x=>x.g).join(',')+(l.some(x=>x.n)?'#n='+l.map(x=>encodeURIComponent(x.n.replace(/,/g,'，'))).join(','):'');
const standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
let places=[],cfg={},ref='',data={},open={},loadedAt=0;
function useplaces(l){places=l;const u=path(l);history.replaceState(null,'',u);keepLook();store.set('last',u)}
// iPhone 主畫面的網頁讀不到 Safari 存的選擇，所以選過的顏色也寫進網址
function keepLook(){const u=new URL(location.href);if(BRAND.on===BRAND.look)u.searchParams.delete('look');else u.searchParams.set('look',BRAND.on);if(u.href!==location.href)history.replaceState(null,'',u)}

/* ---------- 圖示 ---------- */
const cl=(y,f='#fff')=>`<path d="M17 ${y}a9 9 0 0 1 1-18 13 13 0 0 1 25 3 8 8 0 0 1 0 15z" fill="${f}"/>`;
const sun=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23f"/>`,moon='<path d="M37 12a18 18 0 1 0 11 29A21 21 0 0 1 37 12z" fill="#ffe9a8"/>';
const IC={
  S:n=>n?moon:sun(30,30,14)+[0,45,90,135,180,225,270,315].map(a=>`<path d="M30 7v5" stroke="#ffd23f" stroke-width="4" stroke-linecap="round" transform="rotate(${a} 30 30)"/>`).join(''),
  P:n=>(n?`<g transform="translate(8 -4) scale(.75)">${moon}</g>`:sun(38,22,12))+cl(48),
  C:()=>`<g transform="translate(9 -8) scale(.85)">${cl(46,'#ffffff99')}</g>`+cl(48),
  F:()=>cl(38)+'<path d="M10 45h40M16 52h30" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  R:()=>cl(38)+'<path d="M19 44l-3 9M31 44l-3 9M43 44l-3 9" stroke="#8fe0ff" stroke-width="4" stroke-linecap="round"/>',
  L:()=>cl(38)+'<path d="M17 44l-3 9M47 44l-3 9" stroke="#8fe0ff" stroke-width="4" stroke-linecap="round"/><path d="M33 40l-8 10h7l-3 9 10-12h-7l4-7z" fill="#ffd23f"/>',
  N:()=>cl(38)+'<g fill="#fff"><circle cx="18" cy="46" r="3"/><circle cx="30" cy="52" r="3"/><circle cx="42" cy="46" r="3"/></g>'};
const ic=(k,n)=>`<svg viewBox="0 0 60 60" aria-hidden="true">${IC[k](n)}</svg>`;
const umb='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 12a10 10 0 0 1 20 0z" fill="currentColor"/><path d="M12 12v7a2.5 2.5 0 0 1-5 0"/></svg>';
const kind=w=>/雪|冰/.test(w)?'N':/雷/.test(w)?'L':/雨/.test(w)?'R':/霧|霾/.test(w)?'F':/多雲/.test(w)?'P':/陰/.test(w)?'C':/晴/.test(w)?'S':'C';
const night=h=>h>=18||h<6;
const SK=(w,h)=>night(h)?('RL'.includes(w)?'#10263f,#24506f':'#141c4a,#3b3a7c'):h>=16?'#5a3478,#b54a45':h<10&&'SP'.includes(w)?'#1f63a8,#a8553a':'RL'.includes(w)?'#14506e,#2c7285':'CFN'.includes(w)?'#3b5578,#566f86':'#0f62b5,#2479b8';

/* ---------- 台灣時間（一律 +8，人在國外也對） ---------- */
const loc=ms=>new Date(ms+8*H),day=ms=>loc(ms).toISOString().slice(0,10),hour=ms=>loc(ms).getUTCHours();
const add=(d,k)=>new Date(Date.parse(d)+k*D).toISOString().slice(0,10),dow=d=>new Date(d).getUTCDay();
const isOff=d=>[0,6].includes(dow(d))||OFF.includes(d);
const rel=(d,t)=>({0:'今天',1:'明天',2:'後天'})[(Date.parse(d)-Date.parse(t))/D]||'週'+WD[dow(d)];
const lab=(d,t)=>{const r=rel(d,t),w='週'+WD[dow(d)];return(r===w?w:r+' '+w)+` ${+d.slice(5,7)}/${+d.slice(8)}`};
const clock=s=>{const m=Date.parse(s);return`${pad(hour(m))}:${pad(loc(m).getUTCMinutes())}`};
const when=(s,now)=>{const m=Date.parse(s);return rel(day(m),day(now))+' '+clock(s)};

/* ---------- 預報整理 ---------- */
// 晚上 7 點起看明天；碰到假日就把整段連假一起講，最多 3 天
function plan(now){
  const today=day(now),eve=hour(now)>=19,s=eve?add(today,1):today,off=isOff(s),ds=[s];
  if(off)while(ds.length<3&&isOff(add(ds.at(-1),1)))ds.push(add(ds.at(-1),1));
  return{today,ds,off,title:(off?'假日':eve?'明日':'今日')+(eve?'預告':off?'展望':'天氣')};
}
const mode=a=>{const c={};a.forEach(x=>c[x]=(c[x]||0)+1);return Object.entries(c).sort((x,y)=>y[1]-x[1])[0]?.[0]};
function sum(all,d,now,obs){
  const a=all.filter(x=>day(x.ms)===d),f=a.filter(x=>x.ms+H>now);if(!f.some(x=>x.temp!=null))return null;
  const wk=f.filter(x=>hour(x.ms)>=6&&hour(x.ms)<22),use=wk.some(x=>x.temp!=null)?wk:f,ts=a.map(x=>x.temp).filter(x=>x!=null);
  // 今天要併入測站已經量到的最高與最低
  if(obs&&d===day(now)&&day(Date.parse(obs.obs_time))===d)for(const v of[obs.low,obs.high])if(v!=null)ts.push(Math.round(v));
  const fe=f.map(x=>x.feels).filter(x=>x!=null),pop=l=>l.reduce((m,x)=>x.pop!=null&&x.pop>m?x.pop:m,-1);
  const good=use.filter(x=>x.pop!=null&&x.pop<30&&x.feels!=null&&x.temp!=null&&hour(x.ms)<21).sort((x,y)=>y.feels-x.feels)[0];
  let g=null;if(good){let lo=good.ms,hi=good.ms;for(const x of use.filter(x=>x.feels!=null&&x.pop<30&&good.feels-x.feels<=1&&hour(x.ms)<21).sort((x,y)=>Math.abs(x.ms-good.ms)-Math.abs(y.ms-good.ms))){if(lo-x.ms<=3*H&&x.ms<lo)lo=x.ms;if(x.ms-hi<=3*H&&x.ms>hi)hi=x.ms}g=[hour(lo),hour(hi)+1,good.temp]}
  return{d,lo:Math.min(...ts),hi:Math.max(...ts),am:fe.length?Math.min(...fe):null,r:pop(use),ev:pop(f.filter(x=>hour(x.ms)>=15&&hour(x.ms)<21)),wx:mode(use.map(x=>x.wx).filter(Boolean))||'',g};
}
function umbrella(s,ty){return ty&&s.r>=30?['high','風雨大，穿雨衣']:s.r<0?['','降雨機率暫缺']:s.r>=50?['high','要帶傘']:s.r>=30?['mid','帶把折疊傘']:['','不用帶傘']}
function advice(s,off,warned){
  const q=[],why=[];let lv=0;
  // 只整理氣象署預報的數字，不寫「適合」「不適合」這類自己的判斷
  if(off){
    if(s.r>=50){lv=2;why.push('會下雨')}else if(s.r>=30){lv=1;why.push('可能下雨')}
    if(s.lo<=10){lv=2;why.push(`最低 ${s.lo} 度很冷`)}else if(s.lo<=14){lv=Math.max(lv,1);why.push(`最低 ${s.lo} 度偏冷`)}
    if(s.hi>=33){lv=2;why.push(`最高 ${s.hi} 度很熱`)}else if(s.hi>=30){lv=Math.max(lv,1);why.push('白天偏熱')}
    if(warned)q.push('有特報，出門前先看上面的內容。'+(why.length?`留意${why.join('、')}。`:''));
    else if(!lv)q.push('降雨機率低，也不太冷或太熱，出門不用特別準備。');
    else{q.push(`出門留意${why.join('、')}。`);if(s.g)q.push(`${s.g[0]} 到 ${s.g[1]} 點降雨機率較低、也比較暖，約 ${s.g[2]} 度。`)}
  }else{
    if(warned)q.push('有特報，出門前先看上面的內容。');
    if(s.lo<=16)q.push(s.hi<=16?'整天都冷，穿厚外套。':'早晚冷，穿外套出門。');
    if(s.hi>=30)q.push('白天熱，多喝水、防曬。');
  }
  if(s.am!=null&&s.am<=s.lo-3)q.push(`有風，體感只有 ${s.am} 度。`);
  if(!off&&s.ev>=30)q.push(`下午 3 點到晚上 9 點降雨機率 ${s.ev}%，回家路上留意。`);
  if(s.hi-s.lo>=8)q.push(`高低溫差 ${s.hi-s.lo} 度，穿好穿脫的衣服。`);
  return q.join('');
}

// 設定檔裡指定的時段，例如晨跑 5 到 8 點
const BF=[0.3,1.6,3.4,5.5,8,10.8,13.9,17.2,20.8,24.5,28.5,32.7],bf=v=>BF.filter(x=>v>=x).length;
function watchRows(all,d,now){
  return(cfg.watch||[]).filter(w=>w.days==='all'||(w.days==='off')===isOff(d)).map(w=>{
    const inn=all.filter(x=>day(x.ms)===d&&x.ms+H>now&&hour(x.ms)>=w.from&&hour(x.ms)<w.to);if(!inn.length)return'';
    // 風每 3 小時一筆，往前多看 2 小時才涵蓋得到
    // 較遠的日子氣溫也是每 3 小時一筆，時段內沒有就用前後最近的
    let T=inn.map(x=>x.temp).filter(x=>x!=null);if(!T.length)T=all.filter(x=>day(x.ms)===d&&hour(x.ms)>w.from-3&&hour(x.ms)<=w.to+1&&x.temp!=null).map(x=>x.temp);
    const P=inn.map(x=>x.pop).filter(x=>x!=null),W=all.filter(x=>day(x.ms)===d&&hour(x.ms)>w.from-3&&hour(x.ms)<w.to&&x.wind!=null).map(x=>x.wind);
    const lo=Math.min(...T),hi=Math.max(...T),q=[T.length?(lo===hi?`${lo} 度`:`${lo} 到 ${hi} 度`):'',P.length?`降雨機率 ${Math.max(...P)}%`:'',W.length&&cfg.show.includes('wind')?`風 ${bf(Math.max(...W))} 級`:''].filter(Boolean);
    return q.length?`<b>${esc(w.n)} ${w.from} 到 ${w.to} 點</b><span>${q.join('，')}</span>`:'';
  }).join('');
}

/* ---------- 讀資料 ---------- */
async function rpc(name,body){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);
  try{const r=await fetch(API+name,{method:'POST',signal:c.signal,headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});return r.ok?await r.json():null}catch{return null}finally{clearTimeout(t)}
}
const get=async g=>{const j=await rpc('weather_v1',{p_geocode:g});return j?.ok&&j.forecast?.hourly?j:{fail:1}};
let run=0;
async function load(){
  const id=++run;loadedAt=Date.now();data={};draw();
  await Promise.all(places.map(async p=>{const j=await get(p.g);if(id===run){data[p.g]=j;draw()}}));
}

/* ---------- 畫面 ---------- */
function alertsOf(j,now){
  const a=j.alerts;if(!a)return{html:'<p class="warn">特報資料暫時無法確認。</p>',items:[],ty:false};
  const live=(a.items||[]).filter(x=>!x.expires||Date.parse(x.expires)>now),typ=(a.typhoons||[]).filter(x=>!x.expires||Date.parse(x.expires)>now);
  const web=u=>/^https:\/\/www\.cwa\.gov\.tw\//.test(u||'')?u:'https://www.cwa.gov.tw/V8/C/P/Warning/FIFOWS.html';
  const box=(x,red)=>`<details class="al${red?' ty':''}"><summary><h3>${esc(x.headline||x.title||'特報')}${x.color&&!String(x.headline).includes(x.color)?`，${esc(x.color)}燈號`:''}</h3>${x.expires?`<p>到${when(x.expires,now)}</p>`:''}<u>看氣象署說明</u></summary>${x.description?`<p>${esc(x.description)}</p>`:''}${x.instruction?`<p>${esc(x.instruction)}</p>`:''}<p><a href="${esc(web(x.web))}" target="_blank" rel="noopener">到氣象署網站看</a></p></details>`;
  const isTy=x=>/颱風/.test(x.headline||x.title||x.event||'');
  // 颱風警報可能同時出現在兩份清單，以 typhoons 為準
  const items=live.filter(x=>!(isTy(x)&&typ.length)),inside=typ.some(x=>x.in_area)||live.some(isTy);
  const html=typ.map(x=>box({...x,color:null,headline:(x.headline||'颱風警報')+(x.name&&!(x.headline||'').includes(x.name)?`（${x.name}）`:'')+(x.in_area?'':'，這裡不在陸上警戒範圍')},x.in_area)).join('')
    +items.map(x=>box(x,isTy(x))).join('')+(a.complete?'':'<p class="warn">部分特報資料暫時無法確認，請到氣象署網站查看。</p>');
  return{html,items:[...items,...typ.filter(x=>x.in_area)],ty:inside};
}
function card(p,i,now){
  const j=data[p.g],title=esc(p.n||TOWN[p.g][1]),where=esc(p.n?full(p.g):TOWN[p.g][0]),h=hour(now);
  const shell=(w,small,t,body)=>`<section class="pl" style="background:linear-gradient(170deg,${SK(w,h)})"><div class="top">${ic(w,night(h))}<div><h2>${title}</h2><small>${small}</small></div><span class="t">${t}</span></div>${body}</section>`;
  if(!j)return shell('P',where,'','<p class="brief">正在讀取天氣</p>');
  const all=j.fail?[]:j.forecast.hourly.map(x=>({...x,ms:Date.parse(x.t)})),pl=plan(now),obs=j.now&&!j.now.stale&&j.now.temp!=null?j.now:null;
  const S=pl.ds.map(d=>sum(all,d,now,j.now)).filter(Boolean),s=S[0];
  if(!s)return shell('C',where,'',`<p class="brief">現在讀不到這裡的天氣。</p>${j.fail?'':alertsOf(j,now).html}<button class="more" type="button" data-retry>再試一次</button>`);
  const cur=all.filter(x=>x.temp!=null&&x.ms<=now).at(-1)||all.find(x=>x.temp!=null),near=all.filter(x=>x.ms<=now).at(-1)||all[0];
  const al=alertsOf(j,now),w=kind(near.wx||s.wx),[uc,ut]=umbrella(s,al.ty),o=open[p.g]??i===0;
  const src=obs?`${esc(obs.station)}測站 ${clock(obs.obs_time)} 實測`:'預報氣溫';
  const warned=d=>al.items.some(x=>!x.expires||Date.parse(x.expires)>Date.parse(d+'T06:00:00+08:00'));
  const strip=all.filter(x=>hour(x.ms)%3===0&&x.ms+3*H>now&&x.temp!=null).slice(0,8);
  return shell(w,`${where}<br>${src}`,`${Math.round(obs?obs.temp:cur.temp)}<sup>°</sup>`,
    `<div class="brief"><span class="um ${uc}">${umb}${ut}</span><span>${rel(s.d,pl.today)} ${s.lo} 到 ${s.hi} 度，${esc(s.wx)}</span></div>`
    +(j.forecast.stale?`<p class="warn">預報超過 3 小時沒更新，僅供參考。</p>`:'')+al.html
    +`<div id="d${p.g}"${o?'':' hidden'}>`
    +S.map(x=>`<div class="day"><h3><span>${lab(x.d,pl.today)}</span><b>${x.lo}° / ${x.hi}°</b></h3><p>${esc(x.wx)}${x.r>=0?`，降雨機率最高 ${x.r}%`:''}。${advice(x,pl.off,warned(x.d))}</p>${(r=>r&&`<div class="watch">${r}</div>`)(watchRows(all,x.d,now))}</div>`).join('')
    +`<div class="hr" tabindex="0" role="group" aria-label="接下來每 3 小時的天氣、氣溫與降雨機率">${strip.map(x=>`<div>${hour(x.ms)} 點${ic(kind(x.wx||''),night(hour(x.ms)))}<b>${x.temp}°</b>${x.pop==null?'':x.pop+'%'}${cfg.show.includes('wind')&&x.wind!=null?`<br>${bf(x.wind)} 級風`:''}${cfg.show.includes('rh')&&x.rh!=null?`<br>濕度 ${x.rh}%`:''}</div>`).join('')}</div>`
    +`<p class="upd">${pl.title}，預報 ${clock(j.forecast.fetched_at)} 取得</p></div>`
    +`<button class="more" type="button" data-k="${p.g}" aria-expanded="${o}" aria-controls="d${p.g}">${o?'收起':'看詳細'}</button>`);
}
function draw(){
  const now=Date.now(),opened=[...document.querySelectorAll('.al')].map(x=>x.open);
  $('list').innerHTML=places.map((p,i)=>card(p,i,now)).join('');
  const al=[...document.querySelectorAll('.al')];if(al.length===opened.length)al.forEach((x,i)=>x.open=opened[i]);
  
}
$('list').onclick=e=>{
  if(e.target.closest('[data-retry]'))return load();
  const b=e.target.closest('[data-k]');if(!b)return;
  const k=b.dataset.k;open[k]=b.getAttribute('aria-expanded')!=='true';draw();document.querySelector(`[data-k="${k}"]`).focus({preventScroll:true});
};

/* ---------- 選地點（需求表和更改地點共用） ---------- */
function picker(form){
  const box=form.querySelector('.rows'),more=form.querySelector('.add'),err=form.querySelector('.err');let rows=[];
  const paint=()=>{
    box.innerHTML=rows.map((r,i)=>`<fieldset class="row"><legend>地點 ${i+1}${rows.length>1?`<button type="button" data-del="${i}" aria-label="移除地點 ${i+1}">移除</button>`:''}</legend>
<label>縣市<select data-c="${i}"><option value="">請選</option>${Object.keys(PLACES).map(c=>`<option${c===r.c?' selected':''}>${c}</option>`).join('')}</select></label>
<label>鄉鎮市區<select data-g="${i}"${r.c?'':' disabled'}><option value="">請選</option>${(PLACES[r.c]||[]).map(([g,t])=>`<option value="${g}"${g===r.g?' selected':''}>${t}</option>`).join('')}</select></label>
<label class="wide">想怎麼叫它（可不填）<input type="text" data-n="${i}" maxlength="8" autocomplete="off" placeholder="例如：公司" value="${esc(r.n)}"></label></fieldset>`).join('');
    more.hidden=rows.length>=MAX;
  };
  box.oninput=e=>{
    const d=e.target.dataset;err.textContent='';
    if(d.n!=null)rows[d.n].n=e.target.value;
    if(d.g!=null)rows[d.g].g=e.target.value;
    if(d.c!=null){rows[d.c]={...rows[d.c],c:e.target.value,g:''};paint();box.querySelector(`[data-${e.target.value?'g':'c'}="${d.c}"]`).focus()}
  };
  box.onclick=e=>{const i=e.target.dataset.del;if(i!=null){rows.splice(i,1);paint();more.focus()}};
  more.onclick=()=>{rows.push({c:'',g:'',n:''});paint();box.querySelector(`[data-c="${rows.length-1}"]`).focus()};
  return{set(l){rows=l.map(p=>({c:TOWN[p.g][0],g:p.g,n:p.n}));if(!rows.length)rows=[{c:'',g:'',n:''}];err.textContent='';paint()},
    read(){const got=rows.filter(r=>r.g),l=clean(got);
      if(rows.some(r=>r.c&&!r.g))return{err:'還有地點沒選鄉鎮市區。'};
      if(l.length<got.length)return{err:'有重複的地點，換一個或移除。'};
      return{l}}};
}
const VIEWS=['intro','done','places','board'];
// 選顏色的區塊只有一份，跟著目前的畫面移動
function view(v){for(const x of VIEWS)$(x).hidden=x!==v;if(v==='board')$('home').before($('tint'));else if(v==='intro')$('sample').after($('tint'));$('foot').hidden=false;scrollTo(0,0)}
function show(){view('board');keepLook();$('edit').hidden=!!ref;$('otherRow').hidden=!ref;$('note').hidden=!cfg.note;$('note').textContent=cfg.note||'';load()}

const askPick=picker($('ask')),editPick=picker($('places'));
$('edit').onclick=()=>{editPick.set(places);view('places')};
$('cancel').onclick=()=>view('board');
$('places').onsubmit=e=>{
  e.preventDefault();const r=editPick.read(),err=r.err||(r.l.length?'':'至少選一個地點。');
  if(err){$('places').querySelector('.err').textContent=err;return}
  // 桌面圖示的網址固定是加入當時的地點，記下對應關係，下次從圖示打開才會是改過的
  store.set('from',BOOT);store.set('places',r.l);useplaces(r.l);show();
};
$('reload').onclick=()=>{load();scrollTo(0,0)};

/* ---------- 送出需求與建議 ----------
   都進同一個收件匣 spot_submit。收件匣還沒開或連不上時，改由對方用 LINE 或複製文字傳 */
const mobile=/Android|iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let tt;function toast(s){$('toast').textContent=s;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),2600)}
async function copy(s,ok){
  try{await navigator.clipboard.writeText(s);toast(ok)}catch{
    const t=document.createElement('textarea');t.value=s;document.body.append(t);t.select();const y=document.execCommand('copy');t.remove();toast(y?ok:'複製失敗，請長按文字自己複製')}
}
function manual(line,btn,text){line.hidden=!mobile;line.href='https://line.me/R/share?text='+encodeURIComponent(text);btn.onclick=()=>copy(text,'已複製')}
async function send(kind,body,btn){
  const t=btn.textContent;btn.disabled=true;btn.textContent='送出中';
  const j=await rpc('spot_submit',{p_kind:kind,p_code:kind==='feedback'&&ref&&!ref.startsWith('demo-')?ref:null,p_body:body});
  btn.disabled=false;btn.textContent=t;return j?.ok?j:null;
}
const chips=(el,l)=>el.innerHTML=l.map(x=>`<button type="button" aria-pressed="false">${x}</button>`).join('');
const CH={when:['出門前決定穿什麼、帶什麼','通勤','接送小孩或長輩','運動','工作在戶外','週末出遊','關心住在外地的家人','種植物或務農'],care:['下雨','冷熱','風','潮濕','特報和颱風']};
document.querySelectorAll('[data-m]').forEach(el=>{chips(el,CH[el.dataset.m]);el.onclick=e=>{const b=e.target.closest('button');if(b)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')}});
const chosen=m=>[...document.querySelectorAll(`[data-m=${m}] [aria-pressed=true]`)].map(b=>b.textContent);
const val=i=>$(i).value.trim();
$('ask').onsubmit=async e=>{
  e.preventDefault();const err=$('ask').querySelector('.err'),r=askPick.read();
  const b={places:(r.l||[]).map(p=>({g:p.g,place:full(p.g),n:p.n})),abroad:val('abroad'),when:chosen('when'),why:val('why'),care:chosen('care'),change:val('change'),who:val('who')};
  err.textContent=r.err||(!b.places.length&&!b.abroad?'第 1 題：至少告訴我一個地點。':!b.when.length&&!b.why?'第 2 題：選一個或寫一句，我才知道要幫你放什麼。':!b.who?'第 5 題：留個稱呼，我才知道你是誰、做好要傳給誰。':'');
  if(err.textContent)return;
  const ok=await send('request',b,e.submitter||$('ask').querySelector('[type=submit]'));
  $('doneTitle').textContent=ok?'收到了，謝謝':'差一步，還沒送出去';
  $('doneText').textContent=ok?(ok.code?'你的專屬網頁已經有第 1 版，先放你選的地點。我會照你寫的需求調整，改好再通知你，網址不會變。':'我會照你寫的需求做，做好再把網址傳給你。'):'自動送出現在不能用。把下面這段傳給當初給你這個網頁的朋友，就算完成。';
  $('doneManual').hidden=ok;
  const text=`【${BRAND.name}・需求】\n稱呼：${b.who}\n地點：${[...b.places.map(p=>p.place+(p.n?`（${p.n}）`:'')),b.abroad&&'海外 '+b.abroad].filter(Boolean).join('、')}\n什麼時候看：${b.when.join('、')||'沒選'}\n例子：${b.why||'沒寫'}\n最在意：${b.care.join('、')||'沒選'}\n想改的：${b.change||'沒寫'}`;
  $('doneMsg').value=text;manual($('doneLine'),$('doneCopy'),text);
  $('doneNow').hidden=!r.l.length;$('doneNow').querySelector('h2').textContent=ok?'你的第 1 版':'先看你選的地點';$('doneNow').querySelector('p').textContent=ok?'這一頁是你專屬的，記得放到手機桌面。':'客製的做好之前，先用這一頁。';
  if(ok?.code)store.set('last','?u='+ok.code);
  $('goNow').onclick=()=>{if(ok?.code)location.href='?u='+ok.code;else{useplaces(r.l);show()}};
  view('done');
};
chips($('fbChips'),['預報和實際差很多','想多看到','看不懂的地方']);
$('fbChips').onclick=e=>{const b=e.target.closest('button');if(!b)return;const m=$('msg');m.value=(m.value.trim()?m.value.trimEnd()+'\n':'')+b.textContent+'：';m.focus()};
$('fb').onsubmit=async e=>{
  e.preventDefault();const err=$('fb').querySelector('.err'),t=val('msg');err.textContent=t?'':'先寫幾個字再送出。';if(!t)return;
  const where=places.map(p=>full(p.g));
  if(await send('feedback',{text:t,places:where,other:$('other').checked},$('fb').querySelector('[type=submit]'))){$('msg').value='';$('fbManual').hidden=true;toast('收到了，謝謝')}
  else{manual($('fbLine'),$('fbCopy'),`【${BRAND.name}・建議】\n${t}\n我看的地點：${where.join('、')}`);$('fbManual').hidden=false}
};
$('share').onclick=async()=>{
  // openExternalBrowser 讓 LINE 改用手機的瀏覽器開，才能加到桌面
  const url=BRAND.base+'?openExternalBrowser=1',text='告訴他你在意的地點和看天氣的原因，他會幫你做一頁自己的天氣網頁。免費，不用下載。';
  if(mobile&&navigator.share){try{await navigator.share({text:text+'\n'+url});return}catch(e){if(e.name==='AbortError')return}}
  copy(text+'\n'+url,'已複製，貼給朋友就可以');
};

/* ---------- 其他 ---------- */
const STEPS={ios:['用 Safari 打開這一頁。','按分享鍵（方框加向上箭頭），沒看到就先按「⋯」。','往下滑，選「加入主畫面」，再按「加入」。'],and:['用 Chrome 打開這一頁。','按右上角「⋮」。','選「加到主畫面」，照畫面按「新增」或「安裝」。']};
const inst=k=>{for(const x of['ios','and'])$(x).setAttribute('aria-pressed',x===k);$('steps').innerHTML=STEPS[k].map(x=>`<li>${x}</li>`).join('')};
$('ios').onclick=()=>inst('ios');$('and').onclick=()=>inst('and');inst(/Android/.test(navigator.userAgent)?'and':'ios');
$('home').hidden=standalone;
const setBig=v=>{document.documentElement.classList.toggle('big',v);$('big').setAttribute('aria-pressed',v);store.set('big',v)};
$('big').onclick=()=>setBig(!document.documentElement.classList.contains('big'));setBig(!!store.get('big'));
// 從背景回來超過 10 分鐘就重讀
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('board').hidden&&Date.now()-loadedAt>6e5)load()});
$('looks').innerHTML=Object.entries(BRAND.looks).map(([k,l])=>`<button type="button" data-k="${k}">${BRAND.svg(l)}<span>${esc(l.label)}</span></button>`).join('');
const setLook=k=>{BRAND.use(k);$('logo').innerHTML=BRAND.svg(BRAND.looks[k]);for(const b of $('looks').children)b.setAttribute('aria-pressed',b.dataset.k===k)};
$('looks').onclick=e=>{const k=e.target.closest('button')?.dataset.k;if(k){setLook(k);store.set('look',k);keepLook()}};setLook(BRAND.on);
$('name').textContent=document.title=BRAND.name;$('tagline').textContent=BRAND.tagline;
$('status').innerHTML=`${esc(BRAND.en)}<br>${esc(BRAND.status)}，內容還會改`;
$('foot').innerHTML=`<h2>關於這個${BRAND.status}</h2>
<p>這是個人做的${BRAND.status}（prototype），免費、非營利，和中央氣象署或任何政府單位沒有關係，也沒有得到它們的推薦。</p>
<p>天氣資料來源：中央氣象署 ${loc(Date.now()).getUTCFullYear()} 年開放資料，依<a href="https://data.gov.tw/license" target="_blank" rel="noopener">政府資料開放授權條款第 1 版</a>使用。帶傘和穿衣的提醒是用預報數字自動整理的，不是另外做的預報。</p>
<p>預報會變，特報可能晚幾分鐘才出現在這裡。緊急狀況請看<a href="https://www.cwa.gov.tw/" target="_blank" rel="noopener">中央氣象署</a>和地方政府的公告。</p>
<p>「${esc(BRAND.name)} ${esc(BRAND.en)}」的名稱和標誌都還在試用，沒有註冊商標，之後可能更換，和其他名稱相近的頻道或公司沒有關係。想介紹或引用這個網頁，請寫明是「個人${BRAND.status}」；要用在商業用途或媒體，請先跟我說。</p>`;

// 每個人的設定都固定在自己的版本；新功能一律用新欄位開啟，沒寫的欄位維持原樣
async function readcfg(u){
  if(!/^[a-z0-9-]{4,24}$/.test(u))return null;
  if(u.startsWith('demo-'))try{const r=await fetch(`configs/${u}.json`,{cache:'no-cache'});return r.ok?{version:1,config:await r.json()}:null}catch{return null}
  const v=+Q.get('v'),j=await rpc('spot_page',{p_code:u,...(v>0?{p_version:v}:{})});
  // 連不上時用上次讀到的設定，天氣仍然即時讀
  if(j?.ok){if(!j.draft)store.set('cfg_'+u,j);return j}
  return v>0?null:store.get('cfg_'+u);
}
function badcfg(){view('intro');toast('找不到這個網頁，請跟給你網址的人確認')}
async function boot(){
  cfg={show:[]};const u=Q.get('u');
  if(u!=null){
    const j=await readcfg(u),c=j?.config;
    const l=clean(c?.places);
    if(l.length){ref=u;places=l;cfg={note:String(c.note||''),show:Array.isArray(c.show)?c.show:[],watch:(Array.isArray(c.watch)?c.watch:[]).slice(0,4)};if(!u.startsWith('demo-')&&!j.draft)store.set('last','?u='+u);
      $('ver').textContent=j.draft?`預覽第 ${j.version} 版，還沒上線`:`你的第 ${j.version} 版`;$('ver').hidden=u.startsWith('demo-');return show()}
  }else if(BOOT.length){
    const alt=clean(store.get('places'));useplaces(standalone&&alt.length&&same(BOOT,clean(store.get('from')))?alt:BOOT);return show();
  }
  askPick.set([]);const last=store.get('last');if(typeof last==='string'&&/^\?[pu]=/.test(last)){$('backLink').href=last;$('back').hidden=false}
  if(u!=null)badcfg();else view('intro');
  // 範例用真實資料
  const p={g:'63000050',n:''};open[p.g]=true;const paint=()=>{$('sample').innerHTML=card(p,0,Date.now()).replace(/<button class="more"[\s\S]*?<\/button>/,'')};
  paint();data[p.g]=await get(p.g);paint();
}
boot();
