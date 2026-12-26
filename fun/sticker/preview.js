// 規劃預覽：讓人先看到後面各階段大概長什麼樣子。不讀資料庫、不存貼紙、不送回報。
// 畫面上的數字除非標「真實資料」，其餘都是假的；每一頁上方都要標明。
'use strict';
const FAKE = '示意畫面，數字與地點都是假的', REAL = '示意畫面，數字是 12/23 早上 9 點的真實資料';
const DONE = '已上線', DOING = '正在做', PLAN = '規劃中';
// 台北站、高雄站 12/22 09:00 到 12/23 09:00 的逐時氣溫（中央氣象署觀測）
const TPE = [19.7, 20.7, 21.8, 22.7, 22.9, 23.1, 21.7, 21.1, 20.6, 20.2, 20.1, 20, 20, 20, 20.2, 20, 19.8, 19.7, 20, 20.4, 20.8, 21.1, 21.2, 21.7, 22.5];
const KHH = [19, 22.1, 23.6, 24.5, 25.5, 24.3, 24.3, 23.9, 23.1, 21.8, 21, 20, 20, 19.8, 19.7, 19.3, 18.6, 18.5, 18.4, 18, 18.2, 18.1, 18.1, 18.5, 20.2];

const card = (h, body) => `<div class="card"><h2>${h}</h2>${body}</div>`;
const checks = (rows) => `<ul class="checks">${rows.map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('')}</ul>`;
// 和正式畫面同一個版型：標題、圖、說明、問題、三張貼紙
const hero = (o) => `<div class="hero"><h2 class="title">${o.title}</h2><div class="art${o.cut ? ' cut' : ''}"><svg viewBox="0 0 390 300" aria-hidden="true">${o.art}</svg></div><div class="bar"><p class="why">${o.why}</p>${o.btn || ''}</div>
  <div class="ask"><h2>${o.ask}</h2><div id="choices">${o.picks.map(([k, t]) => `<button type="button" data-k="${k}">${art(k)}${t}</button>`).join('')}</div><p>${o.hint || '選一張，貼進今天'}</p></div></div>`;
const island = `<g transform="translate(-95 0)"><path d="${ISLAND}" class="isl-sh" transform="translate(4 7)"/><path d="${ISLAND}" class="isl-b"/><path d="${ISLAND}" fill="url(#g-ty)"/>`;
const at = (lon, lat) => { const [x, y] = pt(lon, lat); return [x - 95, y]; };
const pin = (k, lon, lat, w, r = 0) => sticker(k, ...at(lon, lat), w, r);
const tag = (x, y, a, b) => text(x, y, 17, a) + (b ? text(x, y + 20, 14, b) : '');
const COLD = [['heat', '冷到發抖'], ['onion', '要穿外套'], ['tea', '還好嘛']];
const FLIP = mapArt({ id: '466920', v: 19.6, hot: true }, { id: '467441', v: 17.8 });

