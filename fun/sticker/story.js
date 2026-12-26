// 每天挑一則天氣故事。這裡只有純計算，不碰畫面，方便用過去的資料重跑檢查。
// 輸入 public_fun_story() 的近 9 天摘要；全部是中央氣象署觀測值，不做預報。
'use strict';
const CITY = { 466920: ['台北', 121.51, 25.04], 467571: ['新竹', 121.01, 24.83], 467490: ['台中', 120.68, 24.15], 467410: ['台南', 120.2, 22.99], 467441: ['高雄', 120.31, 22.73] };
const STORY = {
  HIGH_FROM: 16, // 這個時間以後，今天的最高溫才算數
  LOW_FROM: 7,   // 這個時間以後，今天的最低溫才算數
};
const r1 = (v) => Math.round(v * 10) / 10;

// 某一天有哪些故事可講。score 1 以上才夠資格；highs=false 時只用最低溫
function candidates(day, prev, highs) {
  const out = [], c = day.city || {}, ids = Object.keys(CITY).filter((k) => c[k]);
  const add = (type, score, data) => { if (Number.isFinite(score) && score >= 1) out.push({ type, score, ...data }); };
  if (day.dlt != null) add('surge', -day.dlt / 2, { v: day.dlt, city: c });
  add('ice', day.ice / 9, { n: day.ice, t: day.ice_t, name: day.ice_n });
  if (c['466920'] && c['467441']) add('flip', r1(c['466920'][0] - c['467441'][0]) / 1.5, { a: ['466920', ...c['466920']], b: ['467441', ...c['467441']] });
  if (!highs) return out;
  if (day.rng) add('range', r1(day.rng[4] - day.rng[3]) / 12, { place: day.rng });
  if (day.hot) add('hot', (day.hot[3] - 34) / 2, { place: day.hot });
  if (ids.length > 1) {
    const s = [...ids].sort((x, y) => c[x][1] - c[y][1]), lo = s[0], hi = s[s.length - 1];
    add('split', r1(c[hi][1] - c[lo][1]) / 6, { lo: [lo, ...c[lo]], hi: [hi, ...c[hi]] });
  }
  const pc = prev && Date.parse(day.d) - Date.parse(prev.d) === 864e5 ? prev.city || {} : {};
  const ch = ids.filter((k) => pc[k]).map((k) => ({ id: k, v: r1(c[k][1] - pc[k][1]), from: pc[k][1], to: c[k][1] })).sort((x, y) => x.v - y.v);
  if (ch.length) { add('cooler', -ch[0].v / 4, ch[0]); const w = ch[ch.length - 1]; add('warmer', w.v / 4, w); }
  return out;
}
// 昨天講過的類型打 45 折、前兩三天講過的打 7 折，免得天天講同一種
function best(list, history) {
  const w = (s) => s.score * (history.at(-1) === s.type ? .45 : history.slice(-3).includes(s.type) ? .7 : 1);
  return [...list].sort((x, y) => w(y) - w(x))[0] || null;
}
// 回傳 { type, when:'今天'|'昨天', d, ... }；平淡日 type 為 'plain'；沒有可用資料回傳 null
function pickStory(data, today, hour) {
  const days = data?.days || [], history = []; let yesterday = null;
  const yd = new Date(Date.parse(today) - 864e5).toISOString().slice(0, 10);
  for (let i = 0; i < days.length; i++) {
    const day = days[i]; if (day.d >= today) break;
    const s = best(candidates(day, days[i - 1], true), history) || { type: 'plain' };
    history.push(s.type); if (day.d === yd) yesterday = { ...s, when: '昨天', d: day.d };
  }
  const i = days.findIndex((x) => x.d === today);
  if (i >= 0 && hour >= STORY.LOW_FROM) {
    const highs = hour >= STORY.HIGH_FROM, s = best(candidates(days[i], days[i - 1], highs), history);
    if (s) return { ...s, when: '今天', d: today };
    if (highs && Object.keys(days[i].city || {}).length) return { type: 'plain', when: '今天', d: today };
  }
  return yesterday;
}
if (typeof module !== 'undefined') module.exports = { pickStory, candidates };
