// 名稱、標誌、色彩都在這裡。改完執行 node spot/tools/brand.mjs，會更新 index.html 的標題與分享資訊，並重畫 icon.png、og.png
const BRAND={
  name:'定點氣象服務',          // 暫名
  short:'定點氣象',             // 手機桌面圖示下面的字
  tagline:'你在意的地方，現在天氣怎樣？',
  desc:'選台灣 1 到 3 個你在意的地點，打開就看到那裡的氣溫、要不要帶傘和氣象署特報。',
  status:'試作版',
  base:'https://d-bot-2026.github.io/weather-board/spot/',
  look:'window',
  // 色彩順序：[亮色, 深色]。bg 底色、ink 文字、card 區塊、line 框線
  looks:{
    window:{label:'窗',bg:['#ffd23f','#3a2e08'],ink:['#1f1a0c','#ffe9a8'],card:['#fff3c4','#4d3e10'],line:['#8a7420','#b89b45'],
      logo:'<rect width="64" height="64" fill="#1f1a0c"/><path d="M11 20a9 9 0 0 1 9-9h10v19H11z" fill="#37a3e0"/><circle cx="21.500" cy="21.500" r="5.500" fill="#ffd23f"/><path d="M34 11h10a9 9 0 0 1 9 9v10H34z" fill="#dfe9ee"/><path d="M37 26a4.500 4.500 0 0 1 1-8.500 6 6 0 0 1 11.500 1.500 3.600 3.600 0 0 1-.5 7z" fill="#7f97a5"/><path d="M11 34h19v19H20a9 9 0 0 1-9-9z" fill="#1c5f7c"/><path d="M17.500 38l-1.500 4M25.500 38l-1.500 4M20.500 45.500l-1.500 4M27 45.500l-1.500 4" stroke="#8fe0ff" stroke-width="2.600" stroke-linecap="round"/><path d="M34 34h19v10a9 9 0 0 1-9 9H34z" fill="#4a3f8f"/><path d="M42 37.500a6.500 6.500 0 1 0 6.500 9A7.500 7.500 0 0 1 42 37.500z" fill="#ffe9a8"/>'},
    contour:{label:'等壓線',bg:['#b9ead3','#0c2f29'],ink:['#0d3b36','#d5f7e8'],card:['#e3f8ee','#154139'],line:['#3f7f72','#6fb3a2'],
      logo:'<rect width="64" height="64" fill="#0d3b36"/><g fill="none" stroke-linecap="round" stroke-width="4"><path d="M35 24c7-1 12 4 11 11s-7 11-14 10-11-7-9-13 6-7 12-8z" stroke="#b9ead3"/><path d="M33 14c13-3 24 6 23 19S45 56 31 55 9 45 11 32s10-15 22-18z" stroke="#4fb596"/></g><circle cx="34.500" cy="34.500" r="5.500" fill="#ff6a3d"/>'},
    drop:{label:'水滴地標',bg:['#cfe0ff','#0f1d3f'],ink:['#10285c','#dbe7ff'],card:['#eaf1ff','#1a2c57'],line:['#5a74ad','#8ea6dc'],
      logo:'<rect width="64" height="64" fill="#2456d6"/><path d="M32 57C22 45 14 37 14 26a18 18 0 0 1 36 0c0 11-8 19-18 31z" fill="#fff"/><path d="M32 12c5 7 10 11.500 10 17a10 10 0 0 1-20 0c0-5.500 5-10 10-17z" fill="#2456d6"/><path d="M27 29.500a5 5 0 0 0 4 5" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>'}
  }
};
// 比較標誌用：網址加 ?look=contour 或 ?look=drop
BRAND.use=(k,r=document.documentElement)=>{const l=BRAND.looks[k]||BRAND.looks[BRAND.look];for(const c of['bg','ink','card','line'])r.style.setProperty('--'+c,`light-dark(${l[c][0]},${l[c][1]})`);return l};
BRAND.svg=l=>`<svg viewBox="0 0 64 64" aria-hidden="true">${l.logo}</svg>`;