// 24 小時氣溫圖
const X = (i) => 36 + i * 12, Y = (v) => 20 + (26 - v) * 19;
function chart() {
  const t = (x, y, s, a = 'middle') => `<text x="${x}" y="${y}" font-size="13" text-anchor="${a}">${s}</text>`;
  const line = (v, c) => `<path d="M${v.map((y, i) => `${X(i)} ${Y(y).toFixed(1)}`).join('L')}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(24)}" cy="${Y(v[24])}" r="5" fill="${c}"/>`;
  return `<svg class="chart" id="chart" viewBox="0 0 366 218" role="img" aria-label="過去 24 小時台北與高雄每小時氣溫。白天高雄較高，晚上 10 點左右交叉，之後高雄較低。"><rect x="${X(8.3)}" y="20" width="${12 * 13.3}" height="171" fill="var(--grid)" opacity=".55"/>${t(X(15), 36, '夜間')}`
    + [18, 20, 22, 24, 26].map((v) => `<path d="M36 ${Y(v)}H324" class="grid"/>${t(30, Y(v) + 4, v + '°', 'end')}`).join('') + t(24, 212, '昨天 9 時', 'start') + t(X(9), 212, '18 時') + t(X(15), 212, '0 時') + t(362, 212, '今早 9 時', 'end')
    + line(KHH, '#1f5fae') + line(TPE, '#d8480f') + t(332, Y(22.5) + 5, '台北', 'start') + t(332, Y(20.2) + 5, '高雄', 'start') + `<path id="cross" d="M0 20V191" stroke="var(--ink)" stroke-width="1.5" visibility="hidden"/></svg>`;
}
const whyPanel = () => `<h2>為什麼高雄反而冷？</h2><p>過去 24 小時，每小時氣溫</p>${chart()}<p class="read" id="read">手指在圖上滑，看每小時幾度</p>
  <ol class="steps"><li><b>白天，高雄比較熱</b>下午 1 點 25.5°，同時間台北 22.9°。</li><li><b>入夜後，高雄降得多</b>傍晚 5 點到清晨 4 點，高雄降 5.1 度，台北只降 0.2 度。晚上 10 點左右，兩邊交叉。</li><li><b>常見的原因</b>雲少、風小的夜裡，地面的熱容易散掉，氣溫掉得快；雲多或有風時，就比較降不下來。</li></ol>
  <p class="src">測站：台北站（中正區）、高雄站（楠梓區），觀測到 12/23 09:00。資料來源：中央氣象署。第 3 點是一般原理，不是針對昨晚的分析。</p>`;
function bindWhy() {
  const b = $('#whyBtn'), p = $('#whyPanel'), c = $('#chart'), x = $('#cross');
  b.onclick = () => { p.hidden = !p.hidden; b.setAttribute('aria-expanded', !p.hidden); b.textContent = p.hidden ? '為什麼？看圖' : '收起'; if (!p.hidden) p.scrollIntoView({ block: 'start' }); };
  c.onpointermove = c.onpointerdown = (e) => { const r = c.getBoundingClientRect(), i = Math.max(0, Math.min(24, Math.round(((e.clientX - r.left) / r.width * 366 - 36) / 12))); x.setAttribute('d', `M${X(i)} 20V191`); x.setAttribute('visibility', 'visible'); $('#read').textContent = `${i < 15 ? '昨天' : '今天'} ${(9 + i) % 24} 時：台北 ${deg(TPE[i])}，高雄 ${deg(KHH[i])}`; };
}
const mineRow = (k, a, b, v) => `<li>${art(k)}<div>${a}<b>${b}</b></div><strong>${v}</strong></li>`;

