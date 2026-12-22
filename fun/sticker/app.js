// 貼紙版預覽：和原版 /fun/ 讀同一份資料（public_fun），原版不受影響。
// 貼過的貼紙只存在這個瀏覽器的 localStorage；只有「我看到彩虹了」會送出回報（鄉鎮代碼，不含經緯度）。
'use strict';
const SB_URL = 'https://irjlmimefhijhogznxyq.supabase.co';
const SB_KEY = 'sb_publishable_b_NSM-IbOEo3A6Omg9C00w_fzW9j_pg';
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// 圖鑑順序。off：還沒有資料能判斷，先不開放
const STICKERS = {
  sun: ['大太陽', '白天放晴'], cloud: ['多雲', '雲比較多的日子'], rain: ['濕答答', '降雨機率 70% 以上'], umb: ['帶傘日', '可能會下雨'],
  thun: ['雷雨', '預報有雷雨'], tee: ['曬得乾', '曬衣指數 4 星以上'], onion: ['洋蔥日', '一天內體感差 8 度以上'], heat: ['暖暖包', '你附近跌破 10°C'],
  pot: ['火鍋夜', '火鍋指數 4 星以上'], tea: ['珍奶日', '天氣舒服的日子'], ice: ['剉冰日', '現在 28°C 以上'], moon: ['晚安', '晚上來貼'],
  mt: ['高山結冰', '高山跌破 0°C'], bow: ['彩虹', '回報看到彩虹'], tang: ['冬至湯圓', '冬至當天'], typ: ['颱風', '還沒開放', 'off'],
};

// 色調：[名稱, 封面, 封面上的字, 紙, 格線, 字, 按鈕, 膠帶]。要加節日色調，多加一行並在 autoTone 決定何時用
const TONES = {
  pink: ['粉紅', '#ff7ab8', '#5a0f38', '#fffaff', '#eee4ff', '#4b2a75', '#c9176b', '#ffe45c'],
  sun: ['晴天', '#ffc93c', '#5a3200', '#fffdf4', '#ffefc2', '#5a3200', '#c2410c', '#a9e8ff'],
  rain: ['雨天', '#7fb4e6', '#10294d', '#f8fbff', '#dfeafa', '#1d3a66', '#1f5fae', '#d9d2ff'],
  cold: ['寒流', '#bfeaf2', '#0d3d52', '#ffffff', '#d9f1f6', '#124a60', '#0b6f8c', '#ffd0dc'],
  night: ['夜晚', '#2c2a6e', '#ffffff', '#3b3985', '#4b499b', '#ffffff', '#c9176b', '#ffd95a'],
  fest: ['過年', '#d42a28', '#ffffff', '#fff8ee', '#fde3d2', '#7a1414', '#b3122b', '#ffd95a'],
};
const TONE_VARS = ['--cover', '--on', '--paper', '--grid', '--ink', '--btn', '--tape'];
// 每年人工維護：節氣取自中央氣象署曆象資料，過年為除夕到初五
const TERMS = { '2026-12-22': '冬至', '2027-01-05': '小寒', '2027-01-20': '大寒', '2027-02-04': '立春', '2027-02-19': '雨水', '2027-03-06': '驚蟄' };
const FEST = [['2027-02-05', '2027-02-10']];

const HOTPOT_TXT = ['很暖，吃冰比吃鍋合理', '偏暖，清爽的鍋可以', '微涼，很適合吃鍋', '冷冷的，吃鍋的好晚上', '又濕又冷，薑母鴨排隊要提早'];
const LAUNDRY_TXT = ['別掙扎了，烘衣機見', '很難乾，建議室內晾加電風扇', '勉強可以，厚衣服就別了', '曬得乾，早點晾出去', '大太陽等級，棉被也拿出來曬'];

// ---- 儲存 ----
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
};
// 原版的 fun_town 存的是純文字，兩版共用同一個選擇
const savedTown = () => { try { return localStorage.getItem('fun_town'); } catch (e) { return null; } };
const saveTown = (v) => { try { localStorage.setItem('fun_town', v); } catch (e) { /* 無痕模式存不了就算了 */ } };
let album = store.get('sticker_album_v1', {});     // { '2026-12-22': { s: 'tang', p: '臺北市中正區' } }
let rainbows = store.get('sticker_rainbow_v1', {}); // { '2026-12-22': 1 }
let lockTone = store.get('sticker_tone_v1', null);
if (!TONES[lockTone]) lockTone = null;

