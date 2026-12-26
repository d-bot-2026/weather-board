// 畫面共用的小工具與故事插圖，app.js（正式畫面）和 preview.js（規劃預覽）都用這份。
'use strict';
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num1 = (v) => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}`;
const deg = (v) => num1(v) + '°';
const art = (k, label) => `<svg viewBox="-80 -80 160 160" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><use href="#s-${k}"/></svg>`;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), Math.max(2600, m.length * 110)); }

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

// 故事插圖，畫在 390×300 的 SVG 裡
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
