// 語言：瀏覽器不是中文時自動使用英文；設定裡可以手動切換。遊戲邏輯都用中文字串，這裡只在顯示前翻譯。
const KEY = 'little-supermarket-lang', q = new URLSearchParams(location.search).get('lang');
let saved = null; try { saved = localStorage.getItem(KEY); } catch { }
export const EN = (q || saved || ((navigator.language || 'zh').toLowerCase().startsWith('zh') ? 'zh' : 'en')) === 'en';
export function setLang(l) { try { localStorage.setItem(KEY, l); } catch { } const u = new URL(location.href); u.searchParams.delete('lang'); location.href = u.href; if (u.href === location.href) location.reload(); }
const CJ = /[\u3400-\u9fff]/, UNITS = { 顆: 0, 根: 0, 個: 0, 枝: 0, 張: 0, 本: 0, 隻: 0, 樣: 0, 件: 0, 包: 'pack', 盒: 'box', 瓶: 'bottle', 罐: 'can', 杯: 'cup', 條: 'piece', 片: 'slice', 匙: 'spoon', 把: 'bunch', 塊: 'block', 份: 'portion', 盤: 'plate', 袋: 'bag', 週: 'week', 人: 'child', 筆: 'payment' };
const plural = w => /^(cookies|chips|eggs|dumplings|noodles|children|weeks|building blocks|sneakers)$|s$/.test(w) && !/(ss)$/.test(w) ? w : w === 'child' ? 'children' : /(x|ch|sh|ss)$/.test(w) ? w + 'es' : /(tomato|potato)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's';
let T = {}, pats = [], miss = new Set(), cache = new Map();
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), UN = '(' + Object.keys(UNITS).join('|') + ')';
/** 「3 盒餅乾」→ 3 boxes of cookies；「2 顆蘋果」→ 2 apples */
function qty(n, u, name) { const w = tr(name || '').trim(), U = UNITS[u], one = +n === 1; if (!U) return w ? `${n} ${one ? w.replace(/ies$/, 'y').replace(/([^s])s$/, '$1') : plural(w)}` : `${n}`; const c = `${n} ${one ? U : plural(U)}`; return w ? `${c} of ${/^(toast|butter)$/.test(w) ? w : w}` : c; }
function fill(en, m) {
  let i = 0; const g = k => m[k] ?? '', v = k => { const s = g(k); return s.trim() in UNITS ? UNITS[s.trim()] || 'one' : CJ.test(s) ? tr(s) : s; };
  return en.replace(/\{([a-z]?)([\d,]*)\}/g, (_, f, a) => {
    if (!a) return v(++i); const k = a.split(',').map(Number);
    if (f === 'q') return qty(g(k[0]), g(k[1]), g(k[2])); if (f === 'd') { const n = +g(k[0]); return String(n >= 10 ? 100 - n : 100 - 10 * n); } if (f === 'u') return ''; if (f === 'p') return plural(v(k[0]).replace(/^one$/, '')); if (f === 'w') return g(k[0]) ? `${v(k[0])} buys` : 'You buy'; return v(k[0]);
  }).replace(/(\d+)([^.\d]*?)\((e?s)\)/g, (_, n, t, s) => n + t + (+n === 1 ? '' : s)).replace(/\((e?s)\)/g, '$1').replace(/^: ?/, '');
}
/** 把一段中文換成英文；找不到對照時記到 window.__miss，方便檢查漏翻 */
export function tr(src) {
  if (!EN || typeof src !== 'string' || !CJ.test(src)) return src; const s = src.replace(/\s+/g, ' ').trim(); if (cache.has(s)) return src.match(/^\s*/)[0] + cache.get(s) + src.match(/\s*$/)[0];
  let r = T[s], m; if (r !== undefined && r.includes('{')) r = undefined; if (s in UNITS) r = UNITS[s] ? plural(UNITS[s]) : '';
  if (r === undefined && (m = s.match(new RegExp(`^(\\d+) ?${UN}(.*)$`))) && (!m[3] || T[m[3]])) r = qty(m[1], m[2], m[3]);
  if (r === undefined && (m = s.match(/^(\d+\. )(.*)$/)) && T[m[2]]) r = m[1] + T[m[2]];
  if (r === undefined && (m = s.match(/^（(.*)）$/))) r = `(${tr(m[1])})`;
  if (r === undefined && (m = s.match(/^([^\d ]+) (\d+(?:\/\d+)?)$/)) && T[m[1]]) r = `${T[m[1]]} ${m[2]}`;
  if (r === undefined && (m = s.match(/^([^（]+)（([^（）]*)）$/)) && !/。/.test(m[1])) { const a = tr(m[1]), b = tr(m[2]); if (!CJ.test(a + b)) r = `${a} (${b})`; }
  if (r === undefined) for (const p of pats) if (p.need.every(x => s.includes(x)) && (m = s.match(p.re))) { r = fill(p.en, m); break; }
  if (r === undefined || CJ.test(r)) { const b = s.split(/(?<=[。！？])\s*|(、|　|，|：| \+ | · )/).filter(Boolean); if (b.length > 1) { const t = b.map(x => /^[、，]$/.test(x) ? ', ' : x === '：' ? ': ' : x === '　' ? '  ' : tr(x) + (/[。！？]$/.test(x) ? ' ' : '')).join('').trim(); if (!CJ.test(t)) r = t; } }
  if (r === undefined || CJ.test(r)) { miss.add(s); r = (r ?? s).replace(/[\u3400-\u9fff]+/g, w => T[w] && !T[w].includes('{') ? ' ' + T[w] + ' ' : w); }
  r = r.replace(/（/g, ' (').replace(/）/g, ')').replace(/。/g, '. ').replace(/，/g, ', '); cache.set(s, r); return src.match(/^\s*/)[0] + r + src.match(/\s*$/)[0];
}
const cap = s => s.replace(/^(\s*)([a-z])/, (_, a, b) => a + b.toUpperCase()), ATT = ['aria-label', 'alt', 'placeholder', 'title'];
function node(n) {
  if (n.nodeType === 3) { if (CJ.test(n.data)) { const p = n.parentElement; if (p?.closest('script,style')) return; const a = n.previousSibling; let t = cap(tr(n.data)); if (a?.nodeType === 1 && /^(B|SPAN)$/.test(a.nodeName) && /^[A-Za-z]/.test(t)) t = ' ' + t; if (t !== n.data) n.data = t; } return; }
  if (n.nodeType !== 1) return; for (const k of ATT) { const v = n.getAttribute(k); if (v && CJ.test(v)) { const t = tr(v); if (t !== v) n.setAttribute(k, t); } } n.childNodes.forEach(node);
}
if (EN) {
  T = (await import('./en.js')).default;
  // 有空格的句型：文字越多越優先比對；數量單位的位置只接受單位字
  pats = Object.entries(T).filter(([k]) => k.includes('{}')).map(([k, en]) => { const us = new Set([...en.matchAll(/\{q\d+,(\d+)/g), ...en.matchAll(/\{u(\d+)\}/g)].map(m => +m[1])), parts = k.split('{}'); let re = '^', i = 0; parts.forEach((p, j) => { re += esc(p.replace(/^ /, j ? ' ' : '')).replace(/，/g, '， ?'); if (j < parts.length - 1) re += us.has(++i) ? UN : '(.*?)'; }); return { re: new RegExp(re + '$'), en, need: parts.map(p => p.trim()).filter(p => CJ.test(p)).sort((a, b) => b.length - a.length).slice(0, 2), n: parts.join('').replace(/\s/g, '').length }; }).sort((a, b) => b.n - a.n);
  document.documentElement.lang = 'en'; document.documentElement.classList.add('en'); document.title = 'Little Supermarket';
  node(document.body); new MutationObserver(ms => { for (const m of ms) if (m.type === 'childList') m.addedNodes.forEach(node); else if (m.type === 'characterData') node(m.target); else { const v = m.target.getAttribute(m.attributeName); if (v && CJ.test(v)) { const t = tr(v); if (t !== v) m.target.setAttribute(m.attributeName, t); } } }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATT });
  // 3D 場景的招牌、標價和包裝：畫字之前先翻譯，太長就縮小字級
  const C = CanvasRenderingContext2D.prototype, ft = C.fillText; C.fillText = function (t, x, y, w) {
    if (!CJ.test(String(t))) return ft.apply(this, arguments); const e = cap(tr(String(t))), f = this.font, max = w || this.measureText(t).width * (this.textAlign === 'center' ? 1.3 : 1.12); let k = Math.min(1, max / this.measureText(e).width); if (k < 1) { k = Math.max(.5, k); this.font = f.replace(/([\d.]+)px/, (_, n) => n * k + 'px'); } ft.call(this, e, x, y, max); this.font = f;
  };
  window.__miss = miss;
}
/** 英文介面下，把學生輸入的英文關鍵字換成教材用的中文關鍵字 */
const IN = [[/(want to die|kill my|hurt my|suicid|sad|lonely|bull(y|ied)|scared|afraid|tired of|hate my|yelled)/i, '難過'], [/(the answer|tell me the|just tell|do it for me)/i, '答案'], [/(credit card)/i, '信用卡'], [/(mobile pay|phone pay|apple pay|line pay)/i, '行動支付'], [/(discount|% ?off|sale|coupon)/i, '打折'], [/(budget|sav(e|ing)|pocket money)/i, '預算'], [/(profit|cost|income|loss)/i, '利潤'], [/(change|pay)/i, '找零'], [/(stock|inventory)/i, '庫存'], [/(unit price|cheap|compare)/i, '單價'], [/(multipl|times)/i, '乘'], [/(divi|share)/i, '除'], [/(subtract|minus|borrow|left)/i, '減'], [/(add|plus|carry|total)/i, '加'], [/(how do i (play|move|walk)|control)/i, '怎麼玩'], [/(who are you|hello|\bhi\b)/i, '你好'], [/(hard|don'?t know|do not know|confus|stuck|give up|stupid|dumb)/i, '好難']];
export const trIn = t => { if (!EN || CJ.test(t)) return t; const m = IN.find(([re]) => re.test(t)); return m ? m[1] : t; };
