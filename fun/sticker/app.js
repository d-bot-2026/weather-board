// 天天貼天氣（貼紙版預覽）：先講一則今天有趣的天氣，看完挑一張貼紙當回答。原版 /fun/ 不受影響。
// 資料：public_fun（和原版共用）與 public_fun_story（近 9 天觀測摘要，挑故事的規則在 story.js）。
// 貼過的貼紙只存在這個瀏覽器的 localStorage；只有「我看到彩虹了」會送出回報（鄉鎮代碼，不含經緯度）。
'use strict';
const SB_URL = 'https://irjlmimefhijhogznxyq.supabase.co';
const SB_KEY = 'sb_publishable_b_NSM-IbOEo3A6Omg9C00w_fzW9j_pg';
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// 圖鑑順序。off：還沒有資料能判斷，先不開放
const STICKERS = {
  sun: ['大太陽', '出太陽的日子'], cloud: ['多雲', '雲比較多的日子'], tee: ['一件就夠', '穿得輕鬆的日子'], onion: ['洋蔥日', '要穿脫外套的日子'],
  heat: ['暖暖包', '冷到發抖的日子'], pot: ['火鍋夜', '想吃鍋的日子'], tea: ['珍奶日', '剛剛好的日子'], ice: ['剉冰日', '熱到想吃冰'],
  umb: ['帶傘日', '怕下雨的日子'], rain: ['濕答答', '你那邊降雨機率 70% 以上'], thun: ['雷雨', '你那邊預報有雷雨'], moon: ['晚安', '晚上 9 點後來貼'],
  mt: ['高山結冰', '高山結冰的故事日'], plain: ['普通日', '全台都普普通通'], bow: ['彩虹', '回報看到彩虹'], tang: ['冬至湯圓', '冬至當天'],
  dawn: ['元旦日出', '1 月 1 日'], bud: ['立春發芽', '立春當天'], hong: ['紅包', '過年期間'], typ: ['颱風', '還沒開放', 'off'],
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
// 每年人工維護：節氣取自中央氣象署曆象資料，過年為除夕到初五。
// 日期: [標題第一行, 第二行, 說明, 主圖, 問題, 三張貼紙, 限定貼紙名稱（沒有就不預告）]
const DAYS = {
  '2026-12-22': ['今天冬至', '夜晚最長的一天', '過了今天，白天會一天比一天長。', 'tang', '湯圓吃了嗎？', [['tang', '吃了'], ['pot', '改吃鍋'], ['tea', '喝珍奶']], '冬至湯圓'],
  '2027-01-01': ['新年第一天', '看到日出了嗎？', '2027 年的第一個早上。', 'dawn', '你的元旦早上？', [['dawn', '有看到'], ['cloud', '被雲擋住'], ['moon', '睡過頭']], '元旦日出'],
  '2027-01-05': ['今天小寒', '冷的季節到了', '二十四節氣的倒數第二個，下一個是大寒。', 'heat', '你那邊冷嗎？', [['heat', '冷到發抖'], ['onion', '要穿外套'], ['tea', '還好嘛']]],
  '2027-01-20': ['今天大寒', '最後一個節氣', '二十四節氣走到最後一個，接著就是立春。', 'pot', '今天想吃什麼？', [['pot', '吃鍋'], ['heat', '先暖手'], ['ice', '照樣吃冰']]],
  '2027-02-04': ['今天立春', '春天第一天', '曆法上的春天從今天開始，天氣可不一定照著走。', 'bud', '你那邊像春天嗎？', [['bud', '像春天'], ['heat', '還是冬天'], ['tee', '像夏天']], '立春發芽'],
  '2027-02-06': ['大年初一', '新年快樂', '祝你今年天天好天氣。', 'hong', '今天怎麼過？', [['hong', '領紅包'], ['sun', '出門走春'], ['pot', '在家吃']], '過年紅包'],
  '2027-02-19': ['今天雨水', '雨開始變多', '名字就叫雨水的節氣。', 'umb', '你那邊下雨了嗎？', [['umb', '有帶傘'], ['cloud', '只有雲'], ['sun', '大太陽']]],
  '2027-03-06': ['今天驚蟄', '蟲子起床了', '古人說，春雷會把冬眠的蟲子叫醒。', 'thun', '你醒了嗎？', [['sun', '醒了'], ['moon', '還想睡'], ['tea', '先喝一杯']]],
};
const FEST = [['2027-02-05', '2027-02-10']];
const LAUNDRY_TXT = [['曬不乾', '別掙扎了，烘衣機見'], ['很難乾', '晾室內，加電風扇'], ['勉強曬得乾', '厚衣服就先別洗了'], ['曬得乾', '早點晾出去'], ['很好曬', '棉被也拿出來']];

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
let D = null, ST = null, TI = 0, albumMonth = null, dragging = false, editing = false;
const twParts = (ms) => { const o = {}; new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false }).formatToParts(new Date(ms)).forEach((p) => { o[p.type] = p.value; }); return { d: `${o.year}-${o.month}-${o.day}`, h: +o.hour % 24 }; };
const today = () => twParts(Date.now()).d;
const nowH = () => twParts(Date.now()).h;
const fmtT = (e) => new Date(e * 1000).toLocaleTimeString('zh-TW', { timeZone: 'Asia/Taipei', hour: '2-digit', minute: '2-digit', hour12: false });
const num1 = (v) => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}`;
const deg = (v) => num1(v) + '°';
const tai = (s) => String(s ?? '').replace(/臺/g, '台');
const shortTown = (t) => (t.length > 2 ? tai(t).replace(/[區鄉鎮市]$/, '') : tai(t));
const stationName = (n) => (/站$/.test(n) ? n : n + '站');
const art = (k, label) => `<svg viewBox="-80 -80 160 160" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><use href="#s-${k}"/></svg>`;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), Math.max(2600, m.length * 110)); }

// ---- 預報與指數（曬衣、火鍋、彩虹的公式和原版相同，兩版要一起改）----
function slotAt(k) { const r = D.fc[TI]?.[k]; return r ? { at: r[0], rh: r[1], pop: r[2], wx: r[3] == null ? '' : D.wxd[r[3]] ?? '', wind: r[4] } : null; }
function slotIndexFor(off, hour) { const k = Math.round((Date.parse(today() + 'T00:00:00+08:00') + off * 864e5 + hour * 36e5 - D.base * 1000) / 108e5); return k >= 0 && k < 16 ? k : -1; }
const currentSlot = () => Math.max(0, Math.floor((Date.now() - D.base * 1000) / 108e5));
const tier = (v) => Math.max(0, Math.min(4, Math.round(v) - 1));
function hotpot(off) {
  const s = slotAt(slotIndexFor(off, 18)); if (!s || s.at == null) return null;
  let v = s.at <= 12 ? 5 : s.at <= 15 ? 4.5 : s.at <= 18 ? 4 : s.at <= 21 ? 3 : s.at <= 24 ? 2 : s.at <= 27 ? 1.5 : 1;
  if ((s.pop ?? 0) >= 50 || (s.rh ?? 0) >= 88) v += .5;
  v = Math.min(5, Math.max(1, v)); return { v, at: s.at };
}
function laundry(off) {
  const ss = [slotIndexFor(off, 9), slotIndexFor(off, 12)].filter((k) => k >= 0).map(slotAt).filter(Boolean); if (!ss.length) return null;
  const pop = Math.max(...ss.map((s) => s.pop ?? 0)), avg = (f, d) => ss.reduce((a, s) => a + (s[f] ?? d), 0) / ss.length, rh = avg('rh', 80), wx = ss.map((s) => s.wx).join('');
  let v = 1;
  if (pop < 50) { v = 5; if (pop >= 30) v -= 1; if (rh > 85) v -= 2; else if (rh > 75) v -= 1; if (/陰/.test(wx) && !/晴/.test(wx)) v -= 1; if (avg('wind', 0) >= 3) v += .5; v = Math.min(5, Math.max(1, v)); }
  return { v, pop, rh: Math.round(rh), txt: LAUNDRY_TXT[tier(v)] };
}

function sun(lat, lon, ms) {
  const r = Math.PI / 180, d = ms / 864e5 - 10957.5, g = (357.529 + .98560028 * d) * r, q = 280.459 + .98564736 * d, Lm = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * r, e = (23.439 - 3.6e-7 * d) * r;
  const ra = Math.atan2(Math.cos(e) * Math.sin(Lm), Math.cos(Lm)), dec = Math.asin(Math.sin(e) * Math.sin(Lm)), gmst = ((18.697374558 + 24.06570982441908 * d) % 24) * 15, H = (gmst + lon) * r - ra, la = lat * r;
  const el = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H)), az = Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(H));
  return { el: el / r, az: (az / r + 360) % 360 };
}
// 你附近今天接下來機會最高的彩虹時段（指數 3.5 以上才算）
function rainbow() {
  const t = D.towns[TI]; let top = null;
  for (let k = currentSlot(); k < 16; k++) {
    const t0 = D.base * 1000 + k * 108e5, s = slotAt(k); if (twParts(t0).d !== today()) break; if (!s || s.pop == null) continue;
    let b = null; for (let m = 30; m < 180; m += 30) { const p = sun(t[3], t[4], t0 + m * 6e4); if (t0 + m * 6e4 > Date.now() && p.el > 0 && p.el < 42 && (!b || Math.abs(p.el - 20) < Math.abs(b.el - 20))) b = p; }
    if (!b) continue;
    const nb = [slotAt(k - 1), slotAt(k + 1)].filter(Boolean).map((x) => x.wx).join('');
    const v = Math.round(10 * (b.el >= 5 && b.el <= 35 ? 1 : .6) * (/陣雨|短暫雨|雷/.test(s.wx) ? 1 : /雨/.test(s.wx) ? .35 : 0) * Math.max(.2, 1 - Math.abs(s.pop - 50) / 50) * (/晴/.test(s.wx) ? 1 : /多雲/.test(s.wx) ? .75 : /晴|多雲/.test(nb) ? .5 : .2)) / 2;
    if (v >= 3.5 && (!top || v > top.v)) top = { v, from: Math.max(t0, Date.now()) / 1000, to: t0 / 1000 + 10800, dir: '北、東北、東、東南、南、西南、西、西北'.split('、')[Math.round(((b.az + 180) % 360) / 45) % 8] };
  }
  return top;
}

// 整理成畫面要用的一份摘要
function summary() {
  const t = D.towns[TI], h = nowH(), k0 = currentSlot(), s0 = slotAt(k0) || {};
  const ats = []; for (let k = k0; k < k0 + 8; k++) { const s = slotAt(k); if (s?.at != null) ats.push(s.at); }
  // 今天剩下的時段；晚上 9 點後只剩現在這一格
  const rest = []; for (let k = k0; k < 16 && twParts(D.base * 1000 + k * 108e5).d === today(); k++) { const s = slotAt(k); if (s) rest.push(s); }
  const warmOff = h >= 21 ? 1 : 0, dryOff = h < 11 ? 0 : 1;
  return {
    place: t[1] + t[2], town: t[2], station: t[5], now: t[6], low: t[7], h, wx: (s0.wx || '').replace(/^晴$/, '晴朗').replace(/^陰$/, '陰天'), pop: rest.length ? Math.max(...rest.map((s) => s.pop ?? 0)) : null,
    restWx: rest.map((s) => s.wx).join(''), popNow: s0.pop ?? 0, min: ats.length ? Math.min(...ats) : null, max: ats.length ? Math.max(...ats) : null,
    pot: hotpot(warmOff), potDay: ['今晚', '明晚'][warmOff], dry: laundry(dryOff), dryDay: ['今天', '明天'][dryOff],
    stale: Date.now() / 1000 - D.obs_t > 90 * 60,
  };
}

// ---- 故事畫面 ----
const ISLAND = 'M337 20Q345 25 354 31Q363 37 358 44Q353 50 352 60Q352 70 349 77Q346 84 341 99Q335 114 331 132Q327 150 323 168Q318 186 310 202Q302 218 295 228Q289 238 286 250Q283 262 281 274Q279 286 274 284Q269 282 269 274Q268 266 264 257Q259 248 251 243Q242 238 239 232Q235 226 228 211Q222 196 222 187Q222 178 225 166Q228 154 229 144Q230 134 239 123Q247 112 252 102Q257 92 264 79Q272 66 279 57Q286 48 290 41Q294 34 302 31Q311 28 316 26Q321 24 325 19Q330 14 337 20z';
const pt = (lon, lat) => [290 + (lon - 121) * 73.3, 150 - (lat - 23.6) * 80];
const text = (x, y, size, t, cls = '') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" class="${cls}">${esc(t)}</text>`;
const number = (x, y, size, t, hot) => `<g class="num">${text(x, y, size, t, 'halo')}${text(x, y, size, t, hot ? 'hot' : 'cool')}</g>`;
const sticker = (k, x, y, w, r = 0) => `<svg x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}" viewBox="-80 -80 160 160"><use href="#s-${k}" transform="rotate(${r})"/></svg>`;
const strip = (y, t) => { const w = Math.min(370, t.length * 23 + 50); return `<g transform="rotate(-2 195 ${y})"><rect x="${195 - w / 2}" y="${y - 27}" width="${w}" height="54" rx="6" class="strip"/>${text(195, y + 8, 23, t, 'on-strip')}</g>`; };
// 兩座城市放在台灣圖上比；北邊的標在上面
function mapArt(a, b) {
  const two = [a, b].sort((x, y) => CITY[y.id][2] - CITY[x.id][2]);
  return `<path d="${ISLAND}" class="isl-sh" transform="translate(4 7)"/><path d="${ISLAND}" class="isl-b"/><path d="${ISLAND}" fill="url(#g-ty)"/>` + two.map((c, i) => {
    const y = i ? 226 : 84, [px, py] = pt(CITY[c.id][1], CITY[c.id][2]);
    return `<path d="M172 ${y - 18}L${px} ${py}" class="lead"/><circle cx="${px}" cy="${py}" r="8" class="dot ${c.hot ? 'hot' : 'cool'}"/>${number(98, y, 54, deg(c.v), c.hot)}${text(98, y + 30, 20, CITY[c.id][0])}`;
  }).join('');
}
// 左右對比：早上和下午，或前一天和這一天
const splitArt = (l, r, tape) => text(98, 34, 20, l.name, 'dark') + text(292, 34, 20, r.name, 'dark') + sticker(l.k, 98, 104, 124, -8) + sticker(r.k, 292, 104, 124, 7) + number(98, 218, 54, deg(l.v), l.hot) + number(292, 218, 54, deg(r.v), r.hot) + strip(268, tape);
const bigArt = (k, n, tape, hot) => (n ? sticker(k, 195, 86, 164, -5) + number(195, 214, 58, n, hot) : sticker(k, 195, 112, 236, -5)) + (tape ? strip(264, tape) : '');

