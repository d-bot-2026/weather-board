// 名稱、標誌、色彩都在這裡。改完執行 node spot/tools/brand.mjs，會更新 index.html 的標題與分享資訊，並重畫 icon.png、og.png
const BRAND={
  name:'我家氣象台',
  en:'My Weather Channel',
  short:'我家氣象台',            // 手機桌面圖示下面的字
  tagline:'你在意的地方，現在天氣怎樣？',
  desc:'選台灣 1 到 3 個你在意的地點，打開就看到那裡的氣溫、要不要帶傘和氣象署特報。',
  status:'試作版',
  base:'https://d-bot-2026.github.io/weather-board/spot/',
  look:'sky',                  // 預設配色，使用者可以自己換成 looks 裡的其他組
  // 色彩順序：[亮色, 深色]。bg 底色、ink 文字、card 區塊、line 框線。sky 是天氣卡的漸層：day 白天、wet 陰雨、night 晚上，上面放白字，對比至少 4.5
  looks:{
    sky:{label:'天空藍',sky:{day:'#1262ad,#2479bd',wet:'#245a86,#356f98',night:'#12406f,#1d578f'},
      bg:['#ddf0ff','#0e2542'],ink:['#143a66','#ddf0ff'],card:['#f0f9ff','#19375c'],line:['#4f80b0','#86b5e0'],
      logo:'<rect width="64" height="64" fill="#5cb8f5"/><g transform="translate(32 32) rotate(13) scale(.93) translate(-32 -32.500)"><rect x="14" y="3" width="36" height="59" rx="11" fill="#143a66"/><rect x="18.500" y="7.500" width="27" height="22" rx="7" fill="#d3eeff"/><path d="M23 13.500h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="24.500" cy="39" r="5.200" fill="#ffc93c"/><g transform="translate(39.3 39.5) scale(0.46)" fill="#fff"><circle cx="-10" cy="3" r="6.500"/><circle cx="10.500" cy="2.500" r="7"/><circle cx="-1" cy="-2" r="10"/><path d="M-10 0h20.500v9.500H-10z"/></g><path transform="translate(24.5 52) scale(0.95)" d="M0-7c3 4 5 6.500 5 9A5 5 0 0 1-5 2c0-2.500 2-5 5-9z" fill="#6fcbff"/><path transform="translate(39.5 52.3) scale(0.9)" d="M2-7L-5 1.500h4L-2.500 7 5-1.500H1z" fill="#ff6f59" stroke="#ff6f59" stroke-linejoin="round"/></g>'},
    navy:{label:'夜空藍',sky:{day:'#263a80,#3a52a0',wet:'#2c3a66,#44547f',night:'#17214d,#28366f'},
      bg:['#e4eaf7','#111b38'],ink:['#1c2c5c','#e4eaf7'],card:['#f5f8fe','#1d2a52'],line:['#6476a8','#93a4d4'],
      logo:'<rect width="64" height="64" fill="#1c2c5c"/><g transform="translate(32 32) rotate(13) scale(.93) translate(-32 -32.500)"><rect x="14" y="3" width="36" height="59" rx="11" fill="#fff"/><rect x="18.500" y="7.500" width="27" height="22" rx="7" fill="#a9dcff"/><path d="M23 13.500h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="24.500" cy="39" r="5.200" fill="#ffc93c"/><g transform="translate(39.3 39.5) scale(0.46)" fill="#a9b9d6"><circle cx="-10" cy="3" r="6.500"/><circle cx="10.500" cy="2.500" r="7"/><circle cx="-1" cy="-2" r="10"/><path d="M-10 0h20.500v9.500H-10z"/></g><path transform="translate(24.5 52) scale(0.95)" d="M0-7c3 4 5 6.500 5 9A5 5 0 0 1-5 2c0-2.500 2-5 5-9z" fill="#4db4ff"/><path transform="translate(39.5 52.3) scale(0.9)" d="M2-7L-5 1.500h4L-2.500 7 5-1.500H1z" fill="#ff6f59" stroke="#ff6f59" stroke-linejoin="round"/></g>'},
    coral:{label:'珊瑚橘',sky:{day:'#b0443a,#c2553f',wet:'#8f4a4c,#a35c58',night:'#6b2b3c,#8b3d45'},
      bg:['#ffe5df','#331c1c'],ink:['#4a2438','#ffe5df'],card:['#fff5f2','#4a2b2c'],line:['#a8696a','#d89c98'],
      logo:'<rect width="64" height="64" fill="#ff8e7a"/><g transform="translate(32 32) rotate(13) scale(.93) translate(-32 -32.500)"><rect x="14" y="3" width="36" height="59" rx="11" fill="#4a2438"/><rect x="18.500" y="7.500" width="27" height="22" rx="7" fill="#ffe3dc"/><path d="M23 13.500h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="24.500" cy="39" r="5.200" fill="#ffc93c"/><g transform="translate(39.3 39.5) scale(0.46)" fill="#fff"><circle cx="-10" cy="3" r="6.500"/><circle cx="10.500" cy="2.500" r="7"/><circle cx="-1" cy="-2" r="10"/><path d="M-10 0h20.500v9.500H-10z"/></g><path transform="translate(24.5 52) scale(0.95)" d="M0-7c3 4 5 6.500 5 9A5 5 0 0 1-5 2c0-2.500 2-5 5-9z" fill="#6cc3ff"/><path transform="translate(39.5 52.3) scale(0.9)" d="M2-7L-5 1.500h4L-2.500 7 5-1.500H1z" fill="#ff8e7a" stroke="#ff8e7a" stroke-linejoin="round"/></g>'},
    lilac:{label:'薰衣草紫',sky:{day:'#5a48ab,#6f5cc0',wet:'#57508a,#6c64a0',night:'#372b70,#4d3f8f'},
      bg:['#ebe6ff','#1e1838'],ink:['#34285f','#ebe6ff'],card:['#f8f6ff','#2e2552'],line:['#7b6fb5','#a99fe0'],
      logo:'<rect width="64" height="64" fill="#a597f2"/><g transform="translate(32 32) rotate(13) scale(.93) translate(-32 -32.500)"><rect x="14" y="3" width="36" height="59" rx="11" fill="#34285f"/><rect x="18.500" y="7.500" width="27" height="22" rx="7" fill="#ece7ff"/><path d="M23 13.500h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="24.500" cy="39" r="5.200" fill="#ffc93c"/><g transform="translate(39.3 39.5) scale(0.46)" fill="#fff"><circle cx="-10" cy="3" r="6.500"/><circle cx="10.500" cy="2.500" r="7"/><circle cx="-1" cy="-2" r="10"/><path d="M-10 0h20.500v9.500H-10z"/></g><path transform="translate(24.5 52) scale(0.95)" d="M0-7c3 4 5 6.500 5 9A5 5 0 0 1-5 2c0-2.500 2-5 5-9z" fill="#4db4ff"/><path transform="translate(39.5 52.3) scale(0.9)" d="M2-7L-5 1.500h4L-2.500 7 5-1.500H1z" fill="#ff6f59" stroke="#ff6f59" stroke-linejoin="round"/></g>'}
  }
};
// 用哪一組：這支手機選過的，再來是網址的 ?look=，最後是預設
BRAND.pick=()=>{let k;try{k=JSON.parse(localStorage.getItem('spot_look'))}catch{}return[k,new URLSearchParams(location.search).get('look')].find(x=>Object.hasOwn(BRAND.looks,x))||BRAND.look};
BRAND.use=(k,d=document)=>{
  const l=BRAND.looks[BRAND.on=k];
  for(const c of['bg','ink','card','line'])d.documentElement.style.setProperty('--'+c,`light-dark(${l[c][0]},${l[c][1]})`);
  for(const x in l.sky)d.documentElement.style.setProperty('--sky-'+x,l.sky[x]);
  // 天氣卡裡的白底小卡不分深淺色模式
  d.documentElement.style.setProperty('--tip',l.card[0]);d.documentElement.style.setProperty('--tipInk',l.ink[0]);
  d.querySelectorAll('meta[name=theme-color]').forEach((m,i)=>m.content=l.bg[i]);
  d.querySelectorAll('link[rel$=icon]').forEach(x=>x.href=k===BRAND.look?'icon.png':`icon-${k}.png`);
};
BRAND.svg=l=>`<svg viewBox="0 0 64 64" aria-hidden="true">${l.logo}</svg>`;
