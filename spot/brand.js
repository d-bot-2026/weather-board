// 名稱、標誌、色彩都在這裡。改完執行 node spot/tools/brand.mjs，會更新 index.html 的標題與分享資訊，並重畫 icon.png、og.png
const BRAND={
  name:'我家氣象台',
  en:'My Weather Channel',
  short:'我家氣象台',            // 手機桌面圖示下面的字
  tagline:'你在意的地方，現在天氣怎樣？',
  desc:'選台灣 1 到 3 個你在意的地點，打開就看到那裡的氣溫、要不要帶傘和氣象署特報。',
  status:'試作版',
  base:'https://d-bot-2026.github.io/weather-board/spot/',
  look:'cloud',                 // 標誌還沒定案，先用這個
  // 色彩順序：[亮色, 深色]。bg 底色、ink 文字、card 區塊、line 框線
  looks:{
    roof:{label:'家字頭',bg:['#ffffff','#101a33'],ink:['#16306e','#dfe8ff'],card:['#eaf0ff','#1b2a4f'],line:['#6f86bd','#8ea6dc'],
      logo:'<rect width="64" height="64" fill="#16306e"/><circle cx="32" cy="14" r="6" fill="#ff5a47"/><path d="M10 37l3-10.500H53L48.500 36" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M22.500 54a6.500 6.500 0 0 1 .5-13 10 10 0 0 1 18.500-1A7.200 7.200 0 0 1 42 54z" fill="#7cc4ff"/>'},
    vane:{label:'屋頂風標',bg:['#8fd3f4','#0d2a3d'],ink:['#0e2f4a','#cfeeff'],card:['#d9f2fd','#153e58'],line:['#3f7ea1','#74b4d6'],
      logo:'<rect width="64" height="64" fill="#0e2f4a"/><path d="M10 64V48L32 30l22 18v16z" fill="#fff"/><rect x="26.500" y="47" width="11" height="11" rx="1.500" fill="#ffc933"/><path d="M32 32V9" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/><path d="M17 17h27" stroke="#ff6b4a" stroke-width="4"/><path d="M43 9.500L55 17l-12 7.500zM10 10.500h7l5 6.500-5 6.500h-7l4-6.500z" fill="#ff6b4a"/>'},
    mono:{label:'MwC 字母',bg:['#ffb703','#33240a'],ink:['#231500','#ffe3a1'],card:['#ffe6a8','#4a3610'],line:['#8f6700','#c79a3a'],
      logo:'<rect width="64" height="64" fill="#231500"/><g fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.500 44V21L14.500 32 22.500 21v23" stroke="#fff"/><path d="M28.500 31c.8 8.500 2 13 3.700 13s2.300-9 4-9 2.300 9 4 9 2.900-4.500 3.700-13" stroke="#6cc8ff"/><path d="M59 33.500a6.500 6.500 0 1 0 0 8.500" stroke="#ffb703"/></g>'},
    tv:{label:'電視台',bg:['#f1efff','#18152b'],ink:['#231c47','#e7e2ff'],card:['#dfdaff','#2a2549'],line:['#7a70b8','#9d93dc'],
      logo:'<rect width="64" height="64" fill="#231c47"/><path d="M32 22L22 8M32 22L42 8" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/><clipPath id="tvc"><path d="M32 17.500L55 34v18a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4V34z"/></clipPath><g clip-path="url(#tvc)"><path d="M9 10h9.200v50H9z" fill="#ffd23f"/><path d="M18.200 10h9.200v50h-9.200z" fill="#4fc3f7"/><path d="M27.400 10h9.200v50h-9.200z" fill="#5fd39a"/><path d="M36.600 10h9.200v50h-9.200z" fill="#ff7a59"/><path d="M45.800 10H55v50h-9.200z" fill="#8f7bff"/></g>'},
    cloud:{label:'屋頂雲',bg:['#bdeedd','#0f3029'],ink:['#0f3b33','#d3f7ea'],card:['#e5faf2','#184439'],line:['#46897a','#74b8a7'],
      logo:'<rect width="64" height="64" fill="#2fa98c"/><path d="M42 11h6v13h-6z" fill="#0f3b33"/><g fill="#fff"><circle cx="17.500" cy="42" r="9.500"/><circle cx="46.500" cy="42" r="9.500"/><circle cx="25" cy="47" r="9.500"/><circle cx="39" cy="47" r="9.500"/><path d="M17 28h30v20H17z"/></g><path d="M32 9L54 30H10z" fill="#ff6f59" stroke="#ff6f59" stroke-width="4" stroke-linejoin="round"/><circle cx="25" cy="40.500" r="2.700" fill="#0f3b33"/><circle cx="39" cy="40.500" r="2.700" fill="#0f3b33"/><path d="M28 46a5 5 0 0 0 8 0" fill="none" stroke="#0f3b33" stroke-width="2.600" stroke-linecap="round"/>'}
  }
};
// 比較標誌用：網址加 ?look=roof、vane、mono 或 tv
BRAND.use=(k,r=document.documentElement)=>{const l=BRAND.looks[k]||BRAND.looks[BRAND.look];for(const c of['bg','ink','card','line'])r.style.setProperty('--'+c,`light-dark(${l[c][0]},${l[c][1]})`);return l};
BRAND.svg=l=>`<svg viewBox="0 0 64 64" aria-hidden="true">${l.logo}</svg>`;