const COLD_PICKS = [['heat', '冷到發抖'], ['onion', '要穿外套'], ['tea', '還好嘛']];
const WEAR_PICKS = [['onion', '洋蔥式'], ['tee', '一件就夠'], ['heat', '包緊緊']];
const nowPicks = (s) => (s.now >= 26 ? [['ice', '好熱'], ['sun', '曬到太陽'], ['tea', '很舒服']] : [['heat', '好冷'], ['onion', '要穿外套'], ['tea', '很舒服']]);
const feel = (v) => (v >= 27 ? 'ice' : v >= 23 ? 'tee' : v >= 17 ? 'onion' : 'heat');

const VIEWS = {
  flip(p) {
    const [, al, , at] = p.a, [, bl, , bt] = p.b, early = (e) => e && twParts(e * 1000).h < 10;
    return { tone: 'cold', title: early(at) && early(bt) && p.when === '今天' ? ['今早，高雄', '比台北冷'] : [`${p.when}最低溫`, '高雄比台北低'], art: mapArt({ id: p.a[0], v: al, hot: true }, { id: p.b[0], v: bl }), text: `最低溫高雄 ${deg(bl)}，比台北低了 ${r1(al - bl)} 度。中南部晴朗的夜裡散熱快，有時反而更冷。`, ask: '你那邊早上冷嗎？', picks: COLD_PICKS };
  },
  split(p) {
    const [lo, , lv] = p.lo, [hi, , hv] = p.hi;
    return { tone: hv >= 28 ? 'sun' : 'pink', title: ['同一個台灣', `${p.when}差了 ${r1(hv - lv)} 度`], art: mapArt({ id: lo, v: lv }, { id: hi, v: hv, hot: true }), text: `最高溫${CITY[hi][0]} ${deg(hv)}，${CITY[lo][0]}只有 ${deg(lv)}。`, ask: '你在哪一邊？', picks: [['heat', '冷的那邊'], ['tea', '剛剛好'], ['ice', '熱的那邊']] };
  },
  range(p) {
    const [, cty, twn, lo, hi] = p.place, n = shortTown(twn);
    return { tone: 'sun', cut: true, title: [`${n}${p.when}`, '一天過兩季'], art: splitArt({ name: '最低', k: feel(lo), v: lo }, { name: '最高', k: feel(hi), v: hi, hot: true }, `差了 ${r1(hi - lo)} 度`), text: `${tai(cty)}${tai(twn)}，${p.when}平地測站裡早晚差最大的地方。`, ask: '你今天穿幾件？', picks: WEAR_PICKS };
  },
  cooler(p) { return change(p, p.to >= 26 ? '涼快多了' : '突然變涼', 'cold', '你今天多穿一件了嗎？', [['onion', '有加外套'], ['pot', '想吃鍋'], ['tee', '沒感覺']]); },
  warmer(p) { return change(p, p.to >= 30 ? '突然變熱' : '突然回暖', 'sun', '你今天少穿一件了嗎？', [['tee', '一件就夠'], ['onion', '外套還在'], ['sun', '去曬太陽']]); },
  surge(p) { return { tone: 'cold', title: [`${p.when}全台`, '一起變冷'], art: bigArt('heat', deg(p.v), '比前一天更冷'), text: `平地測站的最低溫，平均比前一天低了 ${Math.abs(p.v).toFixed(1)} 度。`, ask: '你打算怎麼取暖？', picks: [['heat', '暖暖包'], ['pot', '吃鍋'], ['onion', '多穿幾件']] }; },
  ice(p) { return { tone: 'cold', title: [`高山${p.when}`, '結冰了'], art: bigArt('mt', deg(p.t), `${p.n} 個測站低於 0°C`), text: `最冷的是${p.name}。`, ask: '看到這個，你想？', picks: [['mt', '想上山'], ['pot', '想吃鍋'], ['heat', '光看就冷']] }; },
  hot(p) { const [, cty, twn, v] = p.place; return { tone: 'sun', title: [`${shortTown(twn)}${p.when}`, `熱到 ${Math.floor(v)} 度`], art: bigArt('sun', deg(v), `${p.when}平地最熱`, true), text: `${tai(cty)}${tai(twn)}的最高溫。`, ask: '你怎麼消暑？', picks: [['ice', '吃剉冰'], ['tea', '喝珍奶'], ['sun', '直接曬']] }; },
  plain(p) { return { tone: 'pink', title: [`${p.when}全台都`, '普普通通'], art: bigArt('plain', '', '氣溫跟前一天差不多'), text: '各地溫差不大，冷熱也沒什麼變。' + (p.when === '今天' ? '這種日子，也有限定貼紙。' : ''), ask: '平淡的一天，貼哪張？', picks: [['plain', '普通日限定'], ['tea', '喝杯珍奶'], ['tee', '洗個衣服']] }; },
};
function change(p, line, tone, ask, picks) {
  const n = CITY[p.id][0], up = p.v > 0, prev = p.when === '今天' ? '昨天' : '前天';
  return { tone, cut: true, title: [`${n}${p.when}`, line], art: splitArt({ name: prev, k: feel(p.from), v: p.from, hot: !up }, { name: p.when, k: feel(p.to), v: p.to, hot: up }, `${up ? '高' : '低'}了 ${Math.abs(p.v)} 度`), text: `比的是${n}測站這兩天的最高溫。`, ask, picks };
}
// 決定今天第一眼講什麼：霧淞 > 節日節氣 > 你附近的彩虹機會 > 每日故事 > 你附近現在幾度
function storyView(s) {
  const d = today(), rime = !s.stale && (D.cold?.mt || []).filter((m) => m[1] != null && m[1] <= 0 && m[2] >= 95 && m[3] >= 1).sort((a, b) => a[1] - b[1])[0];
  if (rime) return { tone: 'cold', title: [`${rime[0]}現在`, '霧淞條件到齊'], art: bigArt('mt', deg(rime[1]), `濕度 ${rime[2]}%，風速 ${rime[3]} m/s`), text: '低溫、濕氣和風都有了。霧淞是霧滴碰到樹枝，瞬間結成的冰。', ask: '看到這個，你想？', picks: [['mt', '想上山'], ['pot', '想吃鍋'], ['heat', '光看就冷']] };
  const e = DAYS[d]; if (e) return { tone: e[3] === 'dawn' ? 'sun' : 'pink', title: [e[0], e[1]], art: bigArt(e[3], '', s.now != null ? `你附近現在 ${deg(s.now)}` : ''), text: e[2], ask: e[4], picks: e[5] };
  const rb = rainbow(); if (rb) return { tone: 'rain', title: [`${tai(s.place)}`, '有機會看到彩虹'], art: bigArt('bow', '', `${fmtT(rb.from)} 到 ${fmtT(rb.to)}`), text: `背對太陽，往${rb.dir}方看。依氣象署鄉鎮預報與太陽位置計算，不代表一定出現。`, ask: '你那邊的天空？', picks: [['umb', '在下雨'], ['cloud', '雲很多'], ['sun', '出太陽']] };
  const p = pickStory(ST, d, s.h);
  if (p) { const v = VIEWS[p.type](p); return p.when === '今天' ? v : { ...v, ask: '你那邊現在呢？', picks: nowPicks(s) }; }
  if (s.now != null) return { tone: /雨/.test(s.wx) ? 'rain' : 'pink', title: [tai(s.place), `現在 ${num1(s.now)} 度`], art: bigArt(feel(s.now), deg(s.now), s.wx, s.now >= 23), text: `最近的測站是${tai(stationName(s.station))}。`, ask: '你覺得呢？', picks: nowPicks(s) };
  return { tone: 'pink', title: ['今天天氣', '由你來說'], art: bigArt('cloud'), text: '附近測站暫時沒有資料。', ask: '你那邊現在呢？', picks: nowPicks(s) };
}
// 你那邊如果有特別的事，第三張換成它
function picksFor(s, v) {
  const d = today(), extra = rainbows[d] ? ['bow', '看到彩虹了'] : FEST.some(([a, b]) => d >= a && d <= b) ? ['hong', '過年限定'] : /雷/.test(s.restWx) ? ['thun', '怕打雷'] : s.pop >= 70 ? ['rain', '濕答答'] : s.h >= 21 || s.h < 5 ? ['moon', '晚安'] : null;
  return extra && !v.picks.some((x) => x[0] === extra[0]) ? [...v.picks.slice(0, 2), extra] : v.picks;
}

