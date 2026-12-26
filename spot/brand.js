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
  // 色彩順序：[亮色, 深色]。bg 底色、ink 文字、card 區塊、line 框線。sky 是天氣卡的漸層：day 白天、wet 陰雨、night 晚上，上面放白字，對比至少 4.5；light 的主題放深色字，手機在深色模式也維持淺色
  looks:{
    sky:{label:'天空藍',sky:{day:'#2974b2,#277da8',wet:'#4c7190,#4c7b92',night:'#2e6089,#317394'},
      bg:['#ddf0ff','#0e2542'],ink:['#143a66','#ddf0ff'],card:['#f0f9ff','#19375c'],line:['#4f80b0','#86b5e0'],
      logo:'<rect width="64" height="64" fill="#5cb8f5"/><g transform="translate(32 32) rotate(13) scale(.93) translate(-32 -32.500)"><rect x="14" y="3" width="36" height="59" rx="11" fill="#143a66"/><rect x="18.500" y="7.500" width="27" height="22" rx="7" fill="#d3eeff"/><path d="M23 13.500h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="24.500" cy="39" r="5.200" fill="#ffc93c"/><g transform="translate(39.3 39.5) scale(0.46)" fill="#fff"><circle cx="-10" cy="3" r="6.500"/><circle cx="10.500" cy="2.500" r="7"/><circle cx="-1" cy="-2" r="10"/><path d="M-10 0h20.500v9.500H-10z"/></g><path transform="translate(24.5 52) scale(0.95)" d="M0-7c3 4 5 6.500 5 9A5 5 0 0 1-5 2c0-2.500 2-5 5-9z" fill="#6fcbff"/><path transform="translate(39.5 52.3) scale(0.9)" d="M2-7L-5 1.500h4L-2.500 7 5-1.500H1z" fill="#ff6f59" stroke="#ff6f59" stroke-linejoin="round"/></g>'},
    coral:{label:'珊瑚橘',sky:{day:'#b35349,#af6047',wet:'#a15957,#a56359',night:'#894b44,#985d4b'},
      bg:['#ffe5df','#331c1c'],ink:['#4a2438','#ffe5df'],card:['#fff5f2','#4a2b2c'],line:['#a8696a','#d89c98'],
      logo:'<rect width="64" height="64" fill="#ff8e7a"/><g transform="translate(32 32) rotate(13) scale(.93) translate(-32 -32.500)"><rect x="14" y="3" width="36" height="59" rx="11" fill="#4a2438"/><rect x="18.500" y="7.500" width="27" height="22" rx="7" fill="#ffe3dc"/><path d="M23 13.500h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="24.500" cy="39" r="5.200" fill="#ffc93c"/><g transform="translate(39.3 39.5) scale(0.46)" fill="#fff"><circle cx="-10" cy="3" r="6.500"/><circle cx="10.500" cy="2.500" r="7"/><circle cx="-1" cy="-2" r="10"/><path d="M-10 0h20.500v9.500H-10z"/></g><path transform="translate(24.5 52) scale(0.95)" d="M0-7c3 4 5 6.500 5 9A5 5 0 0 1-5 2c0-2.500 2-5 5-9z" fill="#6cc3ff"/><path transform="translate(39.5 52.3) scale(0.9)" d="M2-7L-5 1.500h4L-2.500 7 5-1.500H1z" fill="#ff8e7a" stroke="#ff8e7a" stroke-linejoin="round"/></g>'},
    lilac:{label:'薰衣草紫',sky:{day:'#7262c2,#8663c2',wet:'#70669d,#7f6ba0',night:'#5e4fa6,#7b5cb1'},
      bg:['#ebe6ff','#1e1838'],ink:['#34285f','#ebe6ff'],card:['#f8f6ff','#2e2552'],line:['#7b6fb5','#a99fe0'],
      logo:'<rect width="64" height="64" fill="#a597f2"/><g transform="translate(32 32) rotate(13) scale(.93) translate(-32 -32.500)"><rect x="14" y="3" width="36" height="59" rx="11" fill="#34285f"/><rect x="18.500" y="7.500" width="27" height="22" rx="7" fill="#ece7ff"/><path d="M23 13.500h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="24.500" cy="39" r="5.200" fill="#ffc93c"/><g transform="translate(39.3 39.5) scale(0.46)" fill="#fff"><circle cx="-10" cy="3" r="6.500"/><circle cx="10.500" cy="2.500" r="7"/><circle cx="-1" cy="-2" r="10"/><path d="M-10 0h20.500v9.500H-10z"/></g><path transform="translate(24.5 52) scale(0.95)" d="M0-7c3 4 5 6.500 5 9A5 5 0 0 1-5 2c0-2.500 2-5 5-9z" fill="#4db4ff"/><path transform="translate(39.5 52.3) scale(0.9)" d="M2-7L-5 1.500h4L-2.500 7 5-1.500H1z" fill="#ff6f59" stroke="#ff6f59" stroke-linejoin="round"/></g>'},
    mint:{label:'薄荷綠',light:true,sky:{day:'#d2f4e5,#b5e8d3',wet:'#d3e9e1,#bcd9cf',night:'#bfe3dc,#a3d0ca'},
      bg:['#f1fbf6','#f1fbf6'],ink:['#1b443c','#1b443c'],card:['#dff5ea','#dff5ea'],line:['#5a8f7e','#5a8f7e'],
      logo:'<rect width="64" height="64" fill="#a6e6cf"/><g transform="translate(32 32) rotate(13) scale(.93) translate(-32 -32.500)"><rect x="14" y="3" width="36" height="59" rx="11" fill="#1f4a42"/><rect x="18.500" y="7.500" width="27" height="22" rx="7" fill="#eafaf3"/><path d="M23 13.500h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="24.500" cy="39" r="5.200" fill="#ffc93c"/><g transform="translate(39.3 39.5) scale(0.46)" fill="#fff"><circle cx="-10" cy="3" r="6.500"/><circle cx="10.500" cy="2.500" r="7"/><circle cx="-1" cy="-2" r="10"/><path d="M-10 0h20.500v9.500H-10z"/></g><path transform="translate(24.5 52) scale(0.95)" d="M0-7c3 4 5 6.500 5 9A5 5 0 0 1-5 2c0-2.500 2-5 5-9z" fill="#4db4ff"/><path transform="translate(39.5 52.3) scale(0.9)" d="M2-7L-5 1.500h4L-2.500 7 5-1.500H1z" fill="#ff6f59" stroke="#ff6f59" stroke-linejoin="round"/></g>'},
    cloud:{label:'雲朵白',light:true,sky:{day:'#ffffff,#f3f8fd',wet:'#f0f4f8,#e0e8ef',night:'#e6eaf6,#d3daee'},
      bg:['#e6edf4','#e6edf4'],ink:['#2b4157','#2b4157'],card:['#f8fbfd','#f8fbfd'],line:['#6a8299','#6a8299'],
      logo:'<rect width="64" height="64" fill="#d3e0ec"/><g transform="translate(32 32) rotate(13) scale(.93) translate(-32 -32.500)"><rect x="14" y="3" width="36" height="59" rx="11" fill="#fff"/><rect x="18.500" y="7.500" width="27" height="22" rx="7" fill="#b9defa"/><path d="M23 13.500h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="24.500" cy="39" r="5.200" fill="#ffc93c"/><g transform="translate(39.3 39.5) scale(0.46)" fill="#93a7bb"><circle cx="-10" cy="3" r="6.500"/><circle cx="10.500" cy="2.500" r="7"/><circle cx="-1" cy="-2" r="10"/><path d="M-10 0h20.500v9.500H-10z"/></g><path transform="translate(24.5 52) scale(0.95)" d="M0-7c3 4 5 6.500 5 9A5 5 0 0 1-5 2c0-2.500 2-5 5-9z" fill="#4db4ff"/><path transform="translate(39.5 52.3) scale(0.9)" d="M2-7L-5 1.500h4L-2.500 7 5-1.500H1z" fill="#ff6f59" stroke="#ff6f59" stroke-linejoin="round"/></g>'}
  }
};
// 用哪一組：這支手機選過的，再來是網址的 ?look=，最後是預設
BRAND.pick=()=>{let k;try{k=JSON.parse(localStorage.getItem('spot_look'))}catch{}return[k,new URLSearchParams(location.search).get('look')].find(x=>Object.hasOwn(BRAND.looks,x))||BRAND.look};
BRAND.use=(k,d=document)=>{
  const l=BRAND.looks[BRAND.on=k];
  for(const c of['bg','ink','card','line'])d.documentElement.style.setProperty('--'+c,`light-dark(${l[c][0]},${l[c][1]})`);
  for(const x in l.sky)d.documentElement.style.setProperty('--sky-'+x,l.sky[x]);
  d.documentElement.classList.toggle('light',!!l.light);
  d.querySelectorAll('meta[name=theme-color]').forEach((m,i)=>m.content=l.bg[i]);
  d.querySelectorAll('link[rel$=icon]').forEach(x=>x.href=k===BRAND.look?'icon.png':`icon-${k}.png`);
};
BRAND.svg=l=>`<svg viewBox="0 0 64 64" aria-hidden="true">${l.logo}</svg>`;
