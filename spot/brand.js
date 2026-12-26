// 名稱、標誌、色彩都在這裡。改完執行 node spot/tools/brand.mjs，會更新 index.html 的標題與分享資訊，並重畫 icon.png、og.png
const BRAND={
  name:'我家氣象台',
  en:'My Weather Channel',
  short:'我家氣象台',            // 手機桌面圖示下面的字
  tagline:'你在意的地方，現在天氣怎樣？',
  desc:'選台灣 1 到 3 個你在意的地點，打開就看到那裡的氣溫、要不要帶傘和氣象署特報。',
  status:'試作版',
  base:'https://d-bot-2026.github.io/weather-board/spot/',
  look:'warm',                  // 標誌還沒定案，先用這個
  // 色彩順序：[亮色, 深色]。bg 底色、ink 文字、card 區塊、line 框線
  looks:{
    warm:{label:'晴天的家',bg:['#ffe2c6','#2f1b12'],ink:['#5a2617','#ffe6d1'],card:['#fff3e6','#472a1d'],line:['#a8674a','#d39a7c'],
      logo:'<rect width="64" height="64" fill="#ffb877"/><circle cx="32" cy="12" r="6" fill="#fff0a8"/><path d="M9.500 37l4-9.500Q32 17 50.500 27.500l4 9.500" fill="none" stroke="#c5432d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><g fill="#fffaf2"><circle cx="20" cy="47" r="7.500"/><circle cx="44" cy="47" r="7.500"/><circle cx="32" cy="42" r="11"/><path d="M20 40h24v14.500H20z"/></g><g fill="#ffb59e"><ellipse cx="21" cy="49.500" rx="3" ry="2"/><ellipse cx="43" cy="49.500" rx="3" ry="2"/></g><circle cx="26" cy="44.5" r="2.300" fill="#5a2617"/><circle cx="38" cy="44.5" r="2.300" fill="#5a2617"/><path d="M28.5 48.0a4 4 0 0 0 7 0" fill="none" stroke="#5a2617" stroke-width="2.300" stroke-linecap="round"/>'},
    night:{label:'亮著燈的家',bg:['#ffe9b8','#1f2140'],ink:['#2b2d5b','#ffedc4'],card:['#fff6df','#2f3260'],line:['#8a7fae','#a9a3d6'],
      logo:'<rect width="64" height="64" fill="#2b2d5b"/><circle cx="32" cy="11.500" r="5.500" fill="#ffd66b"/><path d="M13.500 29Q32 18 50.500 29V52a5 5 0 0 1-5 5h-27a5 5 0 0 1-5-5z" fill="#ffd66b"/><path d="M9.500 37l4-9.500Q32 17 50.500 27.500l4 9.500" fill="none" stroke="#ff7d5c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(5.100 7.800) scale(.84)"><g fill="#fffaf0"><circle cx="20" cy="47" r="7.500"/><circle cx="44" cy="47" r="7.500"/><circle cx="32" cy="42" r="11"/><path d="M20 40h24v14.500H20z"/></g><g fill="#ffb59e"><ellipse cx="21" cy="49.500" rx="3" ry="2"/><ellipse cx="43" cy="49.500" rx="3" ry="2"/></g><circle cx="26" cy="45" r="2.300" fill="#2b2d5b"/><circle cx="38" cy="45" r="2.300" fill="#2b2d5b"/><path d="M28.5 48.5a4 4 0 0 0 7 0" fill="none" stroke="#2b2d5b" stroke-width="2.300" stroke-linecap="round"/></g>'},
    hug:{label:'戴屋頂的雲',bg:['#ffdcd2','#331a18'],ink:['#6b2a26','#ffe3dc'],card:['#fff0eb','#4c2a27'],line:['#b56c62','#d99a90'],
      logo:'<rect width="64" height="64" fill="#ff9b85"/><circle cx="32" cy="11" r="5.500" fill="#ffe27a"/><g fill="#fffaf5"><circle cx="16.500" cy="45" r="8.500"/><circle cx="47.500" cy="45" r="8.500"/><circle cx="25.500" cy="50" r="8"/><circle cx="38.500" cy="50" r="8"/><ellipse cx="32" cy="39" rx="17" ry="12"/></g><path d="M9 35l4.500-9.500Q32 13.500 50.500 25.500L55 35Q32 24 9 35z" fill="#b8392f" stroke="#b8392f" stroke-width="3.500" stroke-linejoin="round"/><g fill="#ffb8a6"><ellipse cx="19.500" cy="46.500" rx="3.200" ry="2.200"/><ellipse cx="44.500" cy="46.500" rx="3.200" ry="2.200"/></g><circle cx="26" cy="42" r="2.300" fill="#6b2a26"/><circle cx="38" cy="42" r="2.300" fill="#6b2a26"/><path d="M28.5 45.5a4 4 0 0 0 7 0" fill="none" stroke="#6b2a26" stroke-width="2.300" stroke-linecap="round"/>'}
  }
};
// 比較標誌用：網址加 ?look=night 或 hug
BRAND.use=(k,r=document.documentElement)=>{const l=BRAND.looks[k]||BRAND.looks[BRAND.look];for(const c of['bg','ink','card','line'])r.style.setProperty('--'+c,`light-dark(${l[c][0]},${l[c][1]})`);return l};
BRAND.svg=l=>`<svg viewBox="0 0 64 64" aria-hidden="true">${l.logo}</svg>`;