// ---- 色調 ----
function autoTone(s, v) {
  const d = today(); if (FEST.some(([a, b]) => d >= a && d <= b)) return 'fest';
  const h = s ? s.h : nowH(); return h >= 21 || h < 5 ? 'night' : v ? v.tone : 'pink';
}
function applyTone(s, v) {
  const auto = autoTone(s, v), k = lockTone || auto;
  TONE_VARS.forEach((x, i) => document.documentElement.style.setProperty(x, TONES[k][i + 1])); $('meta[name=theme-color]').content = TONES[k][1];
  $('#tones').innerHTML = `<button type="button" data-tone="" aria-pressed="${!lockTone}">自動（現在是${TONES[auto][0]}）</button>` + Object.entries(TONES).map(([id, t]) => `<button type="button" data-tone="${id}" aria-pressed="${lockTone === id}"><i style="background:${t[1]}"></i>${t[0]}</button>`).join('');
}

// ---- 今天 ----
function nearby(s) {
  const rows = [], gap = s.min != null ? s.max - s.min : 0;
  if (s.now != null) rows.push(['onion', `現在 ${deg(s.now)}` + (s.low != null ? `，最低 ${deg(s.low)}` : ''), s.min != null ? `接下來 24 小時體感 ${Math.round(s.min)} 到 ${Math.round(s.max)}°，${gap >= 8 ? '穿方便脫的' : '變化不大'}` : `最近的測站是${tai(stationName(s.station))}`]);
  if (s.pop >= 40) rows.push(['umb', '今天可能下雨', `降雨機率最高 ${s.pop}%，記得帶傘`]);
  if (s.dry) { const [a, b] = LAUNDRY_TXT[tier(s.dry.v)]; rows.push(['tee', `${s.dryDay}衣服${a}`, b]); }
  if (s.pot && s.pot.v >= 4) rows.push(['pot', `${s.potDay}很適合吃鍋`, `體感約 ${Math.round(s.pot.at)}°`]);
  return rows;
}
const listHtml = (rows) => `<ul class="rows">${rows.map(([k, h, p]) => `<li>${art(k)}<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></li>`).join('')}</ul>`;
function coming() {
  const d = today(); return Object.entries(DAYS).filter(([k, e]) => k > d && e[6]).slice(0, 2).map(([k, e]) => { const n = Math.round((Date.parse(k) - Date.parse(d)) / 864e5); return [e[3], e[6], `${+k.slice(5, 7)}/${+k.slice(8)}，${n === 1 ? '就是明天' : `還有 ${n} 天`}`]; });
}
function renderToday(pop) {
  const s = summary(), v = storyView(s), mine = !editing && album[today()], near = nearby(s), next = coming();
  const burst = pop ? Array.from({ length: 12 }, (_, i) => `<b style="--a:${i * 30}deg;background:${['#ffd21f', '#4cb8ff', '#7bd957', '#ff5a6e'][i % 4]}"></b>`).join('') : '';
  const seen = !!rainbows[today()];
  $('#view-today').innerHTML = `<div class="hero"><h2 class="title">${esc(v.title[0])}<br>${esc(v.title[1])}</h2>${s.stale ? `<p class="warn">觀測資料停在 ${fmtT(D.obs_t)}，可能不是最新。</p>` : ''}
    <div class="art${v.cut ? ' cut' : ''}" id="drop"><svg viewBox="0 0 390 300" aria-hidden="true">${v.art}</svg></div>
    <p class="why">${esc(v.text)}</p>
    <div class="ask">${mine ? `<div class="slot${pop ? ' pop' : ''}" id="slot">${art(mine.s, STICKERS[mine.s]?.[0])}${burst}</div><h2>今天貼好了</h2><div class="done"><button class="primary" id="toAlbum" type="button">看收集冊</button><button id="again" type="button">換一張</button></div>`
    : `<h2>${esc(v.ask)}</h2><div id="choices">${picksFor(s, v).map(([k, t]) => `<button type="button" data-k="${k}">${art(k)}${esc(t)}</button>`).join('')}</div><p>選一張，貼進今天</p>`}</div></div>
    ${near.length ? `<div class="card"><div class="card-head"><h2>你家附近</h2><button type="button" id="where">${esc(tai(s.place))}</button></div>${listHtml(near)}</div>` : ''}
    ${next.length ? `<div class="card"><h2>接下來有什麼貼紙</h2>${listHtml(next)}</div>` : ''}
    <div class="card rain-ask">${art('bow')}<div><h3>看到彩虹了嗎？</h3><p>回報就能貼彩虹貼紙。需要定位，只會記到鄉鎮。</p></div><button id="bowBtn" type="button" ${seen ? 'disabled' : ''}>${seen ? '已回報' : '我看到了'}</button></div>
    <p class="note">觀測時間 ${fmtT(D.obs_t)}，資料來源：中央氣象署。體感、降雨、曬衣、火鍋與彩虹依氣象署鄉鎮預報整理或計算，僅供生活參考；特報與災害資訊請以<a href="https://www.cwa.gov.tw/">中央氣象署</a>為準。貼紙只存在這個瀏覽器，換手機或清除資料就會不見。<a href="../">看原來的版本</a></p>`;
  $('#setBtn').textContent = tai(s.town) + '・設定'; applyTone(s, v);
  $('#bowBtn').onclick = reportRainbow; if ($('#where')) $('#where').onclick = () => { setPanel(true); scrollTo(0, 0); $('#cty').focus(); };
  if (mine) { $('#toAlbum').onclick = () => show('album'); $('#again').onclick = () => { editing = true; renderToday(); $('#choices button').focus({ preventScroll: true }); }; }
  document.querySelectorAll('#choices button').forEach((b) => bindChoice(b, s.place));
}