// ---- 每個項目：[代號, 名稱, 圖, 狀態, 色調, 標示, 說明, 畫面, 綁定] ----
const YEARS = [2, 0, 3, 1, 0, 4, 1, 2, 0, 3];
const STAGES = [
  { name: '補專業度', when: '現在', goal: '讓人看得出背後有真的氣象數據。', items: [
    ['story', '每天一則天氣故事', 'onion', DONE], ['days', '節日節氣限定貼紙', 'tang', DONE],
    ['why', '點開看「為什麼」', 'heat', DOING, 'cold', REAL, '故事旁邊多一顆按鈕，想深入的人才點。', () => hero({ title: '今早，高雄<br>比台北冷', art: FLIP, why: '今早高雄最低溫，比台北低了 1.8 度。', btn: '<button type="button" id="whyBtn" aria-expanded="false" aria-controls="whyPanel">為什麼？看圖</button>', ask: '你那邊早上冷嗎？', picks: COLD }) + `<div class="panel solo" id="whyPanel" style="margin-top:12px" hidden>${whyPanel()}</div>`, bindWhy],
    ['mine', '貼完，看你那邊的天氣', 'umb', DOING, 'cold', REAL, '貼紙貼好後，馬上回報你那一區的天氣和建議。', () => `<div class="hero short"><h2 class="title" style="font-size:30px">今早，高雄<br>比台北冷</h2><div style="height:18px"></div><div class="panel" style="position:relative"><div class="slot" style="top:-100px">${art('onion', '洋蔥')}</div><h2>貼好了！來看你那邊</h2><p>台北市中正區，你貼的是「要穿外套」</p><ul class="mine">`
      + mineRow('sun', '今早最低，觀測', '比昨天高 3.7 度', '19.6°') + mineRow('moon', '今晚體感，預報', '晚歸帶件薄外套就好', '22~23°') + mineRow('onion', '明早 7 點體感，預報', '比今晚涼，多穿一件', '19°') + mineRow('umb', '到明晚的降雨機率，預報', '最高就這樣，傘可以不帶', '20%')
      + '</ul><div class="rank"><h3>今早，你那邊比九成的地方暖</h3><p>和全台 458 個平地測站的最低溫相比</p><div class="track"><i style="width:90%"></i><b style="left:90%">你</b></div><div class="ends"><span>最冷</span><span>最暖</span></div></div><p class="src">觀測：台北站，12/23 09:00。預報：中央氣象署鄉鎮預報。資料來源：中央氣象署，生活建議僅供參考。</p></div></div>'],
    ['rare', '這件事有多難得', 'mt', PLAN, 'cold', FAKE, '拿歷史資料比，才知道今天特不特別。要先補過去的資料。', () => hero({ title: '今早，高雄<br>比台北冷', art: FLIP, why: '近 10 年的 12 月，只有 16 天這樣。', ask: '你遇過幾次？', picks: [['mt', '第一次'], ['tea', '好幾次'], ['heat', '沒注意']] })
      + card('近 10 年 12 月，各有幾天', `<svg class="chart" viewBox="0 0 366 170" role="img" aria-label="示意長條圖，2016 到 2025 年 12 月高雄比台北冷的天數">${YEARS.map((n, i) => `<text x="${22 + i * 36}" y="${134 - n * 26}" font-size="15" font-weight="700" text-anchor="middle">${n}</text>${n ? `<path d="M${11 + i * 36} 140v${-n * 26 + 4}q0 -4 4 -4h14q4 0 4 4v${n * 26 - 4}z" fill="var(--btn)"/>` : ''}<text x="${22 + i * 36}" y="160" font-size="13" text-anchor="middle">${2016 + i}</text>`).join('')}<path d="M4 140H362" stroke="var(--ink)"/></svg><p class="src">示意的假數字。正式版會用中央氣象署的歷史觀測計算，並寫清楚用了哪幾年、哪些測站。</p>`)],
  ] },
  { name: '跟著季節走', when: '1 到 3 月', goal: '讓人想再回來看今天有沒有新的。', items: [
    ['snow', '追雪看板', 'snow', PLAN, 'cold', FAKE, '只講現在的條件和氣象署說了什麼，不自己預測會不會下雪。', () => hero({ title: '合歡山現在<br>零下 1.2 度', art: bigArt('snow', deg(-1.2), '低溫和濕度都到了'), why: '這是現場條件，不代表會下雪。', ask: '你想去追雪嗎？', picks: [['snow', '衝了'], ['pot', '在家吃鍋'], ['heat', '光看就冷']] })
      + card('現在的條件', checks([['氣溫 0° 以下', '有，−1.2°'], ['濕度 95% 以上', '有，98%'], ['過去 1 小時雨量', '0.5 毫米']])) + card('氣象署怎麼說', '<p>這裡會放氣象署最新的高山降雪新聞稿重點，附上原文連結和發布時間。</p>') + card('過去幾年', '<p>哪幾天真的下過雪、當時幾度，讓人知道現在離下雪有多近。</p>')],
    ['sakura', '櫻花前線', 'sakura', PLAN, 'pink', FAKE, '引用氣象署的官方花期預報，其他景點靠大家回報。', () => hero({ title: '阿里山的櫻花<br>快開了', art: island + '</g>' + pin('sakura', 120.8, 23.51, 92, -6) + pin('sakura', 120.95, 23.95, 74, 8) + pin('sakura', 121.55, 25.15, 60, 0) + tag(66, 172, '阿里山', '預報 3 月中') + tag(326, 124, '九族', '預報 2 月初') + tag(330, 44, '陽明山', '12 人回報開了'), why: '阿里山和九族是氣象署的花期預報，陽明山是大家的回報。', ask: '你那邊開花了嗎？', picks: [['sakura', '開了'], ['bud', '還是花苞'], ['cloud', '還沒動靜']] })
      + card('你想去的地方', checks([['阿里山，吉野櫻', '氣象署預報'], ['九族，八重櫻', '氣象署預報'], ['其他景點', '比往年早或晚']]) + '<p class="src">資料來源會標明：台版櫻花前線（中央氣象署與農業試驗所）。其他景點只寫大概區間，不寫確定日期。</p>')],
  ] },
  { name: '大家一起貼', when: '春天', goal: '把每個人的感覺，和實際氣溫放在一起看。', items: [
    ['map', '全台貼紙地圖', 'heat', PLAN, 'sun', FAKE, '每個人貼的貼紙，合起來就是今天的台灣。', () => hero({ title: '今天 1,284 人<br>貼了天氣', art: island + '</g>' + pin('heat', 121.45, 25.0, 84, -6) + pin('onion', 120.95, 24.55, 70, 6) + pin('onion', 120.6, 23.95, 70, -5) + pin('tea', 120.35, 23.1, 74, 5) + pin('tee', 120.55, 22.5, 70, -6) + pin('umb', 121.55, 23.9, 70, 6) + tag(318, 54, '北部', '冷到發抖') + tag(330, 150, '東部', '在下雨') + tag(62, 212, '南部', '還好嘛'), why: '同一天，北部在發抖，南部覺得還好。', ask: '你那邊呢？', picks: COLD, hint: '貼上去，地圖就會多你一張' })
      + card('感覺和實測', '<p>同樣 16 度，誰覺得比較冷？</p>' + [['台北', 72], ['台中', 54], ['高雄', 83]].map(([n, v]) => `<div class="track" style="background:var(--grid);margin-top:36px"><i style="width:${v}%"></i><b style="left:0;transform:none">${n}，${v}% 的人貼了「冷到發抖」</b></div>`).join('') + '<p class="src">只記到鄉鎮，不記個人位置。人數太少的地方不顯示。需要新的後端和防灌水機制。</p>')],
    ['bow', '彩虹快報', 'bow', PLAN, 'rain', FAKE, '有人看到彩虹，附近的人馬上知道。', () => hero({ title: '北投剛剛<br>有人看到彩虹', art: bigArt('bow', '', '10 分鐘內 6 人回報'), why: '背對太陽，抬頭看看你那邊。', ask: '你看到了嗎？', picks: [['bow', '看到了'], ['umb', '在下雨'], ['cloud', '只有雲']] }) + card('剛剛的回報', checks([['台北市北投區', '16:42，4 人'], ['台北市士林區', '16:40，2 人'], ['新北市淡水區', '16:31，3 人']]) + '<p class="src">累積夠多回報後，就能整理出最常看到彩虹的地方和時段。</p>')],
  ] },
  { name: '擴大', when: '夏天前後', goal: '換季換主題，也讓收集冊帶得走。', items: [
    ['summer', '夏天版：最熱與避暑', 'ice', PLAN, 'sun', FAKE, '冬天講冷，夏天換成講熱和哪裡涼快。', () => hero({ title: '台北熱到 37 度<br>陽明山只有 28', art: splitArt({ name: '陽明山', k: 'tee', v: 28.1 }, { name: '台北', k: 'ice', v: 36.8, hot: true }, '差了 8.7 度'), cut: true, why: '同一個城市，往山上走就涼快多了。', ask: '你怎麼消暑？', picks: [['ice', '吃剉冰'], ['mt', '往山上跑'], ['tea', '喝珍奶']] }) + card('離你最近的涼快地方', checks([['陽明山', '28.1°'], ['烏來', '30.4°'], ['平溪', '31.0°']]))],
    ['keep', '換手機也帶得走', 'moon', PLAN, 'pink', FAKE, '現在貼紙只存在自己的手機，之後可以搬。', () => `<div class="panel solo"><h2>把收集冊帶到新手機</h2><p>在新手機輸入這組代碼，貼紙就會回來。</p><div class="center"><div class="tape">洋蔥 珍奶 彩虹 月亮</div></div><div class="book">${['onion', 'tea', 'bow', 'moon', 'tang', 'dawn'].map((k) => `<div>${art(k)}</div>`).join('')}</div><p class="src">不用註冊帳號，也不用留電子郵件。做法還沒定案。</p></div>`],
    ['ja', '日文版', 'tea', PLAN, 'pink', FAKE, '把台灣氣溫翻成日本人熟悉的感覺。', () => hero({ title: '今日の台北は<br>東京の5月なみ', art: bigArt('tee', deg(23.6), '長袖＋うすい上着', true), why: '朝は15.9°。はおるものがあると安心。', ask: '台湾、どうですか？', picks: [['tee', 'ちょうどいい'], ['heat', '寒い'], ['ice', '暑い']], hint: '1枚えらんで、今日に貼ろう' })],
  ] },
];
const SCREENS = STAGES.flatMap((s, i) => s.items.filter((x) => x[7]).map((x) => ({ id: x[0], name: x[1], state: x[3], tone: x[4], flag: x[5], note: x[6], html: x[7], bind: x[8], stage: i })));