// ---- 時間與工具 ----
let D = null, TI = 0, albumMonth = null;
const twParts = (ms) => { const o = {}; new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false }).formatToParts(new Date(ms)).forEach((p) => { o[p.type] = p.value; }); return { d: `${o.year}-${o.month}-${o.day}`, h: +o.hour % 24 }; };
const today = () => twParts(Date.now()).d;
const nowH = () => twParts(Date.now()).h;
const isNight = (h) => h >= 18 || h < 5;
const fmtT = (e) => new Date(e * 1000).toLocaleTimeString('zh-TW', { timeZone: 'Asia/Taipei', hour: '2-digit', minute: '2-digit', hour12: false });
const deg = (v) => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}°C`;
const stationName = (n) => (/站$/.test(n) ? n : n + '站');
const stars = (v) => '★'.repeat(Math.round(v)) + '☆'.repeat(5 - Math.round(v));
const art = (k, label) => `<svg viewBox="-80 -80 160 160" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><use href="#s-${k}"/></svg>`;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), Math.max(2600, m.length * 110)); }

// ---- 預報與指數（公式和原版相同，兩版要一起改）----
function slotAt(k) { const r = D.fc[TI]?.[k]; return r ? { at: r[0], rh: r[1], pop: r[2], wx: r[3] == null ? '' : D.wxd[r[3]] ?? '', wind: r[4] } : null; }
function slotIndexFor(off, hour) { const k = Math.round((Date.parse(today() + 'T00:00:00+08:00') + off * 864e5 + hour * 36e5 - D.base * 1000) / 108e5); return k >= 0 && k < 16 ? k : -1; }
const currentSlot = () => Math.max(0, Math.floor((Date.now() - D.base * 1000) / 108e5));
const tier = (v) => Math.max(0, Math.min(4, Math.round(v) - 1));
function hotpot(off) {
  const s = slotAt(slotIndexFor(off, 18)); if (!s || s.at == null) return null;
  let v = s.at <= 12 ? 5 : s.at <= 15 ? 4.5 : s.at <= 18 ? 4 : s.at <= 21 ? 3 : s.at <= 24 ? 2 : s.at <= 27 ? 1.5 : 1;
  if ((s.pop ?? 0) >= 50 || (s.rh ?? 0) >= 88) v += .5;
  v = Math.min(5, Math.max(1, v)); return { v, at: s.at, txt: HOTPOT_TXT[tier(v)] };
}
function laundry(off) {
  const ss = [slotIndexFor(off, 9), slotIndexFor(off, 12)].filter((k) => k >= 0).map(slotAt).filter(Boolean); if (!ss.length) return null;
  const pop = Math.max(...ss.map((s) => s.pop ?? 0)), avg = (f, d) => ss.reduce((a, s) => a + (s[f] ?? d), 0) / ss.length, rh = avg('rh', 80), wx = ss.map((s) => s.wx).join('');
  let v = 1;
  if (pop < 50) { v = 5; if (pop >= 30) v -= 1; if (rh > 85) v -= 2; else if (rh > 75) v -= 1; if (/陰/.test(wx) && !/晴/.test(wx)) v -= 1; if (avg('wind', 0) >= 3) v += .5; v = Math.min(5, Math.max(1, v)); }
  return { v, pop, rh: Math.round(rh), txt: LAUNDRY_TXT[tier(v)] };
}

// 整理成畫面要用的一份摘要
function summary() {
  const t = D.towns[TI], C = D.cold, h = nowH(), k0 = currentSlot(), s0 = slotAt(k0) || {};
  const ats = []; for (let k = k0; k < k0 + 8; k++) { const s = slotAt(k); if (s?.at != null) ats.push(s.at); }
  // 今天剩下的時段；晚上 9 點後只剩現在這一格
  const rest = []; for (let k = k0; k < 16 && twParts(D.base * 1000 + k * 108e5).d === today(); k++) { const s = slotAt(k); if (s) rest.push(s); }
  const warmOff = h >= 21 ? 1 : 0, dryOff = h < 11 ? 0 : 1;
  return {
    place: t[1] + t[2], town: t[2], station: t[5], now: t[6], low: t[7], h, wx: (s0.wx || '').replace(/^(晴|陰)$/, '$1天'), pop: rest.length ? Math.max(...rest.map((s) => s.pop ?? 0)) : null,
    restWx: rest.map((s) => s.wx).join(''), popNow: s0.pop ?? 0, min: ats.length ? Math.min(...ats) : null, max: ats.length ? Math.max(...ats) : null,
    pot: hotpot(warmOff), potDay: ['今晚', '明晚'][warmOff], dry: laundry(dryOff), dryDay: ['今天', '明天'][dryOff],
    ice: C.lc?.['0'] ?? 0, surge: !!C.drop && C.drop.n >= 50 && (C.drop.avg <= -2 || C.drop.n3 >= 100), term: TERMS[today()], stale: Date.now() / 1000 - D.obs_t > 90 * 60,
  };
}

// 依今天的資料排出可以貼的貼紙，前面的優先，取三張
function choices(s) {
  const c = [], add = (ok, k, why) => { if (ok && !c.some((x) => x.k === k)) c.push({ k, why }); };
  const night = isNight(s.h), range = s.min != null ? Math.round(s.max - s.min) : 0;
  add(rainbows[today()], 'bow', '你看到彩虹了');
  add(s.term === '冬至', 'tang', '今天冬至');
  add(s.low != null && s.low < 10, 'heat', `${stationName(s.station)}今天最低 ${s.low != null ? deg(s.low) : ''}`);
  add(/雷/.test(s.restWx), 'thun', '今天預報有雷雨');
  add(s.pop >= 70, 'rain', `降雨機率 ${s.pop}%`);
  add(s.pop >= 40 && s.pop < 70, 'umb', `降雨機率 ${s.pop}%`);
  add(range >= 8 && s.min < 20, 'onion', `體感差 ${range} 度`);
  add(s.now >= 28, 'ice', `現在 ${s.now != null ? deg(s.now) : ''}`);
  add(s.pot && s.pot.v >= 4, 'pot', `${s.potDay}體感約 ${s.pot ? Math.round(s.pot.at) : ''}°C`);
  add(!night && /晴/.test(s.wx), 'sun', `現在${s.wx}`);
  add(s.dryDay === '今天' && s.dry && s.dry.v >= 4, 'tee', `今天曬衣 ${s.dry ? Math.round(s.dry.v) : ''} 顆星`);
  add(night, 'moon', '晚上來貼');
  add(!night && /雲|陰/.test(s.wx), 'cloud', `現在${s.wx}`);
  add(s.ice > 0, 'mt', `${s.ice} 個高山站結冰`);
  add(s.now >= 16 && s.now < 28, 'tea', `現在 ${s.now != null ? deg(s.now) : ''}`);
  add(!c.length, 'tea', '今天就喝珍奶');
  return c.slice(0, 3);
}

// ---- 色調 ----
function autoTone(s) {
  const d = today(); if (FEST.some(([a, b]) => d >= a && d <= b)) return 'fest';
  if (isNight(s ? s.h : nowH())) return 'night'; if (!s) return 'pink';
  if (s.surge || (s.low != null && s.low < 10)) return 'cold'; if (s.popNow >= 50 || /雨/.test(s.wx)) return 'rain'; if (/晴/.test(s.wx)) return 'sun'; return 'pink';
}
function applyTone() {
  const auto = autoTone(D && summary()), k = lockTone || auto;
  TONE_VARS.forEach((v, i) => document.documentElement.style.setProperty(v, TONES[k][i + 1])); $('meta[name=theme-color]').content = TONES[k][1];
  $('#tones').innerHTML = `<button type="button" data-tone="" aria-pressed="${!lockTone}">自動（現在是${TONES[auto][0]}）</button>` + Object.entries(TONES).map(([id, t]) => `<button type="button" data-tone="${id}" aria-pressed="${lockTone === id}"><i style="background:${t[1]}"></i>${t[0]}</button>`).join('');
}

// ---- 今天 ----
function headline(s) {
  const first = s.term ? `今天${s.term}` : s.wx ? `現在${s.wx}` : '今天的天氣', range = s.min != null ? s.max - s.min : 0;
  return first + (s.low != null && s.low < 10 ? '，很冷' : range >= 8 ? '，早晚差很多' : '');
}
function tape(s) {
  const C = D.cold, lc = C.lc || {};
  if (s.surge) return `全台比昨天冷 ${Math.abs(C.drop.avg).toFixed(1)} 度`;
  if (lc['10'] >= 20) return `今天 ${lc['10']} 站跌破 10°C`; if (lc['15'] >= 20) return `今天 ${lc['15']} 站跌破 15°C`;
  return s.now != null ? `${s.town}現在 ${deg(s.now)}` : '';
}
function facts(s) {
  const rows = [], low = D.cold.low?.[0], ice = D.cold.mt0?.[0];
  if (low) rows.push(['heat', `平地最冷 ${deg(low[3])}`, `${low[1]}${low[2]}（${stationName(low[0])}），${fmtT(low[4])} 出現`]);
  if (ice) rows.push(['mt', `${ice[0]} ${deg(ice[1])}`, `今天 ${s.ice} 個高山站跌破 0°C`]);
  if (s.min != null) rows.push(['onion', `體感 ${Math.round(s.min)} 到 ${Math.round(s.max)}°C`, `${s.town}接下來 24 小時` + (s.max - s.min >= 8 ? '，穿得方便脫比較好' : '，變化不大')]);
  if (s.dry) rows.push(['tee', `${s.dryDay}曬衣 ${stars(s.dry.v)}`, `${s.dry.txt}。降雨機率最高 ${s.dry.pop}%、濕度約 ${s.dry.rh}%`]);
  if (s.pot) rows.push(['pot', `${s.potDay}火鍋 ${stars(s.pot.v)}`, `${s.pot.txt}。體感約 ${Math.round(s.pot.at)}°C`]);
  return rows.map(([k, h, p]) => `<li>${art(k)}<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></li>`).join('');
}
function renderToday(pop) {
  const s = summary(), mine = album[today()], tp = tape(s);
  const near = s.now != null ? `${stationName(s.station)}現在 ${deg(s.now)}` + (s.low != null ? `，今天最低 ${deg(s.low)}` : '') : '附近測站暫時沒有資料';
  const burst = pop ? Array.from({ length: 12 }, (_, i) => `<b style="--a:${i * 30}deg;background:${['#ffd21f', '#4cb8ff', '#7bd957', '#ff5a6e'][i % 4]}"></b>`).join('') : '';
  $('#today').innerHTML = (s.stale ? `<p class="warn">觀測資料已超過 90 分鐘沒有更新（最後 ${fmtT(D.obs_t)}），可能不是最新。</p>` : '')
    + `<div class="center"><h2>${esc(headline(s))}</h2>${tp ? `<div class="tape">${esc(tp)}</div>` : ''}<p>${esc(near)}</p>
    <div class="slot${pop ? ' pop' : ''}" id="slot">${mine ? art(mine.s, STICKERS[mine.s]?.[0]) + burst : '今天還沒貼'}</div>
    ${mine ? `<h2 style="margin-top:0">貼好了：${esc(STICKERS[mine.s]?.[0])}</h2><button class="primary" id="toAlbum" type="button">看收集冊</button><button class="link" id="stick" type="button">換一張</button>` : '<button class="primary" id="stick" type="button">貼上今天的天氣</button>'}</div>
    <ul class="facts">${facts(s)}</ul>
    <div class="rain-ask">${art('bow')}<div><h3>看到彩虹了嗎？</h3>回報就能貼彩虹貼紙。需要定位，只會記到鄉鎮。</div><button id="bowBtn" type="button" ${rainbows[today()] ? 'disabled' : ''}>${rainbows[today()] ? '已回報' : '我看到了'}</button></div>
    <p class="note">觀測時間 ${fmtT(D.obs_t)}，資料來源：中央氣象署。體感、曬衣、火鍋依氣象署鄉鎮預報計算，僅供生活參考；特報與災害資訊請以<a href="https://www.cwa.gov.tw/">中央氣象署</a>為準。貼紙只存在這個瀏覽器，換手機或清除資料就會不見。<a href="../">看原來的版本</a></p>`;
  $('#stick').onclick = openSheet; $('#bowBtn').onclick = reportRainbow; if (mine) $('#toAlbum').onclick = () => show('album');
}

// ---- 挑貼紙：拖曳或點一下 ----
function openSheet() {
  const s = summary();
  $('#choices').innerHTML = choices(s).map((c) => `<button type="button" data-k="${c.k}">${art(c.k)}${STICKERS[c.k][0]}<span>${esc(c.why)}</span></button>`).join('');
  document.querySelectorAll('#choices button').forEach((b) => bindChoice(b, s.place));
  $('#sheet').hidden = false; const el = $('#slot');
  // 小螢幕上，圓圈要留在選單上方才拖得到
  const room = innerHeight - $('#sheet').offsetHeight, r = el.getBoundingClientRect(); scrollBy({ top: r.top - Math.max(8, (room - r.height) / 2), behavior: 'auto' });
  $('#choices button').focus({ preventScroll: true });
}
function closeSheet() { $('#sheet').hidden = true; }
function place(k, p) {
  const next = { ...album, [today()]: { s: k, p } }; album = next; closeSheet(); renderToday(true);
  if (!store.set('sticker_album_v1', next)) toast('這個瀏覽器不能儲存（可能是無痕模式），關掉後貼紙會不見');
  ($('#toAlbum')).focus({ preventScroll: true });
}
function bindChoice(btn, p) {
  const k = btn.dataset.k; let ghost = null, start = null, moved = false;
  const move = (x, y) => { ghost.style.transform = `translate(${x}px,${y}px) rotate(-8deg)`; };
  const over = (x, y) => { const r = $('#slot').getBoundingClientRect(); return Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) < r.width * .7; };
  const end = () => { ghost?.remove(); ghost = null; start = null; btn.classList.remove('held'); $('#slot').classList.remove('over'); };
  btn.onpointerdown = (e) => { if (e.button) return; start = [e.clientX, e.clientY]; moved = false; btn.setPointerCapture(e.pointerId); };
  btn.onpointermove = (e) => {
    if (!start) return; const x = e.clientX, y = e.clientY;
    if (!ghost) { if (Math.hypot(x - start[0], y - start[1]) < 8) return; moved = true; ghost = document.createElement('div'); ghost.className = 'ghost'; ghost.innerHTML = art(k); document.body.append(ghost); btn.classList.add('held'); }
    move(x, y); $('#slot').classList.toggle('over', over(x, y));
  };
  btn.onpointerup = (e) => { const hit = ghost && over(e.clientX, e.clientY); end(); if (hit) place(k, p); };
  btn.onpointercancel = end;
  btn.onclick = () => { if (moved) { moved = false; return; } place(k, p); };
}

// ---- 收集冊與圖鑑 ----
const monthDays = (m) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate();
const firstWeekday = (m) => new Date(m + '-01T00:00:00Z').getUTCDay();
const shiftMonth = (m, n) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5) - 1 + n, 1)).toISOString().slice(0, 7);
const monthKeys = (m) => Object.keys(album).filter((d) => d.startsWith(m) && STICKERS[album[d].s]);
function renderAlbum() {
  const now = today(), m = albumMonth ||= now.slice(0, 7), got = monthKeys(m);
  let cells = [...'日一二三四五六'].map((w) => `<span>${w}</span>`).join('') + '<div></div>'.repeat(firstWeekday(m));
  for (let d = 1; d <= monthDays(m); d++) { const key = `${m}-${String(d).padStart(2, '0')}`, a = got.includes(key) && album[key]; cells += `<div class="${key === now ? 'now' : ''}">${a ? art(a.s, `${d} 日 ${STICKERS[a.s][0]}`) : '<i></i>'}${d}</div>`; }
  $('#view-album').innerHTML = `<div class="month"><button type="button" id="prev" aria-label="上個月">←</button><div><h2>${+m.slice(0, 4)} 年 ${+m.slice(5)} 月</h2><p>${got.length ? `貼了 ${got.length} 天，${new Set(got.map((d) => album[d].s)).size} 款` : '這個月還沒貼'}</p></div><button type="button" id="next" aria-label="下個月" ${m >= now.slice(0, 7) ? 'disabled' : ''}>→</button></div>
    <div class="cal">${cells}</div><button class="primary" id="share" type="button" ${got.length ? '' : 'disabled'}>分享這個月</button><p class="note">一天一張，漏掉幾天也沒關係。</p>`;
  $('#prev').onclick = () => { albumMonth = shiftMonth(m, -1); renderAlbum(); }; $('#next').onclick = () => { albumMonth = shiftMonth(m, 1); renderAlbum(); }; $('#share').onclick = () => shareMonth(m);
}
function renderBook() {
  const have = new Set(Object.values(album).map((a) => a.s)), keys = Object.keys(STICKERS), n = keys.filter((k) => have.has(k)).length;
  $('#view-book').innerHTML = `<h2>貼紙圖鑑</h2><p>已收集 ${n} 款，共 ${keys.length} 款</p><div class="book">${keys.map((k) => `<div class="${have.has(k) ? '' : 'no'}">${art(k)}<h3>${STICKERS[k][0]}</h3><p>${STICKERS[k][1]}</p></div>`).join('')}</div>`;
}
async function shareMonth(m) {
  const css = getComputedStyle(document.documentElement), v = (n) => css.getPropertyValue(n).trim(), got = monthKeys(m), n = monthDays(m), off = firstWeekday(m);
  const font = 'font-family="Huninn,PingFang TC,Microsoft JhengHei,sans-serif" font-weight="700" text-anchor="middle"', rowH = Math.ceil((n + off) / 7) > 5 ? 150 : 176;
  let cells = ''; for (let d = 1; d <= n; d++) { const i = d + off - 1, x = 156 + (i % 7) * 128, y = 390 + Math.floor(i / 7) * rowH, a = got.includes(`${m}-${String(d).padStart(2, '0')}`) && album[`${m}-${String(d).padStart(2, '0')}`]; cells += (a ? `<g transform="translate(${x} ${y}) scale(.86)">${STICKER_ART[a.s]}</g>` : `<circle cx="${x}" cy="${y}" r="40" fill="none" stroke="${v('--ink')}" stroke-opacity=".3" stroke-width="4" stroke-dasharray="9 9"/>`) + `<text x="${x}" y="${y + 84}" font-size="28" fill="${v('--ink')}" ${font}>${d}</text>`; }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><defs>${STICKER_DEFS}</defs><rect width="1080" height="1350" fill="${v('--cover')}"/><rect x="50" y="170" width="980" height="1090" rx="50" fill="${v('--paper')}"/><text x="540" y="112" font-size="66" fill="${v('--on')}" ${font}>我的 ${+m.slice(5)} 月天氣</text><text x="540" y="262" font-size="38" fill="${v('--ink')}" ${font}>貼了 ${got.length} 天</text>${cells}<text x="540" y="1318" font-size="30" fill="${v('--on')}" ${font}>天天貼天氣，觀測資料來源：中央氣象署</text></svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const im = new Image(); im.src = url; await im.decode(); const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; cv.getContext('2d').drawImage(im, 0, 0);
    const file = new File([await new Promise((r) => cv.toBlob(r, 'image/png'))], `weather-${m}.png`, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('已下載分享圖');
  } catch (e) { if (e.name !== 'AbortError') toast('分享圖產生失敗，請再試一次'); } finally { URL.revokeObjectURL(url); }
}

// ---- 定位與彩虹回報 ----
const locate = () => new Promise((res, rej) => {
  if (!isSecureContext || !navigator.geolocation) return rej(new Error('這個瀏覽器不支援定位，LINE、Facebook 內建瀏覽器請改用 Safari 或 Chrome 開啟。'));
  navigator.geolocation.getCurrentPosition((p) => res(p.coords), (e) => rej(new Error({ 1: '定位權限被關掉了，請到瀏覽器或手機設定允許後再試一次。', 2: '暫時抓不到位置，請確認手機的定位服務有打開。', 3: '定位逾時，請到訊號較好的地方再試一次。' }[e.code])), { timeout: 15000, maximumAge: 6e5 });
});
function nearestTown({ latitude: la, longitude: lo }) { const c = Math.cos(la * Math.PI / 180); let bi = 0, bd = Infinity; D.towns.forEach((t, i) => { const d = (t[3] - la) ** 2 + ((t[4] - lo) * c) ** 2; if (d < bd) { bd = d; bi = i; } }); return bi; }
async function rpc(fn, body) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 25000);
  try { const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(timer); }
}
async function reportRainbow() {
  const b = $('#bowBtn'), reset = (m) => { b.disabled = false; b.textContent = '我看到了'; toast(m); }; b.disabled = true; b.textContent = '定位中…';
  let ti; try { ti = nearestTown(await locate()); } catch (e) { reset(e.message); return; }
  try { const j = await rpc('fun_report', { p_kind: 'rainbow', p_value: 'seen', p_geocode: D.towns[ti][0] }); if (!j.ok) throw new Error('rejected'); } catch (e) { reset('回報失敗，請稍後再試'); return; }
  rainbows = { ...rainbows, [today()]: 1 }; store.set('sticker_rainbow_v1', rainbows); renderToday(); toast(`感謝回報！已記在${D.towns[ti][1]}${D.towns[ti][2]}，彩虹貼紙可以貼了`);
}

// ---- 頁面切換、地點、載入 ----
function show(v) {
  closeSheet(); ['today', 'album', 'book'].forEach((x) => { $('#view-' + x).hidden = x !== v; });
  document.querySelectorAll('nav button').forEach((b) => (b.dataset.view === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  if (v === 'album') { albumMonth = null; renderAlbum(); } if (v === 'book') renderBook(); scrollTo(0, 0);
}
function fillTowns(cty) { $('#twn').innerHTML = D.towns.map((t, i) => (t[1] === cty ? `<option value="${i}">${esc(t[2])}</option>` : '')).join(''); }
function setTown(i, keep) { TI = i; const t = D.towns[i]; if (!keep) saveTown(t[0]); $('#cty').value = t[1]; fillTowns(t[1]); $('#twn').value = i; closeSheet(); renderToday(); applyTone(); }
async function load() {
  let d; try { d = await rpc('public_fun', {}); if (!d?.towns?.length) throw new Error('沒有資料'); } catch (e) { if (!D) { $('#today').innerHTML = '<p class="state">暫時讀不到天氣資料。<br><button id="retry" type="button">再試一次</button></p>'; $('#retry').onclick = load; } return; }
  // 正在挑貼紙時不重畫，免得打斷拖曳
  if (!$('#sheet').hidden) return;
  D = d; $('#cty').innerHTML = [...new Set(D.towns.map((t) => t[1]))].map((c) => `<option>${esc(c)}</option>`).join('');
  let i = D.towns.findIndex((t) => t[0] === savedTown()); if (i < 0) i = D.towns.findIndex((t) => t[1] === '臺北市' && t[2] === '中正區'); setTown(Math.max(0, i), true);
}
$('#defs').innerHTML = `<defs>${STICKER_DEFS}${Object.entries(STICKER_ART).map(([k, v]) => `<g id="s-${k}">${v}</g>`).join('')}</defs>`;
$('#cty').onchange = (e) => setTown(D.towns.findIndex((t) => t[1] === e.target.value));
$('#twn').onchange = (e) => setTown(+e.target.value);
$('#geo').onclick = async (e) => { if (!D) return; const b = e.currentTarget; b.disabled = true; b.textContent = '定位中…'; try { setTown(nearestTown(await locate())); toast(`已定位到${D.towns[TI][1]}${D.towns[TI][2]}`); } catch (err) { toast(err.message); } finally { b.disabled = false; b.textContent = '定位'; } };
$('#toneBtn').onclick = () => { const p = $('#tonePanel'); p.hidden = !p.hidden; $('#toneBtn').setAttribute('aria-expanded', !p.hidden); };
$('#tones').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; lockTone = b.dataset.tone || null; store.set('sticker_tone_v1', lockTone); applyTone(); };
$('#sheetClose').onclick = () => { closeSheet(); $('#stick').focus(); };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#sheet').hidden) $('#sheetClose').click(); });
document.querySelectorAll('nav button').forEach((b) => { b.onclick = () => show(b.dataset.view); });
applyTone(); load(); setInterval(load, 10 * 60 * 1000);