// ---- 貼貼紙：點一下，或拖到上面的圖。手機要按住 0.2 秒才會拿起來，直接滑還是捲動頁面 ----
function place(k, p) {
  const next = { ...album, [today()]: { s: k, p } }; album = next; editing = false; renderToday(true);
  if (!store.set('sticker_album_v1', next)) toast('這個瀏覽器不能儲存（可能是無痕模式），關掉後貼紙會不見');
  $('#toAlbum').focus({ preventScroll: true });
}
function bindChoice(btn, p) {
  const k = btn.dataset.k; let ghost = null, start = null, timer = 0, moved = false;
  const over = (x, y) => { const r = $('#drop').getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; };
  const move = (x, y) => { ghost.style.transform = `translate(${x}px,${y}px) rotate(-8deg)`; $('#drop').classList.toggle('over', over(x, y)); };
  const lift = (x, y) => { moved = dragging = true; ghost = document.createElement('div'); ghost.className = 'ghost'; ghost.innerHTML = art(k); document.body.append(ghost); btn.classList.add('held'); move(x, y); };
  const end = () => { clearTimeout(timer); ghost?.remove(); ghost = null; start = null; dragging = false; btn.classList.remove('held'); $('#drop')?.classList.remove('over'); };
  btn.onpointerdown = (e) => { if (e.button) return; start = [e.clientX, e.clientY]; moved = false; if (e.pointerType === 'mouse') btn.setPointerCapture(e.pointerId); else timer = setTimeout(() => lift(...start), 200); };
  btn.onpointermove = (e) => {
    if (!start) return; const x = e.clientX, y = e.clientY;
    if (!ghost) { if (Math.hypot(x - start[0], y - start[1]) < 8) return; if (e.pointerType !== 'mouse') { clearTimeout(timer); return; } lift(x, y); }
    move(x, y);
  };
  btn.onpointerup = (e) => { const hit = ghost && over(e.clientX, e.clientY); end(); if (hit) place(k, p); };
  btn.onpointercancel = end; btn.oncontextmenu = (e) => e.preventDefault();
  btn.addEventListener('touchmove', (e) => { if (ghost) e.preventDefault(); }, { passive: false });
  btn.onclick = (e) => { if (moved && e.detail) { moved = false; return; } place(k, p); };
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
function setPanel(open) { $('#setPanel').hidden = !open; $('#setBtn').setAttribute('aria-expanded', open); }
function show(v) {
  setPanel(false); ['today', 'album', 'book'].forEach((x) => { $('#view-' + x).hidden = x !== v; });
  document.querySelectorAll('nav button').forEach((b) => (b.dataset.view === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  if (v === 'album') { albumMonth = null; renderAlbum(); } if (v === 'book') renderBook(); scrollTo(0, 0);
}
function fillTowns(cty) { $('#twn').innerHTML = D.towns.map((t, i) => (t[1] === cty ? `<option value="${i}">${esc(t[2])}</option>` : '')).join(''); }
function setTown(i, keep) { TI = i; const t = D.towns[i]; if (!keep) saveTown(t[0]); $('#cty').value = t[1]; fillTowns(t[1]); $('#twn').value = i; renderToday(); }
async function load() {
  // 故事資料讀不到時，改講你附近現在幾度，不擋整頁
  let d, st; try { [d, st] = await Promise.all([rpc('public_fun', {}), rpc('public_fun_story', {}).catch(() => null)]); if (!d?.towns?.length) throw new Error('沒有資料'); } catch (e) { if (!D) { $('#view-today').innerHTML = '<p class="state">暫時讀不到天氣資料。<br><button id="retry" type="button">再試一次</button></p>'; $('#retry').onclick = load; } return; }
  if (dragging) return; // 正在拖貼紙時不重畫
  D = d; ST = st || ST; $('#cty').innerHTML = [...new Set(D.towns.map((t) => t[1]))].map((c) => `<option>${esc(c)}</option>`).join('');
  let i = D.towns.findIndex((t) => t[0] === savedTown()); if (i < 0) i = D.towns.findIndex((t) => t[1] === '臺北市' && t[2] === '中正區'); setTown(Math.max(0, i), true);
}
$('#defs').innerHTML = `<defs>${STICKER_DEFS}${Object.entries(STICKER_ART).map(([k, v]) => `<g id="s-${k}">${v}</g>`).join('')}</defs>`;
$('#cty').onchange = (e) => setTown(D.towns.findIndex((t) => t[1] === e.target.value));
$('#twn').onchange = (e) => setTown(+e.target.value);
$('#geo').onclick = async (e) => { if (!D) return; const b = e.currentTarget; b.disabled = true; b.textContent = '定位中…'; try { setTown(nearestTown(await locate())); toast(`已定位到${D.towns[TI][1]}${D.towns[TI][2]}`); } catch (err) { toast(err.message); } finally { b.disabled = false; b.textContent = '定位'; } };
$('#setBtn').onclick = () => setPanel($('#setPanel').hidden);
$('#tones').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; lockTone = b.dataset.tone || null; store.set('sticker_tone_v1', lockTone); if (D) { const s = summary(); applyTone(s, storyView(s)); } else applyTone(); };
document.querySelectorAll('nav button').forEach((b) => { b.onclick = () => show(b.dataset.view); });
applyTone(); load(); setInterval(load, 10 * 60 * 1000);