function setTone(k) { TONE_VARS.forEach((v, i) => document.documentElement.style.setProperty(v, TONES[k][i + 1])); $('meta[name=theme-color]').content = TONES[k][1]; }
function overview() {
  setTone('pink');
  const chip = (s) => `<span class="chip ${s === DONE ? 'on' : s === PLAN ? 'plan' : ''}">${s}</span>`;
  $('#app').innerHTML = '<div class="intro"><h2>之後會長怎樣</h2><p>點進去看每一項大概的樣子。順序還在討論，都可以改。</p></div>' + STAGES.map((s, i) => `<section class="card stage${i ? '' : ' now'}">${i ? '' : '<span class="here">我們在這裡</span>'}<div class="stage-head"><h2>${i + 1}. ${s.name}</h2><span>${s.when}</span></div><p>${s.goal}</p><ul class="items">${s.items.map((x) => `<li><a href="${x[7] ? '#' + x[0] : './'}">${art(x[2])}<b>${x[1]}</b>${chip(x[3])}</a></li>`).join('')}</ul></section>`).join('');
  $('#pager').hidden = true;
}
function render() {
  const i = SCREENS.findIndex((x) => x.id === location.hash.slice(1)); if (i < 0) { overview(); scrollTo(0, 0); return; }
  const s = SCREENS[i], prev = SCREENS[i - 1], next = SCREENS[i + 1]; setTone(s.tone);
  $('#app').innerHTML = `<p class="flag">${s.note}<br>${s.flag}</p>` + s.html();
  document.querySelectorAll('#choices button').forEach((b) => { b.onclick = () => toast('這是預覽，不會存進你的收集冊'); });
  s.bind?.();
  $('#pager').hidden = false; $('#pager').innerHTML = `${prev ? `<a href="#${prev.id}">上一個</a>` : ''}<a class="main" href="#">總覽</a><a href="#${next ? next.id : ''}">${next ? '下一個' : '看完了'}</a>`;
  scrollTo(0, 0);
}
$('#defs').innerHTML = `<defs>${STICKER_DEFS}${Object.entries(STICKER_ART).map(([k, v]) => `<g id="s-${k}">${v}</g>`).join('')}</defs>`;
addEventListener('hashchange', render); render();
