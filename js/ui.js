// 介面與遊戲流程：角色任務、結帳、收銀、經營、廚房、學習助理、學習成效。
import { PRODUCTS, P, ZONES, byZone, LEVELS, ROLES, RECIPES, REWARDS, DOLLS, DISHES, PETS, GOALS, TASKS, HAIR, HATS, OUTFITS, HAIRC, CLOTHC, SKIN, STAFF, PERIODS } from './data.js';
import * as st from './state.js';
import { EN, setLang, tr, trIn } from './i18n.js';
import { S, save, pick, int, salePrice, saleText, lines, total, cartCount, couponText, couponPay } from './state.js';
import * as L from './learn.js';
const $ = id => document.getElementById(id), nt = L.money;
let W, sheet = null;
const ICON = {
  bag: '<path d="M6 9.500a6 6 0 0112 0V19a2 2 0 01-2 2H8a2 2 0 01-2-2zM9.500 4.500V3.500h5v1M9 14h6v7H9zM11 14v2.500"/>', broom: '<path d="M15 3l-4.500 9M7 11.500l7 3.500-2 6H4.500z M7.500 21l1.500-4M10.500 21l1-3"/>',
  cart: '<path d="M3 4h2.5l2.2 11h10l2-8H6.5"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="16.5" cy="19.5" r="1.4"/>', gear: '<path d="M4 7h9m5 0h2M4 17h2m5 0h9"/><circle cx="15.500" cy="7" r="2.400"/><circle cx="8.500" cy="17" r="2.400"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  scan: '<path d="M4 8V5h4M20 8V5h-4M4 16v3h4M20 16v3h-4M8 9v6M12 9v6M16 9v6"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0013 0M12 18v3M8.500 21h7"/>', ball: '<circle cx="12" cy="12" r="9"/><path d="M12 8l3.800 2.800-1.400 4.400H9.600l-1.400-4.400zM12 8V3.200M15.800 10.800l4.600-1.500M14.400 15.200l2.800 3.900M9.600 15.200l-2.800 3.900M8.200 10.800L3.600 9.300"/>', drop: '<path d="M12 3s6.500 7 6.500 11.500a6.500 6.500 0 01-13 0C5.500 10 12 3 12 3z"/><path d="M9 15a3 3 0 003 3"/>', heart: '<path d="M12 20S4 15 4 9.300A4.300 4.300 0 0112 7a4.300 4.300 0 018 2.300C20 15 12 20 12 20z"/>', shirt: '<path d="M8.500 4L3 7l2 4.500 2.500-1V20h9v-9.500l2.500 1L21 7l-5.500-3a3.500 3.500 0 01-7 0z"/>', calc: '<rect x="5" y="3" width="14" height="18" rx="2.500"/><path d="M8.500 7h7v2.500h-7zM8.700 13.500v.01M12 13.500v.01M15.300 13.500v.01M8.700 17v.01M12 17v.01M15.300 17v.01"/>', store: '<path d="M4 10v9h16v-9M3 9l2-4h14l2 4a3 3 0 01-6 0 3 3 0 01-6 0 3 3 0 01-6 0zM10 19v-5h4v5"/>', list: '<rect x="5" y="4" width="14" height="17" rx="2.500"/><path d="M9 3h6v3H9zM8.500 11l1.500 1.500 2.500-3M8.500 16.500h7"/>',
  swap: '<path d="M4 8h15l-3.500-3.500M20 16H5l3.500 3.500"/>', pot: '<path d="M5 10h14v7a3 3 0 01-3 3H8a3 3 0 01-3-3zM3 13h2M19 13h2M9 6.500c0-1.500 1.500-1.500 1.500-3M14 6.500c0-1.500 1.500-1.500 1.500-3"/>', talk: '<path d="M4 5h16v11h-9l-4 4v-4H4z"/><path d="M9 10v1M15 10v1"/>', chart: '<path d="M4 20h16M7 16v-4M12 16V6M17 16v-7"/>',
  star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>', vol: '<path d="M4 10v4h3l5 4V6l-5 4zM15.500 9.500a4 4 0 010 5M18 7a8 8 0 010 10"/>', check: '<path d="M5 13l4.500 4.500L19 7"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>', cloud: '<path d="M7 18a4 4 0 010-8 5.500 5.500 0 0110.500 1.500A3.300 3.300 0 0117 18z"/>', rain: '<path d="M7 14a4 4 0 010-8 5.500 5.500 0 0110.500 1.500A3.300 3.300 0 0117 14zM8 17l-1 3M12 17l-1 3M16 17l-1 3"/>', box: '<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>', walk: '<path d="M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.500"/>', back: '<path d="M20 6H9l-6 6 6 6h11zM12 9.500l5 5M17 9.500l-5 5"/>', down: '<path d="M6 9l6 6 6-6"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', eye: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><circle cx="12" cy="12" r="3"/>',
};
const I = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
const FACE = '<svg class="face" viewBox="0 0 60 60" aria-hidden="true"><path d="M15 24C15 8 45 8 45 24" fill="none" stroke="#0d6b5c" stroke-width="5"/><rect x="5" y="22" width="50" height="33" rx="13" fill="#ffc93c"/><rect x="5" y="22" width="50" height="9" rx="4.500" fill="#e2442f"/><circle cx="21" cy="40" r="3.200" fill="#23423a"/><circle cx="39" cy="40" r="3.200" fill="#23423a"/><path d="M25 45q5 5 10 0" fill="none" stroke="#23423a" stroke-width="2.600" stroke-linecap="round"/><circle cx="14.500" cy="45" r="3" fill="#f58f5e"/><circle cx="45.500" cy="45" r="3" fill="#f58f5e"/></svg>';
const talk = (t, c = '') => `<div class="talk ${c}">${c === 'me' ? '' : FACE}<div>${[].concat(t).map(x => `<p>${x}</p>`).join('')}</div></div>`;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const img = id => `<img src="${W.thumbs[id]}" alt="">`;
const qty = (id, n) => `${n} ${P[id].unit}`;

// ---------- 聲音 ----------
let ac; const tone = (f, t = 0, d = .12, v = .07, type = 'sine') => { if (!S.set.sound) return; try { ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d); } catch { } };
const slide = (a, b, d, v, type = 'sine', t = 0) => { if (!S.set.sound) return; tone(1, 0, .001, .0001); if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(a, n); o.frequency.exponentialRampToValueAtTime(b, n + d); g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(v, n + .02); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d); };
const shake = (t, d, v = .05) => { if (!S.set.sound || !ac) return; const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'highpass'; f.frequency.value = 4500; g.gain.value = v; s.buffer = b; s.connect(f).connect(g).connect(ac.destination); s.start(ac.currentTime + t); };
/** 模擬動物嗓音：f 是音高、m 是嘴型（共鳴頻率）的變化 */
const voice = (f, m, d, v = .2, { type = 'sawtooth', t = 0, vib = 0, rate = 7, q = 4 } = {}) => {
  if (!S.set.sound) return; tone(1, 0, .001, .0001); if (!ac) return; const n = ac.currentTime + t, o = ac.createOscillator(), b = ac.createBiquadFilter(), b2 = ac.createBiquadFilter(), g = ac.createGain(), at = i => n + d * i;
  o.type = type; b.type = 'bandpass'; b.Q.value = q; b2.type = 'lowpass'; b2.frequency.value = 3800; f.forEach((x, i) => i ? o.frequency.linearRampToValueAtTime(x, at(i / (f.length - 1))) : o.frequency.setValueAtTime(x, n)); m.forEach((x, i) => i ? b.frequency.linearRampToValueAtTime(x, at(i / (m.length - 1))) : b.frequency.setValueAtTime(x, n));
  if (vib) { const l = ac.createOscillator(), k = ac.createGain(); l.frequency.value = rate; k.gain.value = vib; l.connect(k).connect(o.frequency); l.start(n); l.stop(n + d); } g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(v, n + Math.min(.05, d * .25)); g.gain.setValueAtTime(v, at(.6)); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(b).connect(b2).connect(g).connect(ac.destination); o.start(n); o.stop(n + d + .02);
};
const CRY = {
  cat: () => { voice([430, 690, 720, 470], [700, 1500, 1700, 800], .62, .34, { vib: 9 }); for (let i = 0; i < 26; i++) voice([52, 48], [180, 160], .045, .3, { t: .8 + i * .062, q: 1 }); },
  dog: () => { for (const t of [0, .27]) { voice([310, 420, 170], [600, 1100, 450], .15, .5, { t, q: 1.6 }); shake(t, .07, .035); } },
  lizard: () => { for (let i = 0; i < 6; i++) voice([1500 - i * 40, 1150], [2100, 1500], .07, .32, { type: 'square', t: i * .13, q: 3 }); },
  hedgehog: () => { for (let i = 0; i < 5; i++) { voice([620 + i * 30, 880, 640], [1300, 1900, 1400], .07, .22, { t: i * .12, vib: 30, rate: 40, q: 2 }); shake(i * .12, .05, .018); } },
  squirrel: () => { for (let i = 0; i < 7; i++) voice([1900, 2600, 1700], [2400, 3200, 2300], .045, .3, { type: 'square', t: i * .085 + (i > 3 ? .14 : 0), q: 2.4 }); },
  turtle: () => { voice([210, 260, 190], [500, 760, 460], .42, .36, { q: 1.6 }); voice([230, 300, 200], [560, 820, 480], .5, .34, { t: .55, q: 1.6 }); },
  frog: () => { for (const t of [0, .42]) { voice([165, 205], [520, 640], .13, .5, { t, vib: 40, rate: 46, q: 1.8 }); voice([250, 330], [760, 1000], .17, .5, { t: t + .15, vib: 40, rate: 46, q: 1.8 }); } },
  hamster: () => { for (const t of [0, .12, .24, .42]) voice([2100, 2700, 2300], [2300, 2900, 2500], .07, .24, { type: 'triangle', t, q: 1.4 }); },
  pig: () => { for (const t of [0, .2, .36]) { voice([150, 210, 120], [520, 900, 480], .15, .42, { t, vib: 34, rate: 42, q: 1.6 }); shake(t, .09, .02); } },
  cow: () => voice([118, 158, 150, 104], [280, 560, 620, 300], 1.15, .5, { vib: 3, rate: 5, q: 1.7 }),
  sheep: () => voice([380, 430, 410, 350], [900, 1300, 1200, 800], .8, .34, { vib: 32, rate: 9, q: 2.2 }),
  chick: () => { for (const t of [0, .16, .32]) voice([2500, 3300, 2700], [2600, 3400, 2800], .1, .3, { type: 'sine', t, q: 1 }); },
  penguin: () => { for (const t of [0, .26]) voice([330, 520, 380], [900, 1400, 900], .22, .36, { t, vib: 26, rate: 28, q: 2 }); },
  rabbit: () => { for (const t of [0, .13]) voice([1250, 1750, 1350], [1500, 2000, 1500], .09, .24, { type: 'triangle', t, q: 1.4 }); },
};
const sfx = {
  right: () => { [523, 659, 784, 1047].forEach((f, i) => { tone(f, i * .085, .34, .12, 'triangle'); tone(f * 2, i * .085, .2, .04); }); [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, .4 + i * .06, .22, .035)); shake(.34, .4, .06); },
  oops: () => { slide(420, 210, .24, .13, 'triangle'); slide(330, 165, .34, .12, 'triangle', .2); },
  kick: () => { slide(190, 60, .16, .2, 'triangle', .12); shake(.12, .08, .05); }, slip: () => { slide(500, 1500, .22, .1); slide(1500, 180, .42, .12, 'triangle', .2); slide(150, 55, .2, .2, 'triangle', .6); shake(.6, .12, .08); }, sweep: () => { for (let i = 0; i < 5; i++) shake(i * .33, .24, .05); }, goal: () => { [659, 784, 988, 1319].forEach((f, i) => tone(f, i * .09, .3, .1, 'triangle')); shake(0, 1.1, .09); }, water: () => { for (let i = 0; i < 14; i++) slide(900 + Math.random() * 700, 500 + Math.random() * 300, .08, .03, 'sine', .3 + i * .1); },
  pet: id => CRY[id]?.(),
  star: () => { slide(700, 1800, .3, .07); tone(2093, .32, .22, .06); },
  chest: () => { for (let i = 0; i < 6; i++) tone(180 + i * 12, i * .11, .09, .08, 'triangle'); [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { tone(f, .8 + i * .11, .42, .11, 'triangle'); tone(f / 2, .8 + i * .11, .3, .05); }); shake(.8, .9, .08); [2093, 2637, 3136, 4186].forEach((f, i) => tone(f, 1.6 + i * .07, .3, .03)); },
  pop: () => tone(620), scan: () => tone(1250, 0, .09, .05, 'square'), ok: () => [523, 659, 784].forEach((f, i) => tone(f, i * .09, .22)), try: () => { tone(392, 0, .16); tone(349, .12, .2); }, stamp: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .1, .3)), coin: () => { tone(1568, 0, .08, .05); tone(2093, .06, .16, .05); } };
const canSpeak = 'speechSynthesis' in window;
function speak(t) { if (!canSpeak) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(tr(t)); u.lang = EN ? 'en-US' : 'zh-TW'; u.rate = .9; const v = speechSynthesis.getVoices().find(v => (EN ? /^en[-_]US/i : /zh[-_]TW/i).test(v.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch { } }
const MIC = () => `<button class="mic" data-k="say" aria-label="唸出題目">${I('mic')}<span>唸題目</span></button>`;
function sayQ(t, btn) {
  if (!canSpeak) return toast('這個瀏覽器不能唸題目，請改用 Chrome 或 Safari');
  if (speechSynthesis.speaking && btn?.classList.contains('on')) { speechSynthesis.cancel(); btn.classList.remove('on'); return; }
  speak(t.replace(/×/g, '乘以').replace(/÷/g, '除以').replace(/[−-]/g, '減').replace(/＝|=/g, '等於').replace(/[「」]/g, ' ')); btn?.classList.add('on'); const t0 = Date.now(), iv = setInterval(() => { if ((!speechSynthesis.speaking && Date.now() - t0 > 700) || !btn?.isConnected) { btn?.classList.remove('on'); clearInterval(iv); if (btn?.isConnected && Date.now() - t0 < 900) toast('沒有聽到聲音？請檢查音量，或確認裝置有中文語音'); } }, 250);
}
let tt; export function toast(t, ms = 2600) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), ms); }

// ---------- 面板 ----------
/** 依面板位置，把主角移到看得見的地方：面板在右就往左移，在下就往上移 */
let dragged = false;
function reframe() { if (!sheet || !W) return; const r = $('sheet').getBoundingClientRect(), wide = r.width > innerWidth * .85; W.shift(wide ? 0 : Math.min(innerWidth - r.left, innerWidth * .74), wide ? Math.min(innerHeight - r.top, innerHeight * .86) : 0); }
function open(titleText, cls = '') {
  close(true); const el = $('sheet'), b = $('sheet-b'); sheet = { onClose: [] }; el.className = cls; el.hidden = false; $('sheet-t').textContent = titleText; b.innerHTML = ''; b.onclick = b.onsubmit = null; b.scrollTop = 0; dragged = false; el.style.translate = ''; reframe(); document.body.classList.add('has-sheet'); $('sheet-t').focus({ preventScroll: true }); const me = sheet;
  return { b, get alive() { return sheet === me; }, title: t => $('sheet-t').textContent = t, set(html, on) { b.innerHTML = html; b.scrollTop = 0; b.onclick = on ? e => { const t = e.target.closest('[data-k]'); if (t && !t.disabled) on(t.dataset.k, t.dataset.v, t); } : null; }, closed: f => me.onClose.push(f) };
}
export function close(silent) { if (!sheet) return; const s = sheet; sheet = null; $('sheet').hidden = true; document.body.classList.remove('has-sheet'); if (canSpeak) speechSynthesis.cancel(); W.shift(0); if (!silent) W.mode(document.body.dataset.screen === 'play' ? 'play' : 'title'); s.onClose.forEach(f => f()); document.body.classList.remove('testing'); calcToggle(false); W.reselect(); hud(); }
/** 顯示一組按鈕，等玩家選擇 */
const choose = (sh, html) => new Promise(r => { sh.closed(() => r(null)); sh.set(html, (k, v) => r(v ?? k)); });

// ---------- 答題特效：徽章、紙花、能量星、寶箱 ----------
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, bits = [], COL = ['#e2442f', '#ffc93c', '#2f93cc', '#46a35a', '#f08cae', '#fffaf0']; let raf = 0;
function spray(x, y, n, { star = .3, speed = 1, up = .4 } = {}) {
  if (calm) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (140 + Math.random() * 430) * speed; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 420 * up, r: Math.random() * 6, w: (Math.random() - .5) * 14, s: 6 + Math.random() * 9, l: 1.1 + Math.random() * .8, c: pick(COL), k: Math.random() < star }); }
  if (!raf) { let last = performance.now(); const c = $('fxc'), step = now => {
    const dt = Math.min(.04, (now - last) / 1000), d = Math.min(1.5, devicePixelRatio || 1), x = c.getContext('2d'); last = now; if (c.width !== Math.round(innerWidth * d) || c.height !== Math.round(innerHeight * d)) { c.width = Math.round(innerWidth * d); c.height = Math.round(innerHeight * d); }
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
    for (let i = bits.length; i--;) { const b = bits[i]; b.l -= dt; if (b.l <= 0) { bits.splice(i, 1); continue; } b.vy += 760 * dt; b.vx *= 1 - 1.3 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.w * dt; x.setTransform(d * Math.cos(b.r), d * Math.sin(b.r), -d * Math.sin(b.r), d * Math.cos(b.r), b.x * d, b.y * d); x.globalAlpha = Math.min(1, b.l * 2.4); x.fillStyle = b.k ? '#ffc93c' : b.c; if (b.k) { x.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? b.s * .45 : b.s; x.lineTo(Math.sin(j * .628) * r, -Math.cos(j * .628) * r); } x.fill(); } else x.fillRect(-b.s / 2, -b.s * .3, b.s, b.s * .6 * Math.abs(Math.cos(b.r * 1.7)) + 1.5); }
    raf = bits.length ? requestAnimationFrame(step) : (x.setTransform(1, 0, 0, 1, 0, 0), x.clearRect(0, 0, c.width, c.height), 0); }; raf = requestAnimationFrame(step); }
}
const fxAdd = (html, cls, ms) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; $('fx').append(d); setTimeout(() => d.remove(), ms); return d; };
const center = () => { const r = sheet ? $('sheet').getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight }; return [r.left + r.width / 2, r.top + Math.min(r.height * .42, innerHeight * .42)]; };
const RAYS = '<svg class="rays" viewBox="-100 -100 200 200" aria-hidden="true">' + Array.from({ length: 12 }, (_, i) => `<path d="M0 0L-13 -98L13 -98Z" transform="rotate(${i * 30})"/>`).join('') + '</svg>';
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.300 6.900.9-5 4.800 1.200 6.900L12 17.600 5.900 20.900l1.200-6.900-5-4.800L9 8.300z"/></svg>';
const energyRow = () => `<div class="energy" aria-label="能量星 ${S.energy} 顆，集滿 5 顆打開寶箱">${[0, 1, 2, 3, 4].map(i => `<i class="${i < S.energy ? 'on' : ''}">${STAR}</i>`).join('')}<span>${CHEST}</span></div>`;
const CHEST = '<svg class="chest" viewBox="0 0 120 110" aria-hidden="true"><g class="lid"><path d="M12 52V40a24 24 0 0124-24h48a24 24 0 0124 24v12z" fill="#c9702e"/><path d="M12 52v-9h96v9z" fill="#ffc93c"/><path d="M30 17h11v35H30zM79 17h11v35H79z" fill="#ffc93c"/></g><path d="M12 52h96v44a8 8 0 01-8 8H20a8 8 0 01-8-8z" fill="#a9551f"/><path d="M30 52h11v52H30zM79 52h11v52H79z" fill="#ffc93c"/><rect x="50" y="46" width="20" height="24" rx="5" fill="#ffe28a" stroke="#b57a10" stroke-width="3"/><circle cx="60" cy="56" r="3.500" fill="#7a4c08"/><path d="M58.500 57h3v7h-3z" fill="#7a4c08"/></svg>';
/** 答對：徽章、紙花、角色跳起來，並讓一顆能量星飛進集滿 5 顆就開的寶箱列 */
function cheer(from) {
  const [x, y] = center(); sfx.right(); W.cheer(); W.burst(40); navigator.vibrate?.([18, 40, 26]); fxAdd(`${RAYS}<div class="badge"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><path d="M27 52l16 16 31-34"/></svg><b>答對了！</b></div>`, 'pop good', 1250).style.cssText = `left:${x}px;top:${y}px`; spray(x, y, 90);
  const i = S.energy, full = i >= 4; S.energy = full ? 0 : i + 1; save();
  const slot = sheet && $('sheet-b').querySelectorAll('.energy i')[i], a = (from || $('sheet')).getBoundingClientRect();
  setTimeout(() => { if (!slot?.isConnected) return; const r = slot.getBoundingClientRect(), f = fxAdd(STAR, 'flystar', 620), sx = a.left + a.width / 2 - 20, sy = a.top + a.height / 2 - 20; if (f.animate && !calm) f.animate([{ transform: `translate(${sx}px,${sy}px) scale(.6)` }, { transform: `translate(${(sx + r.left) / 2 + 50}px,${Math.min(sy, r.top) - 30}px) scale(1.7) rotate(200deg)`, offset: .5 }, { transform: `translate(${r.left + r.width / 2 - 20}px,${r.top + r.height / 2 - 20}px) scale(.7) rotate(360deg)` }], { duration: 600, easing: 'ease-in-out', fill: 'forwards' }); setTimeout(() => { slot.classList.add('on', 'hit'); sfx.star(); spray(r.left + r.width / 2, r.top + r.height / 2, 14, { star: 1, speed: .4, up: .2 }); }, 590); }, 500);
  if (full) setTimeout(chest, 1500);
}
function chest() {
  sfx.chest(); S.stamps++; if (S.stamps % 5 === 0 && S.coupons.length < 4) S.coupons.push(st.newCoupon()); save(); W.cheer();
  const d = fxAdd(`${RAYS}<div class="box">${CHEST}<div class="prize">${I('star')}</div></div><b>寶箱打開了！</b><p>你認真解出 5 題，得到 1 個印章</p>`, 'chestfx', 3600); d.onclick = () => d.remove(); setTimeout(() => { if (d.isConnected) spray(innerWidth / 2, innerHeight * .42, 150, { speed: 1.35, up: .8 }); }, 820); setTimeout(() => { if (d.isConnected) spray(innerWidth / 2, innerHeight * .42, 70, { star: .9 }); }, 1500);
}
/** 答錯：明顯但溫和的提醒，不扣分、不出現叉叉 */
function oops() {
  const [x, y] = center(); sfx.oops(); W.think(); navigator.vibrate?.(60); fxAdd(`<div class="badge">${FACE}<i>?</i><i>?</i><i>?</i><b>再想一想</b></div>`, 'pop hm', 1150).style.cssText = `left:${x}px;top:${y}px`; const s = $('sheet'); s.classList.remove('nudge'); void s.offsetWidth; s.classList.add('nudge'); setTimeout(() => s.classList.remove('nudge'), 700);
}
function stampFx() { if (sheet) return; fxAdd(`<div class="seal">${I('star')}</div>`, 'pop seal-w', 1500).style.cssText = `left:${innerWidth / 2}px;top:${innerHeight * .4}px`; setTimeout(() => { navigator.vibrate?.(40); spray(innerWidth / 2, innerHeight * .4, 80, { star: .6 }); }, 260); }
// ---------- 計算機：先乘除後加減，前後測時停用 ----------
let calcUsed = null, ex = '', shown = '', fresh = false;
function evaluate(s) {
  const t = s.match(/\d*\.?\d+|\d+\.?|[+−×÷]/g) || [], v = [], o = []; let neg = false;
  if (t[0] === '−') { neg = true; t.shift(); }
  const run = () => { const b = v.pop(), a = v.pop(), p = o.pop(); v.push(p === '+' ? a + b : p === '−' ? a - b : p === '×' ? a * b : b === 0 ? NaN : a / b); }, pr = p => p === '×' || p === '÷' ? 2 : 1;
  for (const k of t) { if (/[+−×÷]/.test(k)) { while (o.length && pr(o.at(-1)) >= pr(k)) run(); o.push(k); } else { v.push(neg ? -parseFloat(k) : parseFloat(k)); neg = false; } }
  while (o.length) run(); return v[0];
}
function calcPress(k) {
  const op = /[+−×÷]/.test(k);
  if (k === 'C') { ex = shown = ''; fresh = false; }
  else if (k === '⌫') { if (fresh) { ex = shown = ''; fresh = false; } else ex = ex.slice(0, -1); }
  else if (k === '=') { const s = ex.replace(/[+−×÷]+$/, ''); if (!/[+−×÷]/.test(s.slice(1)) || fresh) return; const r = evaluate(s); calcUsed?.(); if (!Number.isFinite(r)) { shown = '不能除以 0'; ex = ''; } else { shown = s + ' ='; ex = String(+r.toFixed(8)).replace('-', '−'); } fresh = true; }
  else {
    if (fresh) { if (!op || !ex) ex = ''; shown = ''; fresh = false; }
    if (op) { if (!ex) { if (k === '−') ex = k; } else if (ex !== '−') ex = ex.replace(/[+−×÷]+$/, '') + k; }
    else if (k === '.') { const n = ex.match(/[\d.]*$/)[0]; if (!n.includes('.')) ex += n ? '.' : '0.'; }
    else if (ex.length < 18) ex = ex.replace(/(^|[+−×÷])0$/, '$1') + k;
  }
  sfx.pop(); calcDraw();
}
function calcDraw() { $('calc-s').textContent = shown || ' '; $('calc-r').textContent = ex || '0'; }
export function calcToggle(on = $('calc').hidden) {
  const c = $('calc'); if (on && document.body.classList.contains('testing')) return; if (on === !c.hidden) return; c.hidden = !on; document.body.classList.toggle('calc-open', on); document.querySelectorAll('[data-act=calc]').forEach(b => b.setAttribute('aria-expanded', on)); if (on) { calcDraw(); if (!coarse()) c.focus({ preventScroll: true }); }
}
function calcInit() {
  const c = $('calc'), K = [['7', 1], ['8', 2], ['9', 3], ['÷', 4], ['4', 7], ['5', 8], ['6', 9], ['×', 5], ['1', 13], ['2', 14], ['3', 15], ['−', 10], ['0', 16], ['.', 17], ['⌫', 12], ['+', 11], ['C', 6], ['=', 18]], name = { '÷': '除以', '×': '乘以', '−': '減', '+': '加', '⌫': '刪除一個字', C: '全部清除', '=': '等於', '.': '小數點' };
  $('calc-k').innerHTML = K.map(([k, o]) => `<button data-c="${k}" style="--o:${o}" class="${/\d|\./.test(k) ? '' : k === '=' ? 'eq' : k === 'C' || k === '⌫' ? 'cl' : 'op'}" aria-label="${name[k] || k}">${k === '⌫' ? I('back') : k}</button>`).join('');
  $('calc-x').innerHTML = I('x'); $('calcb').innerHTML = I('calc'); $('sheet-c').innerHTML = `${I('calc')}<span>計算機</span>`;
  c.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) calcPress(b.dataset.c); });
  c.addEventListener('keydown', e => { const k = { '*': '×', x: '×', '/': '÷', '-': '−', Enter: '=', Backspace: '⌫', Delete: 'C', c: 'C' }[e.key] || e.key; if (e.key === 'Escape') { e.stopPropagation(); return calcToggle(false); } if (e.key === 'Enter' && e.target.closest('#calc-x')) return; if (/^[\d.+−×÷=C⌫]$/.test(k)) { e.preventDefault(); e.stopPropagation(); calcPress(k); } });
}
// ---------- 題目介面：作答、診斷、分段提示 ----------
const coarse = () => matchMedia('(pointer:coarse)').matches;
function ask(sh, q, { test, head = '' } = {}) {
  return new Promise(res => {
    let calc = false, tries = 0, hints = 0, wrong = 0, ended = false; const b = sh.b;
    const end = (solved, closed) => { if (ended) return; ended = true; if (!test) L.record(q, { tries, wrong, hints, solved, calc }); calcUsed = null; document.body.classList.remove('testing'); res({ solved, closed, tries, hints }); };
    sh.closed(() => end(done, true)); let done = false; calcUsed = () => { if (!done) calc = true; }; document.body.classList.toggle('testing', !!test); if (test) calcToggle(false);
    const tb = q.table ? `<table class="tbl"><tr><th>商品</th><th>單價</th><th>數量</th></tr>${q.table.map(l => `<tr><td>${l.name}</td><td>${l.price} 元</td><td>${l.n} ${l.unit}</td></tr>`).join('')}</table>` : '';
    sh.set(`${test ? '' : energyRow()}${head}${tb}<p class="qt">${MIC()}${q.text}</p>
      ${q.kind === 'choice' ? `<div class="opts" style="grid-template-columns:1fr">${q.choices.map((c, i) => `<button class="opt" data-k="pick" data-v="${i}">${c}</button>`).join('')}</div>`
        : `<div class="ans"><input id="ans" type="text" inputmode="${coarse() ? 'none' : 'numeric'}" autocomplete="off" maxlength="7" aria-label="你的答案"><span>${q.unit}</span></div>
      <div class="pad">${[7, 8, 9].map(n => `<button data-k="n" data-v="${n}">${n}</button>`).join('')}<button data-k="del" aria-label="刪除">${I('back')}</button>${[4, 5, 6].map(n => `<button data-k="n" data-v="${n}">${n}</button>`).join('')}<button data-k="n" data-v="-" aria-label="負號">−</button>${[1, 2, 3].map(n => `<button data-k="n" data-v="${n}">${n}</button>`).join('')}<button class="go" data-k="go">確定</button><button data-k="n" data-v="0" style="grid-column:span 3">0</button></div>`}
      <div id="fb" aria-live="polite"></div>${test ? '' : `<div class="helps" id="hp"><button class="btn sm lite" data-k="ask">這題在問什麼？</button><button class="btn sm yel" data-k="hint">給我提示</button></div>`}`, act);
    const inp = b.querySelector('#ans'), fb = b.querySelector('#fb');
    if (inp) { if (!coarse()) inp.focus({ preventScroll: true }); inp.oninput = () => inp.value = inp.value.replace(/[^0-9０-９-]/g, ''); inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); done ? end(true) : act('go'); } }; }
    if (S.set.voice) speak(q.text);
    const show = (t, c) => { fb.innerHTML = talk(t, c); setTimeout(() => fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 30); if (S.set.voice) speak([].concat(t).join('。')); };
    function act(k, v, el) {
      if (k === 'say') return sayQ((q.table ? q.table.map(l => `${l.name}，每${l.unit}${l.price}元，${l.n}${l.unit}。`).join('') : '') + q.text + (q.kind === 'choice' ? q.choices.join('，或是，') : ''), el); if (k === 'next') return end(true); if (k === 'later') { toast('放進錯題本了，準備好再挑戰。'); return end(false); }
      if (done) return;
      if (k === 'n') { if (inp.value.length < 7) inp.value += v; return; } if (k === 'del') { inp.value = inp.value.slice(0, -1); return; }
      if (k === 'ask') return show(q.ask);
      if (k === 'hint') { if (hints < q.hints.length) hints++; const btn = b.querySelector('[data-k=hint]'); if (hints >= q.hints.length) btn.textContent = '再看一次提示'; return show([`提示 ${hints}：${q.hints[hints - 1]}`]); }
      if (k === 'ex') return show(['看一個數字不一樣的例子：', q.ex]);
      let val; if (k === 'pick') val = +v; else if (k === 'go') { const s = inp.value.trim().replace(/[，,\s]/g, '').replace(/[０-９]/g, c => c.charCodeAt(0) - 65296); if (!/^-?\d+$/.test(s)) { show('請先輸入一個數字，再按確定。'); return; } val = +s; } else return;
      tries++; const ok = val === q.ans;
      if (test) return end(ok);
      if (ok) {
        done = true; cheer(inp || el); show([tries === 1 ? '答對了！' : `你沒有放棄，自己找到答案了！`, q.ok, `<b>想一想：</b>${q.ext}`]); b.querySelector('#hp').innerHTML = `<button class="btn" data-k="next">繼續</button>`; b.querySelector('.pad')?.remove(); if (inp) inp.readOnly = true; el?.setAttribute?.('aria-pressed', k === 'pick'); const n = b.querySelector('[data-k=next]'); n.scrollIntoView({ block: 'nearest' }); n.focus({ preventScroll: true });
      } else {
        wrong++; oops(); const i = inp || el; i.classList.remove('shake'); void i.offsetWidth; i.classList.add('shake'); if (inp) inp.value = ''; show([pick(['還差一點，再想想看。', '這個想法值得再檢查一次。', '沒關係，錯誤可以告訴我們線索。']), L.diagnose(q, val)], 'try');
        const hp = b.querySelector('#hp'); if (wrong === 2 && !hp.querySelector('[data-k=ex]')) hp.insertAdjacentHTML('beforeend', '<button class="btn sm lite" data-k="ex">看類似的例子</button>'); if (wrong === 3) hp.insertAdjacentHTML('beforeend', '<button class="btn sm lite" data-k="later">先放進錯題本</button>');
      }
    }
  });
}
// ---------- 付錢／找零托盤 ----------
const CASH = [1000, 500, 100, 50, 10, 5, 1];
const bill = (v, k) => `<button class="${v >= 100 ? 'bill' : 'coinb'} b${v}" data-k="${k}" data-v="${v}" aria-label="${v} 元">${v}</button>`;
function tray(sh, { text, target, exact, max, showSum, head = '' }) {
  return new Promise(res => {
    let calc = false, t = [], tries = 0, wrong = 0, hints = 0, done = false, ended = false; const sum = () => t.reduce((a, b) => a + b, 0);
    const q = { skill: 'change', level: S.level }, end = (ok, closed) => { if (ended) return; ended = true; if (exact) L.record(q, { tries, wrong, hints, solved: ok, calc }); calcUsed = null; res({ ok, closed, sum: sum() }); };
    sh.closed(() => end(done, true)); calcUsed = () => { if (!done) calc = true; };
    sh.set(`${exact ? energyRow() : ''}${head}<p class="qt">${MIC()}${text}</p><div class="tray" id="tr"></div><p id="sm" class="lab" style="text-align:center"></p><div class="wal">${CASH.filter(v => !max || v <= 1000).map(v => bill(v, 'add')).join('')}</div><div id="fb" aria-live="polite"></div><div class="row"><button class="btn grow" data-k="go">${exact ? '交給客人' : '付錢'}</button><button class="btn sm lite" data-k="clr">清空</button>${exact ? '<button class="btn sm yel" data-k="hint">給我提示</button>' : ''}<span id="lt"></span></div>`, (k, v) => {
      const fb = sh.b.querySelector('#fb'); if (k === 'say') return sayQ(text, sh.b.querySelector('.mic')); if (done) return;
      if (k === 'add') { if (t.length < 30) t.push(+v); sfx.coin(); draw(); } if (k === 'rm') { t.splice(t.indexOf(+v), 1); draw(); } if (k === 'clr') { t = []; draw(); }
      if (k === 'later') { toast('店員來幫忙了，這題放進錯題本。'); return end(false); }
      if (k === 'hint') { const h = ['先想：客人付的錢，比商品總價多了多少？', '從總價往上數到客人付的錢。先湊到整十，再湊到整百。', '找錢時，從最大的面額開始拿，一張一張數。']; fb.innerHTML = talk(h[Math.min(hints, 2)]); hints++; }
      if (k === 'go') {
        const s = sum(); if (!t.length) { fb.innerHTML = talk('先點下面的鈔票或硬幣，放到托盤上。'); return; }
        if (!exact) { if (s < target) { sfx.try(); fb.innerHTML = talk('這些錢還不夠付，再加一些看看。', 'try'); return; } if (s > max) { sfx.try(); fb.innerHTML = talk(`你的錢包只有 ${max} 元，換個面額試試。`, 'try'); return; } done = true; sfx.coin(); return end(true); }
        tries++; if (s === target) { done = true; cheer(sh.b.querySelector('#tr')); setTimeout(() => end(true), 1400); return; } wrong++; oops(); fb.innerHTML = talk(s > target ? '好像找太多了，店裡會少錢喔。從總價開始往上數一次。' : '好像找得不夠，客人會少拿到錢。再數一次托盤。', 'try'); if (wrong === 3) sh.b.querySelector('#lt').innerHTML = '<button class="btn sm lite" data-k="later">請店員幫忙</button>';
      }
    });
    const draw = () => { sh.b.querySelector('#tr').innerHTML = t.slice().sort((a, b) => b - a).map(v => bill(v, 'rm')).join('') || '<span class="note">點鈔票和硬幣放進來，再點一次可以拿回去</span>'; sh.b.querySelector('#sm').textContent = showSum ? `托盤裡有 ${sum()} 元` : `托盤裡有 ${t.length} 個，數數看是多少元`; }; draw();
  });
}

// ---------- 任務、印章 ----------
const avail = () => S.stamps - (S.spent || 0), own = k => REWARDS.filter(r => r.kind === k && S.claimed.includes(r.id));
const tNeed = t => t.n || 1, tName = t => TASKS[t.id].name(tNeed(t));
/** 完成任何一個任務，就得到 1 張玩偶兌換券 */
function ticket() { S.tickets = (S.tickets || 0) + 1; save(); toast(`得到 1 張玩偶兌換券！你有 ${S.tickets} 張，到「任務」換玩偶`, 4200); }
function progress(id, n = 1) {
  const t = S.tasks.find(t => t.id === id); if (!t || t.done) return save(); t.p += n;
  if (t.p >= tNeed(t)) { t.done = true; S.tasksDone++; stamp(1, `完成任務：${tName(t)}`); setTimeout(ticket, 2600); if (S.tasks.every(t => t.done)) setTimeout(() => stamp(1, '今天三個任務都完成了'), 5200); } save();
}
function stamp(n, why) { S.stamps += n; sfx.stamp(); W.burst(60); W.cheer(); stampFx(); toast(`${why}，得到 ${n} 個印章！`, 3200); if (S.stamps % 5 === 0 && S.coupons.length < 4) S.coupons.push(st.newCoupon()); save(); }

// ---------- HUD ----------
let trackOpen = innerWidth > 760 && innerHeight > 560, gotOf = id => (S.cart[id] || 0) + (S.list.got?.[id] || 0);
const freeOk = () => !S.list.free || [...Object.keys(S.cart), ...Object.keys(S.list.got || {})].some(id => P[id].zone === S.list.free && !S.list.items.some(i => i.id === id));
/** 下一步該做什麼：同時決定 3D 導引箭頭的位置 */
const missing = r => Object.entries(r.need).map(([i, n]) => [i, n - (S.pantry[i] || 0)]).filter(([, n]) => n > 0), cookWants = id => S.cook && !S.shift && missing(RECIPES.find(r => r.id === S.cook)).find(([i]) => i === id);
function nextStep() {
  if (quest) return quest.got < quest.need ? ['bay', quest.id, `幫${quest.n.name}拿 ${quest.need - quest.got} ${P[quest.id].unit}${P[quest.id].name}`] : ['npc', quest.n.i, `把${P[quest.id].name}送給${quest.n.name}`];
  if (S.shift) { const i = W.nearMess(); return i >= 0 ? ['mess', i, `打掃（${S.shift.done} / ${S.shift.n}）`] : [null, null, '打掃完成了']; }
  if (S.cook) { const r = RECIPES.find(r => r.id === S.cook), m = missing(r)[0]; return m ? ['bay', m[0], `料理食材：拿 ${m[1]} ${P[m[0]].unit}${P[m[0]].name}`] : ['kitchen', null, `食材齊了，回廚房做${r.name}`]; }
  if (S.role === 'cashier') return ['register', null, W.front ? '到收銀台，幫客人結帳' : '站在收銀台等客人'];
  if (S.role === 'manager') { const p = PRODUCTS.reduce((a, b) => S.stock[b.id] < S.stock[a.id] ? b : a); return S.restocked === S.day ? ['office', null, S.bizDay === S.day ? '今天營業完成了，到「任務」結束今天' : '到辦公桌，開門營業'] : ['bay', p.id, `先幫${p.name}補貨`]; }
  if (S.list.done) return [null, null, cartCount() ? '還有商品沒結帳' : '清單完成了！到「任務」看看還能做什麼'];
  const i = S.list.items.find(i => gotOf(i.id) < i.n); if (i) return ['bay', i.id, `拿 ${i.n - gotOf(i.id)} ${P[i.id].unit}${P[i.id].name}`];
  if (!freeOk()) return ['bay', byZone(S.list.free)[2].id, `到${ZONES[S.list.free].name}，自己選一樣商品`];
  return cartCount() ? ['checkout', null, '東西都拿好了，去收銀台結帳'] : [null, null, '清單買齊了'];
}
export function hud() {
  if (!W) return; const mgr = S.role !== 'customer';
  $('h-money').textContent = nt(mgr ? S.cash : S.wallet);
  const h = Math.floor(S.clock / 60), m = String(Math.floor(S.clock % 60)).padStart(2, '0'); $('h-clock').innerHTML = `${I(S.weather)}<span>第 ${S.day} 天</span><span class="w">${h}:${m}</span>`;
  $('h-cart').hidden = mgr; $('h-cart').innerHTML = `${I('cart')}<span class="t">購物車</span><em>${cartCount()}</em>`; $('h-cart').setAttribute('aria-label', `購物車，${cartCount()} 件`);
  const tr = $('track');
  if (S.role === 'customer') {
    const it = S.list.items, n = it.filter(i => gotOf(i.id) >= i.n).length + (S.list.free && freeOk() ? 1 : 0), all = it.length + (S.list.free ? 1 : 0);
    tr.innerHTML = `<button data-act="track" aria-expanded="${trackOpen}">${I('list')}<span>${S.list.done ? '清單完成了' : '今日清單'}</span><b>${n}/${all}</b>${I('down')}</button>${trackOpen ? `<ul>${it.map(i => `<li class="${gotOf(i.id) >= i.n ? 'ok' : ''}"><button data-act="goto" data-id="${i.id}">${img(i.id)}${P[i.id].name}<b>${qty(i.id, i.n)}</b></button></li>`).join('')}${S.list.free ? `<li class="${freeOk() ? 'ok' : ''}"><button data-act="gozone" data-id="${S.list.free}">${I('star')}${ZONES[S.list.free].name}自選<b>1 樣</b></button></li>` : ''}<p>今日預算 ${S.list.budget} 元，點商品會帶你走過去</p></ul>` : ''}`;
  } else if (S.role === 'cashier') tr.innerHTML = `<button data-act="register">${I('scan')}<span>${W.front ? '有客人在等，開始收銀' : '等客人走過來'}</span><b>${S.served}</b></button>`;
  else { const low = PRODUCTS.filter(p => S.stock[p.id] < 5).length; tr.innerHTML = `<button data-act="office">${I('box')}<span>快缺貨的商品</span><b>${low}</b></button>`; }
  const D = [['bag', 'bag', '背包'], ['roles', 'swap', '身分'], ['look', 'shirt', '造型'], ['tasks', 'star', '任務'], ['kitchen', 'pot', '廚房'], ['office', 'store', '店務'], ['tutor', 'talk', '算算'], ['report', 'chart', '成效']], left = S.tasks.some(t => !t.done);
  if (document.body.dataset.screen === 'play') { const [k, id, t] = nextStep(); W.setGuide(k, id); tr.insertAdjacentHTML('beforeend', `<button class="next" data-act="next">${I('walk')}<span>${t}</span></button>`); }
  if (!$('dock').children.length) $('dock').innerHTML = D.map(([a, i, t]) => `<button data-act="${a}" class="${a === 'tutor' ? 'main' : ''}">${I(i)}${t}<i class="dot" hidden></i></button>`).join('');
  $('dock').querySelector('[data-act=tasks] .dot').hidden = !left && !REWARDS.some(r => avail() >= r.n && !S.claimed.includes(r.id));
}
const BEAST = {
  cat: { name: '店貓橘子', a: '摸摸', b: '逗貓棒', act: 'wand', say: ['橘子瞇起眼睛，發出咕嚕咕嚕的聲音', '橘子用頭蹭了蹭你的手', '橘子豎起尾巴，好像很喜歡你'] },
  dog: { name: '店狗麻糬', a: '摸摸', b: '丟球', act: 'ball', say: ['麻糬的尾巴搖得好快', '麻糬舔了舔你的手', '麻糬開心得跳起來'] },
  lizard: { name: '蜥蜴翡翠', a: '輕輕摸', say: ['翡翠變色了！', '翡翠吐了吐舌頭，跟你打招呼', '翡翠搖搖尾巴，不再害怕了'] },
  hedgehog: { name: '刺蝟栗子', a: '輕輕摸', say: ['栗子把刺收起來了，牠很信任你', '栗子用小鼻子聞了聞你的手', '栗子開心得扭來扭去'] },
  squirrel: { name: '松鼠果果', a: '輕輕摸', say: ['果果抱著橡實跳了一下', '果果的大尾巴掃過你的手', '果果把臉頰鼓得圓圓的'] },
  turtle: { name: '烏龜慢慢', a: '輕輕摸', say: ['慢慢伸長了脖子看你', '慢慢瞇起眼睛笑了', '慢慢搖了搖小尾巴'] },
  frog: { name: '青蛙呱呱', a: '輕輕摸', say: ['呱呱跳得好高', '呱呱鼓起嘴巴唱了一首歌', '呱呱對你眨了眨大眼睛'] },
  hamster: { name: '倉鼠麵麵', a: '輕輕摸', say: ['麵麵把葵花子抱得緊緊的', '麵麵在你手邊轉了一圈', '麵麵的臉頰軟軟的'] },
};
const WETMS = 25000, STAGE = ['剛發芽', '長出葉子了', '長高了', '有花苞了'], wetNow = id => Date.now() - (S.wet?.[id] || 0) < WETMS;
const HID = ['lizard', 'hedgehog', 'squirrel', 'turtle', 'frog', 'hamster'];
let petAt = 0;
/** 摸動物：叫聲、愛心、好感度。集滿 5 顆心可以開一顆彩蛋 */
function stroke(id) { if (Date.now() - petAt < 900 || !W.touch(id, 'pet')) return; petAt = Date.now(); progress('pet'); if (HID.includes(id)) progress('find'); sfx.pet(id); navigator.vibrate?.(25); befriend(id, pick(BEAST[id].say)); }
const hearts = id => Math.min(5, S.friend?.[id] || 0);
function befriend(id, say) {
  const f = S.friend ||= {}, d = S.fday ||= {}, nm = BEAST[id].name; if (HID.includes(id) && !S.found[id]) { S.found[id] = true; f[id] = 1; d[id] = 1; const n = HID.filter(k => S.found[k]).length; stamp(1, `你找到躲起來的${nm}了，圖鑑 ${n} / 6`); W.reselect(); return; }
  if (hearts(id) >= 5) toast(`${nm}送你一顆彩蛋，快打開看看！`); else if ((d[id] || 0) >= 3) toast(`${say}。今天的好感度已經加滿，明天再來吧`, 3400); else { d[id] = (d[id] || 0) + 1; f[id] = hearts(id) + 1; toast(f[id] >= 5 ? `${nm}最喜歡你了！牠送你一顆彩蛋` : say); } save(); W.reselect();
}
const EGG = '<svg class="egg" viewBox="0 0 120 150" aria-hidden="true"><g class="bot"><path d="M10 88q0 54 50 54t50-54l-12-12-13 14-13-14-12 14-13-14-13 14-12-12z" fill="#ffd9a0"/><circle cx="38" cy="112" r="9" fill="#f08cae"/><circle cx="82" cy="110" r="9" fill="#2f93cc"/><circle cx="60" cy="126" r="7" fill="#46a35a"/></g><g class="top"><path d="M10 88C10 40 34 8 60 8s50 32 50 80l-12-12-13 14-13-14-12 14-13-14-13 14-12-12z" fill="#ffe7bf"/><path d="M20 62q10-12 20 0t20 0 20 0 20 0l3 12-13 8-10-10-10 10-10-10-10 10-10-10-10 10-12-8z" fill="#e2442f" opacity=".85"/><circle cx="60" cy="34" r="8" fill="#ffc93c"/><circle cx="40" cy="44" r="5" fill="#46a35a"/><circle cx="80" cy="44" r="5" fill="#8f62c9"/></g></svg>';
/** 彩蛋：隨機得到點數、印章、優惠券，或直接得到一件兌換品 */
function openEgg(id) {
  if (hearts(id) < 5) return; const left = REWARDS.filter(r => !S.claimed.includes(r.id)), roll = Math.random(); let icon = I('star'), txt, give;
  if (roll < .28 && left.length) { const r = pick(left); icon = `<img alt="" src="${giftPic[r.id] ||= W.giftThumb(r)}">`; txt = `隱藏禮物：${r.name}`; give = () => { S.claimed.push(r.id); applyGift(r); }; }
  else if (roll < .5) { txt = '3 個印章'; give = () => { S.stamps += 3; }; } else if (roll < .7) { txt = '1 個印章'; give = () => { S.stamps += 1; }; } else if (roll < .85) { txt = '5 點'; icon = '+5'; give = () => addPoints(5); } else { txt = '1 張優惠券'; icon = I('list'); give = () => { S.coupons.push(st.newCoupon()); }; }
  S.friend[id] = 0; save(); W.reselect(); sfx.chest(); setTimeout(() => sfx.pet(id), 900); W.cheer(); const d = fxAdd(`${RAYS}<div class="box">${EGG}<div class="prize">${icon}</div></div><b>彩蛋打開了！</b><p>${BEAST[id].name}送你：${txt}</p>`, 'chestfx eggfx', 4200); d.onclick = () => d.remove(); setTimeout(() => { give(); save(); if (d.isConnected) spray(innerWidth / 2, innerHeight * .42, 150, { speed: 1.35, up: .8, star: .5 }); }, 850);
}
function applyGift(r) { if (r.kind === 'hat') { S.avatar.hat = r.id; W.dress(); } if (r.kind === 'acc') { S.avatar[r.id] = true; W.dress(); } if (r.kind === 'pet') { S.avatar.pet = r.id; W.setPet(); } if (r.kind === 'cart') { S.cartc = r.id; W.paintCart(); } if (r.kind === 'floor') { S.floor = r.id; W.build(); } if (r.kind === 'wall') { S.wall = r.id; W.build(); } if (r.kind === 'deco' || r.kind === 'catw') { S.deco[r.id] = true; if (r.kind === 'deco') W.build(); } }
function card(s) {
  const c = $('card'); c.hidden = !s || !!sheet; if (c.hidden) return;
  c.classList.toggle('bay', s.kind === 'bay');
  if (s.kind === 'npc') { const n = s.npc, q = quest?.n === n; c.innerHTML = `<span style="color:var(--yel2);font-size:30px">${I('talk')}</span><div class="grow"><h3>${n.name}</h3><p>${q ? quest.got >= quest.need ? '在等你拿來的東西' : '在等你幫忙拿東西' : n.job ? '有事想請你幫忙' : '正在逛超市'}</p></div><button class="btn ${n.job || q ? 'yel' : 'lite'}" data-act="help">${q && quest.got >= quest.need ? '交給他' : n.job ? '去幫忙' : '聊聊天'} <span class="kbd">E</span></button>`; return; }
  if (s.kind === 'critter') { const k = BEAST[s.id], n = hearts(s.id); c.innerHTML = `<span style="color:#e2476a;font-size:30px">${I('heart')}</span><div class="grow"><h3>${HID.includes(s.id) && !S.found[s.id] ? '這裡有東西？' : k.name}</h3><p class="lv" aria-label="友好度 ${Math.min(5, n)} / 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}">${I('heart')}</i>`).join('')}</p></div><button class="btn red" data-act="stroke" data-id="${s.id}">${k.a} <span class="kbd">E</span></button>${n >= 5 ? `<button class="btn yel" data-act="egg" data-id="${s.id}">開彩蛋</button>` : k.b ? `<button class="btn yel" data-act="play" data-id="${s.id}">${k.b}</button>` : ''}`; return; }
  if (s.kind === 'bay') {
    const nav = `<div class="nav"><button data-act="prev" data-id="${s.id}" ${W.hasNear(s.id, -1) ? '' : 'disabled'} aria-label="左邊的商品">${I('left')}</button><button data-act="nextp" data-id="${s.id}" ${W.hasNear(s.id, 1) ? '' : 'disabled'} aria-label="右邊的商品">${I('right')}</button></div>`;
    const p = P[s.id], sale = S.sale[p.id], n = S.cart[p.id] || 0, left = S.stock[p.id] - n;
    c.innerHTML = `${nav}${img(p.id)}<div class="grow"><h3>${p.name}</h3><p>${sale ? `<span class="saletag">${saleText(p.id)}</span> ` : ''}${S.role === 'manager' ? `成本 ${p.cost} 元，庫存 ${S.stock[p.id]}` : `庫存 ${left} ${p.unit}`}</p></div><div class="price">${S.price[p.id]} 元</div>${quest?.id === p.id && quest.got < quest.need ? `<button class="btn yel" data-act="take">幫${quest.n.name}拿 ${quest.got}/${quest.need} <span class="kbd">E</span></button>` : cookWants(p.id) ? `<button class="btn yel" data-act="ingr">放進料理籃，還要 ${cookWants(p.id)[1]} ${p.unit} <span class="kbd">E</span></button>` : S.role === 'customer' ? (n ? `<div class="step"><button data-act="sub" data-id="${p.id}" aria-label="減少">−</button><b>${n}</b><button data-act="add" data-id="${p.id}" aria-label="增加" ${left < 1 ? 'disabled' : ''}>+</button></div>` : `<button class="btn" data-act="add" data-id="${p.id}" ${left < 1 ? 'disabled' : ''}>${left < 1 ? '賣完了' : '放進購物車'} <span class="kbd">E</span></button>`) : S.role === 'manager' ? `<button class="btn" data-act="restock" data-id="${p.id}">補貨 <span class="kbd">E</span></button>` : ''}`;
  } else { const o = { mess: [s.name, S.shift ? `打掃工作 ${S.shift.done} / ${S.shift.n}` : `打掃乾淨可以賺 ${WAGE} 元`, 'mess', '打掃', 'broom'], peel: ['香蕉皮', '踩到會滑倒，撿起來丟掉吧', 'peel', '撿起來', 'check'], ball: ['皮球', S.goals ? `今天踢進 ${S.goals} 球，右邊有球門` : '往右邊的小球門踢踢看', 'kick', '踢球', 'ball'], plant: s.kind === 'plant' ? (([lv, sd]) => [sd.name, lv >= 4 ? `開出${sd.color}的花了` : wetNow(s.id) ? '正在喝水長大，等一下再澆' : `${STAGE[lv]}，再澆 ${4 - lv} 次就開花`, lv >= 4 ? 'reseed' : wetNow(s.id) ? '' : 'water', lv >= 4 ? '收下花，種新種子' : '澆水', lv >= 4 ? 'star' : 'drop'])([Math.min(4, S.grow?.[s.id] || 0), W.seed(s.id)]) : 0, checkout: ['收銀台', cartCount() ? '商品都選好了嗎？' : '購物車還是空的', 'checkout', '結帳', 'cart'], register: ['收銀崗位', W.front ? '客人準備好了' : '客人正在挑東西', 'register', '開始收銀', 'scan'], kitchen: ['我的廚房', '用買回來的食材做料理', 'kitchen', '做料理', 'pot'], office: ['店長辦公桌', '進貨、定價、排班、佈置', 'office', '打開', 'store'] }[s.kind]; c.innerHTML = `<span style="color:var(--red);font-size:30px">${I(o[4])}</span><div class="grow"><h3>${o[0]}</h3><p>${o[1]}</p></div>${o[2] ? `<button class="btn red" data-act="${o[2]}" data-id="${s.id ?? ''}">${o[3]} <span class="kbd">E</span></button>` : ''}`; }
}
function addCart(id, d) { const n = (S.cart[id] || 0) + d; if (d > 0 && n > S.stock[id]) return toast('架上沒有更多了'); if (n > 0) S.cart[id] = n; else delete S.cart[id]; sfx.pop(); if (d > 0) { W.fly(id); navigator.vibrate?.(12); } else W.refreshCart(); save(); hud(); card(W.sel); }

// ---------- 開始、角色設定 ----------
export function title(saved) { $('startbtns').innerHTML = saved ? `<button class="btn big red" data-act="resume">繼續遊戲</button><button class="btn big lite" data-act="new">重新開始</button>` : `<button class="btn big red" data-act="new">開始遊戲</button>`; }
function enter() { document.body.dataset.screen = 'play'; close(true); W.role(); W.mode('play'); W.weather(); W.refreshCart(); hud(); }
async function newGame() {
  if (S.started) { const sh = open('重新開始？'), a = await choose(sh, `<p class="big">之前的進度和學習紀錄都會清除，沒辦法復原。</p><div class="row"><button class="btn red" data-k="y">清除並重新開始</button><button class="btn lite" data-k="n">先不要</button></div>`); if (a !== 'y') { sh.alive && close(); return; } st.reset(); W.build(); W.dress(); }
  const sh = open('選擇程度', 'half'), lv = await choose(sh, `<p class="note">不知道選哪個沒關係，之後可以在設定裡更改。</p>${levels()}`); if (!lv) return; S.level = +lv;
  avatar('下一步', () => { close(true); roles(true); });
}
const levels = () => `<div class="opts" style="grid-template-columns:1fr">${Object.entries(LEVELS).map(([k, l]) => `<button class="opt role" data-k="lv" data-v="${k}" aria-pressed="${S.started && S.level == k}"><span><span class="big">${l.name}</span>（${l.sub}）<small>${l.desc}</small></span></button>`).join('')}</div>`;
const hatPic = {}, giftPic = {};
/** 逐張補上 3D 小圖，不卡住畫面 */
function pics(sh, sel, item) { const go = () => { if (!sh.alive) return; const m = [...sh.b.querySelectorAll(sel)].find(i => !i.getAttribute('src')); if (!m) return; const r = item(m); m.src = giftPic[r.id] ||= W.giftThumb(r); setTimeout(go, 45); }; setTimeout(go, 180); }
function avatar(btn, done) {
  const sh = open('打造你的角色', 'half look'), a = S.avatar; W.mode('look');
  const o = (k, m) => `<div class="opts">${Object.entries(m).map(([v, t]) => `<button class="opt" data-k="${k}" data-v="${v}" aria-pressed="${a[k] === v}">${t}</button>`).join('')}</div>`, sw = (k, cs, n) => `<div class="sw">${cs.map((c, i) => `<button data-k="${k}" data-v="${c}" style="background:${c}" aria-pressed="${a[k] === c}" aria-label="${n} ${i + 1}"></button>`).join('')}</div>`;
  const draw = () => { const y = sh.b.scrollTop, hats = { '': '不戴', ...HATS, ...Object.fromEntries(REWARDS.filter(r => r.kind === 'hat' && S.claimed.includes(r.id)).map(r => [r.id, r.name])) }; sh.set(`<div class="row"><button class="btn sm yel grow" data-k="rand">${I('swap')}隨機搭配</button><button class="btn sm lite grow" data-k="reset">全部重設</button></div><div><p class="lab">性別</p>${o('gender', { girl: '女生', boy: '男生', any: '不指定' })}</div><div><p class="lab">帽子</p><div class="opts hats">${Object.entries(hats).map(([v, t]) => `<button class="opt" data-k="hat" data-v="${v}" aria-pressed="${a.hat === v}"><img alt="" data-hat="${v}" ${hatPic[v] ? `src="${hatPic[v]}"` : ''}>${t}</button>`).join('')}</div>${own('acc').length ? `<div class="opts" style="margin-top:9px">${own('acc').map(r => `<button class="opt" data-k="acc" data-v="${r.id}" aria-pressed="${!!a[r.id]}">${r.name}</button>`).join('')}</div>` : ''}</div><div><p class="lab">寵物夥伴</p><div class="opts hats">${[['', '不帶'], ...Object.entries(PETS), ...own('pet').map(r => [r.id, r.name])].map(([v, t]) => `<button class="opt" data-k="pet" data-v="${v}" aria-pressed="${(a.pet || '') === v}">${v ? `<img alt="" data-pet="${v}" ${giftPic[v] ? `src="${giftPic[v]}"` : ''}>` : `<span class="none">${I('x')}</span>`}${t}</button>`).join('')}</div><p class="note">用印章可以換到更多配件和寵物。</p></div><div><p class="lab">髮型</p>${o('hair', HAIR)}</div><div><p class="lab">髮色</p>${sw('hairc', HAIRC, '髮色')}</div><div><p class="lab">服裝</p>${o('outfit', OUTFITS)}</div><div><p class="lab">衣服顏色</p>${sw('cloth', CLOTHC, '衣服顏色')}</div><div><p class="lab">膚色</p>${sw('skin', SKIN, '膚色')}</div><div class="foot"><button class="btn big" data-k="ok">${btn}</button></div>`, (k, v) => { if (k === 'ok') return done(); if (k === 'rand' || k === 'reset') { if (k === 'rand') Object.assign(a, { hair: pick(Object.keys(HAIR)), hairc: pick(HAIRC), outfit: pick(Object.keys(OUTFITS)), cloth: pick(CLOTHC), hat: pick(Object.keys(hats)) }); else { Object.assign(a, { gender: 'girl', hair: 'bob', hairc: '#5a3421', skin: '#f3bd92', outfit: 'overall', cloth: '#ffb52e', hat: '', glasses: false, scarf: false, bag: false, pet: '' }); W.setPet(); } sfx.pop(); W.dress(); W.cheer(); save(); return draw(); } if (k === 'acc') a[v] = !a[v]; else a[k] = v; if (k === 'pet') { W.setPet(); if (v) sfx.pet(v); } if (k === 'gender' && !S.started) Object.assign(a, v === 'boy' ? { hair: 'short', outfit: 'hoodie' } : v === 'girl' ? { hair: 'bob', outfit: 'overall' } : { hair: 'curly', outfit: 'stripe' }); sfx.pop(); W.dress(); save(); draw(); }); sh.b.scrollTop = y; }; draw();
  const next = () => { if (!sh.alive) return; const m = [...sh.b.querySelectorAll('[data-hat]')].find(i => !hatPic[i.dataset.hat]); if (!m) return; const v = m.dataset.hat; hatPic[v] = W.hatThumb(v); sh.b.querySelector(`[data-hat="${v}"]`).src = hatPic[v]; setTimeout(next, 50); }; setTimeout(next, 300); pics(sh, '[data-pet]', i => ({ id: i.dataset.pet, kind: 'pet' }));
}
async function roles(first) {
  const sh = open('今天想當誰？', 'half'), r = await choose(sh, `<div class="opts" style="grid-template-columns:1fr">${Object.entries(ROLES).map(([k, o]) => `<button class="opt role" data-k="r" data-v="${k}" aria-pressed="${!first && S.role === k}">${I(o.icon)}<span><span class="big">${o.name}</span><small>${o.desc}</small></span></button>`).join('')}</div>${first ? '' : '<button class="btn lite" data-k="av" data-v="avatar">換造型</button>'}`);
  if (!r) return; if (r === 'avatar') return avatar('換好了', () => close());
  dropQuest(); S.shift = null; S.role = r; if (first) { S.started = true; st.newDay(); W.build(); W.drawTags(); W.refreshStock(); enter(); return intro(); } save(); enter(); toast({ customer: '你是購物顧客，照清單採買吧！', cashier: '你是收銀員，客人會來排隊結帳。', manager: '你是店長，看看哪些商品快賣完了。' }[r]);
}
async function intro() {
  const sh = open('歡迎來到小小超市', 'half'), a = await choose(sh, `${talk(['嗨，我是算算！我會陪你一起想數學。', '先做 8 題小測驗，讓我知道你現在會什麼。答錯沒關係，不會扣分。'])}<ul class="guide">${coarse() ? '<li>按住畫面左下方拖曳：走路，推到底會跑步</li><li>跟著地上的紅色箭頭走，走近商品後按按鈕</li><li>拖曳畫面轉視角，點商品或小地圖會自動走過去</li>' : '<li>W A S D 或方向鍵走路，按住 Shift 跑步</li><li>跟著地上的紅色箭頭走，走近商品後按 E</li><li>拖曳畫面轉視角，點商品或小地圖會自動走過去</li>'}</ul><div class="row"><button class="btn" data-k="t">先做前測</button><button class="btn lite" data-k="p">直接開始玩</button></div>`); if (a === 't') return test('pre'); if (a) close();
}

// ---------- 顧客：購物車與結帳 ----------
function cartSheet() {
  const sh = open('購物車', 'half'), draw = () => { const ls = lines(S.cart); sh.set(ls.length ? `<ul class="items">${ls.map(l => `<li>${img(l.id)}<div class="g"><b>${l.name}</b><small>${S.sale[l.id] ? `原價 ${l.full} 元，${saleText(l.id)}` : `每${l.unit} ${l.price} 元`}</small></div><div class="step"><button data-k="sub" data-v="${l.id}" aria-label="減少">−</button><b>${l.n}</b><button data-k="add" data-v="${l.id}" aria-label="增加">+</button></div></li>`).join('')}</ul>${talk(`今天的預算是 ${S.list.budget} 元。先在心裡估一估，全部大約要多少錢？`)}<button class="btn red big" data-k="go">走去收銀台</button>` : `${talk('購物車還是空的。走近貨架，商品出現黃框後就能放進來。')}`, (k, v) => { if (k === 'go') { close(); W.goSpot('checkout'); return; } addCart(v, k === 'add' ? 1 : -1); draw(); }); }; draw();
}
async function checkout() {
  if (!cartCount()) return toast('購物車還是空的喔');
  const sh = open('結帳'), saleL = lines(S.cart).find(l => S.sale[l.id]);
  if (saleL) { const r = await ask(sh, L.qSale(saleL.name, saleL.full, S.sale[saleL.id])); if (r.closed) return; }
  const ls = lines(S.cart), t = total(ls); let r = await ask(sh, L.qTotal(ls)); if (r.closed) return; const helped = !r.solved;
  let pay = t, used = null; const ok = S.coupons.map((c, i) => [c, i]).filter(([c]) => t >= c.min);
  if (S.coupons.length) { const a = await choose(sh, `<h3>要用優惠券嗎？</h3><p class="note">看看這次的總價有沒有達到門檻。</p><div class="opts" style="grid-template-columns:1fr">${S.coupons.map((c, i) => `<button class="opt" data-k="c" data-v="${i}">${couponText(c)}</button>`).join('')}<button class="opt" data-k="c" data-v="no">這次不用</button></div><div id="fb"></div>`); if (a === null) return; if (a !== 'no') { const c = S.coupons[+a]; if (t < c.min) { toast(`還沒有滿 ${c.min} 元，這張券留著下次用。`, 3500); } else { r = await ask(sh, L.qCoupon(t, c)); if (r.closed) return; pay = couponPay(c, t); used = +a; } } }
  if (pay > S.wallet) { sh.set(`${talk(['這次要付的錢，比你錢包裡的多。', '想一想：哪些是清單上需要的？哪些可以先放回去？'], 'try')}<button class="btn" data-k="b">回去調整購物車</button>`, () => cartSheet()); return; }
  const m = await choose(sh, `<h3>要用什麼方式付錢？</h3><div class="opts" style="grid-template-columns:1fr"><button class="opt role" data-k="m" data-v="cash"><span class="coin"></span><span>現金<small>自己拿鈔票和硬幣，再算找零</small></span></button><button class="opt role" data-k="m" data-v="phone">${I('scan')}<span>行動支付<small>馬上從錢包扣款，要注意剩下多少</small></span></button><button class="opt role" data-k="m" data-v="credit">${I('list')}<span>信用卡<small>先買後付，月底要繳帳單</small></span></button></div><p class="note">這是遊戲裡的模擬付款，不需要輸入任何真實資料。</p>`); if (!m) return;
  const have = S.wallet;
  if (m === 'cash') { const p = await tray(sh, { text: `${helped ? '總價請店員告訴你：' : ''}要付 ${pay} 元。請從錢包拿錢。`, target: pay, max: S.wallet, showSum: true }); if (p.closed) return; if (p.sum > pay) { r = await ask(sh, L.qChange(pay, p.sum)); if (r.closed) return; } else toast('剛剛好，不用找零！'); }
  if (m === 'phone') { r = await ask(sh, L.qRemain(have, pay, `手機錢包有 ${have} 元，付了 ${pay} 元。剩下多少元？`), { head: `<p class="note">付款完成。手機畫面顯示餘額：？</p>` }); if (r.closed) return; }
  if (m === 'credit') { const old = S.level === 1 ? 10 : int(5, 30) * 10, q = L.qTotal([{ name: '之前刷卡', price: old, n: 1, unit: '筆' }, { name: '這次購物', price: pay, n: 1, unit: '筆' }]); r = await ask(sh, { ...q, text: '信用卡是先買後付。月底的帳單一共是多少元？', ok: '刷卡不是免費，每一筆都要還。遊戲會先幫你把這次的錢留起來繳帳單。', ext: '如果忘記準時繳帳單，會多付利息。你會怎麼提醒自己？' }); if (r.closed) return; }
  // 完成交易
  S.wallet -= pay; S.cash += pay; if (used !== null) S.coupons.splice(used, 1); const g = S.list.got ||= {}; S.list.spent = (S.list.spent || 0) + pay;
  for (const l of ls) { S.pantry[l.id] = (S.pantry[l.id] || 0) + l.n; S.stock[l.id] -= l.n; g[l.id] = (g[l.id] || 0) + l.n; } S.cart = {}; W.refreshCart(); W.refreshStock();
  const all = S.list.items.every(i => (g[i.id] || 0) >= i.n) && freeOk(), inB = S.list.spent <= S.list.budget, was = S.list.done; if (all && inB) S.list.done = true; save();
  sfx.coin(); sh.title('購物完成'); sh.set(`<div class="done"><p>今天預算 ${S.list.budget} 元，已經花了</p><p class="n">${S.list.spent} 元</p></div>${talk(S.list.done ? ['清單買齊了，也沒有超過預算！', '剩下的錢可以在「任務」裡結束今天時存進撲滿。'] : all ? ['清單買齊了，不過超過了今天的預算。', '下次先估算總價，再決定要不要多買。'] : ['這次買好了。清單上還有東西沒買到，可以繼續逛。'])}<p class="note">食材已經放進「我的廚房」。</p><button class="btn" data-k="ok">好</button>`, () => close());
  if (S.list.done && !was) progress('list');
}

// ---------- 收銀員 ----------
let beltTap = null;
async function register() {
  if (S.role !== 'cashier') return; const sh = open('收銀台', 'half'); W.mode('cash'); let poll; sh.closed(() => { clearInterval(poll); beltTap = null; W.setBelt(); W.mode('play'); });
  while (sh.alive) {
    if (!W.front) { sh.set(`${talk('客人還在挑東西，等他走到櫃台前面。')}`); await new Promise(r => { sh.closed(r); poll = setInterval(() => { if (W.front) { clearInterval(poll); r(); } }, 300); }); if (!sh.alive) return; }
    const n = W.front, ls = lines(Object.fromEntries(n.items.map(i => [i.id, i.n]))), seen = new Set(); W.setBelt(ls);
    const scan = await new Promise(r => { sh.closed(() => r(0)); const hit = v => { if (seen.has(v)) return; seen.add(v); sfx.scan(); W.scan(v); if (seen.size === ls.length) setTimeout(() => r(1), 450); draw(); }; beltTap = hit; const draw = () => { sh.set(`${talk('歡迎光臨！點櫃台上的商品，或按「掃描」刷條碼。')}<ul class="items">${ls.map((l, i) => `<li>${img(l.id)}<div class="g"><b>${l.name}</b><small>${seen.has(i) ? `每${l.unit} ${l.price} 元` : '還沒掃描'}</small></div><b>${l.n} ${l.unit}</b><button class="btn sm ${seen.has(i) ? 'lite' : 'red'}" data-k="s" data-v="${i}" ${seen.has(i) ? 'disabled' : ''}>${seen.has(i) ? '好了' : '掃描'}</button></li>`).join('')}</ul>`, (k, v) => hit(+v)); }; draw(); }); beltTap = null; if (!scan) return;
    const t = total(ls); let r = await ask(sh, L.qTotal(ls)); if (r.closed) return; let pay = t;
    if (S.level > 1 && t >= 200 && Math.random() < .45) { const c = S.level === 2 ? { min: 200, off: 20 } : { min: 200, rate: 9 }; r = await ask(sh, L.qCoupon(t, c), { head: talk('客人說：我有一張優惠券！', 'me') }); if (r.closed) return; pay = couponPay(c, t); }
    const up = [50, 100, 200, 300, 500, 1000, 1500, 2000].filter(v => v >= pay), paid = S.level === 3 && pay % 10 && Math.random() < .4 ? up[0] + pay % 10 : S.level === 1 ? (pay <= 50 ? 50 : 100) : pick(up.slice(0, 2));
    if (paid > pay) { const c = await tray(sh, { text: `總共 ${pay} 元，客人付了 ${paid} 元。請找零。`, target: paid - pay, exact: true, showSum: S.level === 1, head: talk(`客人說：這裡是 ${paid} 元。`, 'me') }); if (c.closed) return; } else toast('客人付得剛剛好，不用找零。');
    W.setBelt(); W.serve(n); S.served++; S.cash += pay; ls.forEach(l => S.stock[l.id] = Math.max(0, S.stock[l.id] - l.n)); W.refreshStock(); progress('cashier'); hud();
    const a = await choose(sh, `<div class="done"><p>今天服務了</p><p class="n">${S.served} 位客人</p></div>${talk('客人說：謝謝你，算得很仔細！')}<div class="row"><button class="btn" data-k="m">下一位客人</button><button class="btn lite" data-k="q">先休息</button></div>`); if (a !== 'm') { if (sh.alive) close(); return; }
  }
}

// ---------- 路人交談與隨機任務 ----------
const HELP = { add: '我想先算好要付多少錢。', mul: '一次要買好多個，我算不出來。', div: '東西要平分，或算出一份多少錢，怎麼算呢？', change: '我不確定店員找的錢對不對。', budget: '我的錢夠用嗎？可以剩多少？', disc: '這個優惠到底是多少錢？', comp: '兩家賣的價錢不一樣，我該選哪一家？', profit: '我也在開小店，想弄懂這個問題。' };
const CHAT = [() => `今天${{ sun: '天氣真好，走路來的', cloud: '雲好多，不會太熱', rain: '下雨了，我帶了雨傘' }[S.weather]}。你也來買東西嗎？`, () => '我媽媽說，買東西之前要先列清單，才不會買太多。', () => '我存了三個星期的零用錢，今天要買喜歡的點心！', () => '你有看到橘子嗎？牠是店裡的貓，好愛玩逗貓棒。', () => '麻糬超會撿球的，你丟丟看！', () => `噓……我剛剛在${W.nookHint()}，看到一個小小的影子跑過去。`, () => '我每次都帶環保袋，可以重複用好多次。', () => { const p = pick(PRODUCTS); return `${p.name}放在${ZONES[p.zone].name}喔，我剛剛才看到。`; }, () => { const id = pick(Object.keys(S.sale)); return id ? `今天${P[id].name}有特價，你看到了嗎？` : '看到特價的時候，我會先想想自己需不需要。'; }, () => '推車要慢慢推，轉彎的時候要看旁邊有沒有人。', () => '我覺得先看單價再決定買哪一個，比較聰明。', () => '你踢過門口的球嗎？右邊有一個小球門！', () => '有些盆栽看起來渴了，你可以幫忙澆水。', () => '算錯也沒關係，我也常常要算兩次。', () => '我喜歡香蕉，黃黃的皮上有小斑點的時候最甜。', () => '排隊的時候我會先把錢準備好。'];
const JOBS = [
  { w: 4, pt: 3, make() { const k = pick(Object.keys(HELP)); return { say: HELP[k], q: L.gen(k) }; } },
  { w: 2, pt: 2, make: () => ({ say: '我找不到東西，你可以告訴我在哪裡嗎？', q: L.qWhere(ZONES) }) },
  { w: 3, pt: 3, make: () => ({ say: '我不知道帶的錢夠不夠，幫我看看好嗎？', q: L.qEnough() }) },
  { w: 2, pt: 3, make: () => ({ say: '我想選花錢比較少的，可是我不會比。', q: L.qCheaper() }) },
  { w: 3, pt: 5, make() { const p = pick(PRODUCTS.filter(p => S.stock[p.id] >= 5)), n = int(1, S.level === 1 ? 2 : 3); return { say: `可以幫我拿 ${n} ${p.unit}${p.name}嗎？我在這裡等你。`, fetch: { id: p.id, need: n } }; } },
];
const rollJob = () => { let r = Math.random() * JOBS.reduce((a, j) => a + j.w, 0); const j = JOBS.find(j => (r -= j.w) < 0) || JOBS[0]; return { pt: j.pt, ...j.make() }; };
let quest = null, lastChat = null;
const chatLine = () => { let f; do f = pick(CHAT); while (f === lastChat); lastChat = f; return f(); };
/** 點數：集滿 10 點自動換 1 個印章 */
function addPoints(p) { S.points = (S.points || 0) + p; if (S.points >= 10) { S.points -= 10; setTimeout(() => stamp(1, '點數集滿 10 點'), 1500); } toast(`得到 ${p} 點！目前 ${S.points} / 10 點`, 3000); save(); }
function dropQuest() { if (quest) { quest.n.quest = false; W.hold(quest.n, 0); quest = null; } }
async function talk2(n) {
  if (!n || n.st === 'away') return; const sh = open(n.name, 'half'), face = W.face(n), say = (t, extra = '') => `<div class="npc"><img src="${face}" alt=""><div><p>${t}</p></div></div>${extra}`; W.hold(n, 9e3); sh.closed(() => { if (!(quest && quest.n === n)) W.hold(n, 1); }); sfx.pop();
  if (quest?.n === n) {
    const p = P[quest.id]; if (quest.got < quest.need) { const a = await choose(sh, say(`我想要 ${quest.need} ${p.unit}${p.name}，還差 ${quest.need - quest.got} ${p.unit}。`, `<div class="row"><button class="btn grow" data-k="go">帶我去拿</button><button class="btn lite" data-k="no">這次先不幫</button></div>`)); if (a === 'no') { dropQuest(); n.job = false; close(); hud(); } if (a === 'go') { close(); W.goBay(quest.id); } return; }
    const { id, need, pt } = quest; const r = await ask(sh, { ...L.qTotal([{ name: p.name, unit: p.unit, price: salePrice(id), n: need }]), text: '你拿來了！請問這樣要多少元？' }, { head: say('太好了，謝謝你！') }); if (r.closed && !r.solved) return; quest = null; W.thank(n); addPoints(r.solved ? pt : 2); setTimeout(ticket, 3100); progress('help'); if (!r.closed) close(); return;
  }
  if (!n.job) { const chat = () => sh.set(say(chatLine(), `<div class="row"><button class="btn grow" data-k="more">再聊一句</button><button class="btn lite" data-k="bye">再見</button></div><p class="note">${n.name}現在沒有任務。頭上有黃色問號的路人，才有事情要請你幫忙。</p>`), k => { if (k === 'more') { sfx.pop(); chat(); } else close(); }); return chat(); }
  const job = n.task ||= rollJob(), a = await choose(sh, say(job.say, `<div class="row"><button class="btn red grow" data-k="yes">我來幫你（得 ${job.pt} 點）</button><button class="btn lite" data-k="no">等一下再說</button></div><div class="cmp pts"><span>點數</span><div class="meter b"><i style="width:${(S.points || 0) * 10}%"></i></div><span>${S.points || 0} / 10</span></div>`)); if (a === 'no') return close(); if (a !== 'yes') return;
  if (job.fetch) { if (quest) dropQuest(); quest = { n, got: 0, pt: job.pt, ...job.fetch }; n.task = null; n.job = false; n.quest = true; close(); W.hold(n, 9e3); hud(); toast(`跟著紅色箭頭，去拿 ${quest.need} ${P[quest.id].unit}${P[quest.id].name}`, 3600); return; }
  const r = await ask(sh, job.q, { head: say(job.say) }); if (r.closed && !r.solved) return; n.task = null; if (r.solved) { W.thank(n); addPoints(job.pt); setTimeout(ticket, 3100); progress('help'); } else n.job = false; if (!r.closed) close();
}
const help = () => talk2(W.sel?.npc);
function takeQuest() { if (!quest || quest.got >= quest.need) return; quest.got++; S.stock[quest.id]--; W.refreshStock(); W.fly(quest.id); sfx.pop(); navigator.vibrate?.(12); save(); W.reselect(); if (quest.got >= quest.need) toast(`拿好了，送去給${quest.n.name}吧！`, 3000); }
// ---------- 店長 ----------
async function restock(id) {
  const p = P[id], room = 24 - S.stock[id]; if (room < 2) return toast('這一格已經放滿了');
  const sh = open(`補貨：${p.name}`, 'half'), ns = [...new Set((S.level === 1 ? [3, 5, 8] : S.level === 2 ? [5, 8, 9] : [6, 12, 18]).map(n => Math.min(n, room)))], n = +await choose(sh, `<div class="item">${img(id)}<div class="g"><b>現在庫存 ${S.stock[id]} ${p.unit}</b><small class="note"> 成本 ${p.cost} 元，售價 ${S.price[id]} 元</small></div></div><h3>要進多少？</h3><div class="opts">${ns.map(n => `<button class="opt" data-k="n" data-v="${n}">${n} ${p.unit}</button>`).join('')}</div>`); if (!n) return;
  if (n * p.cost > S.cash) return sh.set(talk('店裡的現金不夠付進貨的錢。先賣掉一些商品再來。', 'try'));
  const r = await ask(sh, L.qOrder(p, n, S.level)); if (r.closed && !r.solved) return; S.cash -= n * p.cost; S.stock[id] += n; S.restocked = S.day; W.refreshStock(); save(); toast(`${p.name}補好了`); if (!r.closed) close();
}
const EXPECT = () => [30, 50, 40].map(n => Math.round(n * (S.weather === 'rain' ? .8 : S.weather === 'cloud' ? .9 : 1)));
function office(tab = 'stock') {
  const sh = open('店長辦公桌', 'tall'); let selZ = null; const T = { stock: '庫存與定價', shift: '排班', biz: '營業', look: '賣場佈置' };
  const draw = keep => {
    const y = sh.b.scrollTop, ex = EXPECT(), used = Object.values(S.shifts).flat().reduce((a, b) => a + b, 0); let h = `<div class="tabs">${Object.entries(T).map(([k, t]) => `<button data-k="tab" data-v="${k}" aria-pressed="${k === tab}">${t}</button>`).join('')}</div>`;
    if (tab === 'stock') h += `<p>店裡現金 <b>${nt(S.cash)}</b>。定價太高客人會少買，太低就賺不到錢。</p><button class="btn yel" data-k="auto">請員工把其他商品補到 12 個</button><ul class="items">${PRODUCTS.slice().sort((a, b) => S.stock[a.id] - S.stock[b.id]).map(p => `<li style="flex-wrap:wrap">${img(p.id)}<div class="g"><b>${p.name}</b><small ${S.stock[p.id] < 5 ? 'style="color:var(--red);font-weight:700"' : ''}>庫存 ${S.stock[p.id]}，成本 ${p.cost} 元</small></div><div class="step"><button data-k="pd" data-v="${p.id}" aria-label="降價">−</button><b>${S.price[p.id]}</b><button data-k="pu" data-v="${p.id}" aria-label="漲價">+</button></div><button class="btn sm" data-k="re" data-v="${p.id}">補貨</button></li>`).join('')}</ul>`;
    if (tab === 'shift') h += `<p>每位員工一班可以服務 25 位客人，薪資 160 元，一天最多兩班。</p><div class="shift"><span></span>${PERIODS.map((p, i) => { const c = STAFF.filter(([k]) => S.shifts[k][i]).length * 25; return `<span>${p}<small>預計 ${ex[i]} 位</small><small style="color:${c >= ex[i] ? 'var(--green)' : 'var(--red)'};font-weight:700">可服務 ${c} 位</small></span>`; }).join('')}${STAFF.map(([k, n]) => `<span>${n}</span>${[0, 1, 2].map(i => `<button data-k="sh" data-v="${k}:${i}" aria-pressed="${!!S.shifts[k][i]}">${S.shifts[k][i] ? '上班' : '休息'}</button>`).join('')}`).join('')}</div>${talk(ex.every((e, i) => STAFF.filter(([k]) => S.shifts[k][i]).length * 25 >= e) ? `三個時段都夠人手。目前排了 ${used} 班，還能更省嗎？` : '紅字的時段人手不夠，客人可能等太久就離開。')}`;
    if (tab === 'biz') { const r = S.reports.at(-1); h += S.bizDay === S.day ? `${report(r)}<p class="note">今天已經營業過了。到「任務」結束今天，明天再開店。</p>` : `${talk(['準備好就開店一天。', '客人會看價錢決定買多少，缺貨就買不到。'])}<p>今天${{ sun: '晴天', cloud: '陰天', rain: '下雨' }[S.weather]}，預計 ${ex.reduce((a, b) => a + b)} 位客人。</p><button class="btn red big" data-k="run">開門營業</button>${r ? `<h3>上次的營業結果</h3>${report(r)}` : ''}`; }
    if (tab === 'look') { const dec = [['plants', '盆栽'], ...own('deco').map(r => [r.id, r.name]), ...own('catw').map(r => [r.id, r.name])], fl = [['cream', '奶油格子'], ...own('floor').map(r => [r.id, r.name.replace('地板', '')])]; h += `<div><p class="lab">貨架位置（點兩區就會交換）</p><div class="opts"><button class="opt" data-k="shuf" data-v="1" aria-pressed="${!S.fixed}">每次隨機排列<small>${S.fixed ? '關，位置固定' : '開，每次進遊戲都重排'}</small></button></div><div class="map">${S.layout.map((z, i) => `<button data-k="z" data-v="${i}" aria-pressed="${selZ === i}" style="background:${ZONES[z].color}">${ZONES[z].name}</button>`).join('')}</div><p class="note">最下面一排靠近收銀台。想想看，常買的東西放哪裡，客人比較方便？</p></div><div><p class="lab">地板</p><div class="opts">${fl.map(([k, t]) => `<button class="opt" data-k="floor" data-v="${k}" aria-pressed="${S.floor === k}">${t}</button>`).join('')}</div></div><div><p class="lab">牆面</p><div class="opts">${[['mint', '薄荷綠'], ['peach', '蜜桃橘'], ['sky', '天空藍'], ...own('wall').map(r => [r.id, r.name.replace('牆面', '')])].map(([k, t]) => `<button class="opt" data-k="wall" data-v="${k}" aria-pressed="${S.wall === k}">${t}</button>`).join('')}</div></div><div><p class="lab">裝飾</p><div class="opts">${dec.map(([k, t]) => `<button class="opt" data-k="deco" data-v="${k}" aria-pressed="${!!S.deco[k]}">${t}</button>`).join('')}</div></div>${own('cart').length ? `<div><p class="lab">購物車</p><div class="opts">${[['', '番茄紅'], ...own('cart').map(r => [r.id, r.name.replace('購物車', '')])].map(([k, t]) => `<button class="opt" data-k="cartc" data-v="${k}" aria-pressed="${(S.cartc || '') === k}">${t}</button>`).join('')}</div></div>` : ''}<button class="btn yel" data-k="shop">${I('star')}用印章換更多裝飾</button>`; }
    sh.set(h, (k, v) => {
      if (k === 'tab') { tab = v; return draw(); } if (k === 're') return restock(v); if (k === 'run') return runDay(sh);
      if (k === 'pu' || k === 'pd') { const p = P[v], lo = Math.ceil(p.cost * .8), hi = p.ref * 2; S.price[v] = Math.max(lo, Math.min(hi, S.price[v] + (k === 'pu' ? 1 : -1))); if (S.price[v] < p.cost) toast('售價比成本低，賣越多虧越多喔'); W.drawTags(); }
      if (k === 'auto') { if (S.restocked !== S.day) return toast('先自己補一樣商品，再請員工幫忙其他的'); let c = 0; for (const p of PRODUCTS) { const n = 12 - S.stock[p.id]; if (n > 0 && c + n * p.cost <= S.cash) { c += n * p.cost; S.stock[p.id] += n; } } S.cash -= c; W.refreshStock(); toast(c ? `員工補好貨了，進貨花了 ${c} 元` : '不需要補貨'); }
      if (k === 'sh') { const [a, i] = v.split(':'), s = S.shifts[a]; if (!s[i] && s[0] + s[1] + s[2] >= 2) toast('一天最多上兩班，員工也需要休息'); else s[i] = s[i] ? 0 : 1; }
      if (k === 'z') { if (selZ === null) selZ = +v; else { const l = S.layout; [l[selZ], l[+v]] = [l[+v], l[selZ]]; selZ = null; S.fixed = true; W.build(); toast('貨架改成固定位置了。想要每次隨機，按「每次隨機排列」'); } } if (k === 'shuf') { S.fixed = !S.fixed; if (!S.fixed) st.shuffleShelves(true); selZ = null; W.build(); hud(); } if (k === 'floor' || k === 'wall') { S[k] = v; W.build(); } if (k === 'deco') { S.deco[v] = !S.deco[v]; W.build(); } if (k === 'cartc') { S.cartc = v; W.paintCart(); } if (k === 'shop') return shop();
      sfx.pop(); save(); draw(true);
    }); if (keep) sh.b.scrollTop = y;
  }; draw();
}
const report = r => `<table class="tbl"><tr><td>服務的客人</td><td>${r.served} / ${r.expect} 位</td></tr><tr><td>收入</td><td>${r.rev} 元</td></tr><tr><td>賣出商品的成本</td><td>${r.cost} 元</td></tr><tr><td>員工薪資</td><td>${r.wage} 元</td></tr><tr><td>利潤</td><td><b>${r.known ? r.rev - r.cost - r.wage + ' 元' : '？'}</b></td></tr></table>${r.miss.length ? `<p class="note">缺貨讓客人失望的商品：${r.miss.map(i => P[i].name).join('、')}</p>` : ''}`;
async function runDay(sh) {
  const ex = EXPECT(), cap = [0, 1, 2].map(i => STAFF.filter(([k]) => S.shifts[k][i]).length * 25), served = ex.reduce((a, e, i) => a + Math.min(e, cap[i]), 0), expect = ex.reduce((a, b) => a + b), n = cap.reduce((a, b) => a + b) / 25; let rev = 0, cost = 0; const miss = [], sold = [];
  if (!served) return toast('還沒有人上班，先去排班吧');
  for (const p of PRODUCTS) { const want = Math.round(int(3, 7) * (p.ref < 50 ? 1.3 : .8) * (p.ref / salePrice(p.id)) ** 1.6 * served / 115), k = Math.min(want, S.stock[p.id]); if (want > k + 1) miss.push(p.id); S.stock[p.id] -= k; rev += k * salePrice(p.id); cost += k * p.cost; if (k) sold.push([p, k]); }
  const r = { day: S.day, served, expect, rev, cost, wage: n * 160, miss: miss.slice(0, 5), known: false }; S.cash += rev - r.wage; S.reports = [...S.reports, r].slice(-10); S.bizDay = S.day; W.refreshStock(); save();
  let a;
  if (S.level === 1) { const [p] = sold.find(([p]) => S.price[p.id] > p.cost && p.ref < 60) || [P.cola]; a = await ask(sh, { ...L.qProfit(S.price[p.id], p.cost), text: `賣出一${p.unit}${p.name}收入 ${S.price[p.id]} 元，成本 ${p.cost} 元。賺了多少元？` }); }
  else { a = await ask(sh, L.qWage(n, 160), { head: '<h3>今天打烊了，來算帳吧</h3>' }); if (!a.closed) a = await ask(sh, S.level === 3 ? L.qProfit(rev, cost, r.wage) : L.qProfit(rev, cost), { head: report(r) }); }
  r.known = a.solved; if (S.restocked === S.day) progress('manage'); else toast('營業完成！記得也要補貨，任務才算完成'); save(); if (a.closed) return;
  const profit = rev - cost - r.wage; sh.set(`<h3>第 ${S.day} 天營業結果</h3>${report(r)}${talk(profit < 0 ? ['今天的支出比收入多，這就是虧損。', '可以檢查：是不是排了太多班？有沒有商品賣得比成本還低？'] : miss.length > 3 ? ['有好幾樣商品缺貨了，客人想買卻買不到。', '明天開店前先補貨，再比較看看結果。'] : ['明天試著只改變一件事，例如調整一種商品的價錢，看看結果有什麼不同。'])}<button class="btn" data-k="b">回到辦公桌</button>`, () => office('stock'));
}

// ---------- 廚房 ----------
const dish = id => DISHES.find(d => d.look === id), dishPic = id => giftPic['dish_' + id] ||= W.giftThumb(dish(id));
async function kitchen() {
  const sh = open('我的廚房', 'tall'), can = r => !missing(r).length, have = Object.entries(S.pantry).filter(([, n]) => n), made = RECIPES.filter(r => S.cooked[r.id]).length;
  const p = choose(sh, `<div class="cmp pts"><span>料理成就</span><div class="meter b"><i style="width:${made / RECIPES.length * 100}%"></i></div><span>${made} / ${RECIPES.length}</span></div>${have.length ? `<div><p class="lab">冰箱裡的食材</p><div class="row">${have.map(([id, n]) => `<span class="item">${img(id)}${P[id].name} ${n}</span>`).join('')}</div></div>` : talk('選一道想做的料理，我帶你去貨架拿食材，再回來一起做！')}<ul class="items dishes">${RECIPES.map(r => { const now = S.cook === r.id, ok = can(r); return `<li><img alt="" data-gift="dish_${r.id}" ${giftPic['dish_' + r.id] ? `src="${giftPic['dish_' + r.id]}"` : ''}><div class="g"><b>${r.name}</b><small>${Object.entries(r.need).map(([i, n]) => `${P[i].name} ${Math.min(n, S.pantry[i] || 0)}/${n}`).join('、')}</small><small>${S.cooked[r.id] ? `做過 ${S.cooked[r.id]} 次，得 3 點` : '第一次做：5 點和 1 個印章'}</small></div><button class="btn sm ${ok ? 'red' : now ? 'yel' : ''}" data-k="r" data-v="${r.id}">${ok ? '開始做' : now ? '去拿食材' : '選這道'}</button></li>`; }).join('')}</ul>${S.cook ? '<button class="btn lite" data-k="r" data-v="stop">先不做料理任務</button>' : ''}<p class="note">選了料理任務，食材由超市的料理教室提供，不用花錢。</p>`);
  pics(sh, '[data-gift]', i => DISHES.find(r => r.id === i.dataset.gift)); const id = await p; if (!id) return; if (id === 'stop') { S.cook = null; save(); hud(); close(); return; }
  const r = RECIPES.find(r => r.id === id); if (!can(r)) { if (quest) dropQuest(); S.cook = id; if (S.role === 'cashier') { S.role = 'customer'; enter(); } else close(); for (const [i, n] of missing(r)) if (S.stock[i] < n) S.stock[i] = n + 4; W.refreshStock(); save(); hud(); return toast(`料理任務：${r.name}！跟著紅色箭頭去拿食材`, 3800); }
  sh.title(r.name); const a = await ask(sh, L.qServings(r.per, r.name, P[r.per[0]].name, S.level), { head: '<p class="note">第一步：算好份量</p>' }); if (a.closed) return;
  const order = r.steps.map((s, i) => i).sort(() => Math.random() - .5); let k = 0;
  const ok = await new Promise(res => { sh.closed(() => res(0)); const draw = m => sh.set(`<p class="note">第二步：照順序點選步驟</p><h3>${k < 4 ? `第 ${k + 1} 個步驟是什麼？` : '完成了！'}</h3><div class="opts" style="grid-template-columns:1fr">${order.map(i => `<button class="opt" data-k="s" data-v="${i}" aria-pressed="${i < k}" ${i < k ? 'disabled' : ''}>${i < k ? `${i + 1}. ` : ''}${r.steps[i]}</button>`).join('')}</div>${m || ''}`, (x, v) => { if (+v === k) { k++; sfx.pop(); draw(); if (k === 4) setTimeout(() => res(1), 500); } else { sfx.try(); draw(talk('先想想看：做這一步之前，要先完成什麼？', 'try')); } }); draw(); }); if (!ok) return;
  for (const [i, n] of Object.entries(r.need)) S.pantry[i] -= n; const first = !S.cooked[r.id]; S.cooked[r.id] = (S.cooked[r.id] || 0) + 1; if (S.cook === r.id) S.cook = null; save(); close(); hud(); showDish(r, first);
}
/** 上菜畫面：主角端著剛做好的料理，可以存成圖片給家人看 */
function showDish(r, first) {
  document.querySelector('.serve')?.remove(); const made = RECIPES.filter(r => S.cooked[r.id]).length, pic = W.giftThumb({ kind: 'chef', look: r.id }), big = dishPic(r.id), t = ['小學徒', '見習廚師', '小廚師', '料理高手', '小小主廚'][Math.min(4, Math.floor(made / 2))];
  const d = document.createElement('div'); d.className = 'serve'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', `${r.name}完成了`); d.innerHTML = `<div class="plate">${RAYS}<p class="tt">我做出來了！</p><div class="pp"><img class="me" alt="端著料理的主角" src="${pic}"><img class="food" alt="${r.name}" src="${big}"></div><h2>${r.name}</h2><p class="rk">${I('star')}${t}　已完成 ${made} / ${RECIPES.length} 道</p><div class="row"><button class="btn yel grow" data-k="save">存成圖片</button><button class="btn grow" data-k="more">再做一道</button><button class="btn lite" data-k="x">完成</button></div><p class="note">在家做料理時，刀子、爐火和烤箱都要請大人幫忙。</p></div>`;
  document.body.append(d); W.mode('panel'); W.cheer(); sfx.chest(); navigator.vibrate?.([30, 40, 60]); const boom = n => d.isConnected && spray(innerWidth / 2, innerHeight * .34, n, { speed: 1.3, up: .7, star: .5 }); setTimeout(boom, 250, 150); setTimeout(boom, 1300, 80); setTimeout(boom, 2300, 80); d.querySelector('[data-k=x]').focus({ preventScroll: true });
  const end = () => { d.remove(); W.mode('play'); addPoints(first ? 5 : 3); progress('cook'); if (first) setTimeout(() => stamp(1, `第一次做出${r.name}`), 1600); }; let over = false; const fin = () => { if (!over) { over = true; end(); } };
  d.onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k === 'x') fin(); if (k === 'more') { fin(); kitchen(); } if (k === 'save') saveCard(r, t, made, pic, big); }; d.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') fin(); };
}
/** 成就卡只在裝置上產生，不含姓名，也不會上傳 */
async function saveCard(r, t, made, pic, big) {
  const load = u => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = u; }), [a, b] = await Promise.all([load(pic), load(big)]), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1080; c.height = 1350;
  x.fillStyle = '#ffc93c'; x.fillRect(0, 0, 1080, 1350); x.save(); x.translate(540, 610); x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 14; i++) { x.rotate(Math.PI / 7); x.beginPath(); x.moveTo(0, 0); x.lineTo(-90, -1200); x.lineTo(90, -1200); x.fill(); } x.restore(); x.fillStyle = '#fffaf0'; x.beginPath(); x.roundRect(60, 60, 960, 1230, 70); x.fill(); x.lineWidth = 14; x.strokeStyle = '#0d6b5c'; x.stroke();
  const f = getComputedStyle(document.body).fontFamily; x.textAlign = 'center'; x.fillStyle = '#e2442f'; x.font = `900 84px ${f}`; x.fillText('我做出來了！', 540, 190); x.drawImage(a, 130, 215, 820, 820); x.save(); x.beginPath(); x.arc(815, 385, 135, 0, 7); x.fillStyle = '#d9f0e4'; x.fill(); x.lineWidth = 10; x.strokeStyle = '#0d6b5c'; x.stroke(); x.clip(); x.drawImage(b, 685, 255, 260, 260); x.restore(); x.fillStyle = '#0d6b5c'; x.font = `900 104px ${f}`; x.fillText(r.name, 540, 1110); x.fillStyle = '#5b6b64'; x.font = `700 46px ${f}`; x.fillText(`${t}　完成 ${made} / ${RECIPES.length} 道料理`, 540, 1190); x.font = `700 34px ${f}`; x.fillText('小小超市 Little Supermarket', 540, 1250);
  const blob = await new Promise(res => c.toBlob(res, 'image/png')), file = new File([blob], `小小超市_${r.name}.png`, { type: 'image/png' });
  if (coarse() && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = file.name; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 9e3); toast('圖片做好了，在下載資料夾裡');
}

// ---------- 打掃工作：用勞動賺現金 ----------
const WAGE = 5;
function cleanJob() {
  const n = int(3, S.level + 3), pay = pick(S.level === 1 ? [5, 10] : S.level === 2 ? [8, 10, 12, 15] : [12, 15, 18, 25]), sh = open('打掃超市', 'half');
  choose(sh, `${talk([`店裡有 ${n} 個地方髒了，請你幫忙打掃。`, `每打掃好 1 個地方，工資 ${pay} 元。全部做完再一起算工資。`])}<div class="row"><button class="btn red grow" data-k="y">開始打掃</button><button class="btn lite" data-k="n">先不要</button></div>`).then(a => {
    if (a !== 'y') { if (a) close(); return; } if (quest) dropQuest(); if (S.role === 'cashier') { S.role = 'customer'; enter(); } else close(); const k = W.mess(n); S.shift = { n: Math.min(n, k), pay, done: 0 }; save(); hud(); toast('拿起拖把，跟著紅色箭頭去打掃吧！', 3400);
  });
}
async function swept(name) {
  S.cleaned = (S.cleaned || 0) + 1; sfx.star(); progress('clean'); W.reselect(); const j = S.shift; if (!j) { S.wallet += WAGE; sfx.coin(); save(); hud(); return toast(`${name}清乾淨了！賺到 ${WAGE} 元`); }
  j.done++; save(); hud(); if (j.done < j.n) return toast(`${name}清乾淨了！還有 ${j.n - j.done} 個地方`); payday();
}
async function payday() {
  const { done: n, pay } = S.shift, sum = n * pay, sh = open('領工資', 'half'); S.shift = null; S.wallet += sum; save(); // 先入帳，算錯或關掉視窗也不會少拿
  const r = await ask(sh, { skill: 'mul', kind: 'num', text: `你打掃了 ${n} 個地方，每個地方工資 ${pay} 元。一共賺到多少元？`, ans: sum, unit: '元', ask: '每個地方的工資都一樣，有幾個地方就有幾份工資。', hints: [`把 ${pay} 元加 ${n} 次，會是多少？`, `可以用乘法：每份 ${pay} 元，有 ${n} 份。`, `算式是 ${pay} × ${n}。`], traps: [], ex: '像這樣想：每個地方 6 元，打掃 4 個地方，是 6 × 4 = 24 元。', ok: '工作的報酬可以用「每份工資 × 份數」算出來。', ext: `如果想賺到 ${sum * 2} 元，要打掃幾個地方？` }, { head: talk('地板亮晶晶，辛苦了！') });
  if (!r.closed) close(); sfx.coin(); W.cheer(); hud(); toast(`打掃工資 ${sum} 元，已經放進錢包！`, 3600); ticket();
}

// ---------- 背包 ----------
function bag() {
  const sh = open('我的背包', 'wide tall'), sec = (t, n, h) => `<h3>${t}<small>${n}</small></h3>${h}`, cell = (r, off) => `<div class="${off ? 'gone' : ''}"><img alt="" data-gift="${r.id}" ${giftPic[r.id] ? `src="${giftPic[r.id]}"` : ''}><b>${off ? '？' : r.name}</b></div>`, none = t => `<p class="note">${t}</p>`, food = Object.entries(S.pantry).filter(([, n]) => n > 0), dolls = DOLLS.filter(r => S.dolls.includes(r.id)), gifts = REWARDS.filter(r => S.claimed.includes(r.id));
  sh.set(`<div class="purses">${[['現金', nt(S.wallet)], ['撲滿', nt(S.bank)], ['點數', `${S.points || 0} / 10`], ['印章', avail()], ['玩偶券', S.tickets || 0], ['優惠券', S.coupons.length]].map(([t, v]) => `<div><span>${t}</span><b>${v}</b></div>`).join('')}</div>
    ${sec('玩偶', `${dolls.length} / 30`, dolls.length ? `<div class="shop bagg">${dolls.map(r => cell(r)).join('')}</div>` : none('還沒有玩偶。完成一個任務就能換一個。'))}<button class="btn sm" data-k="doll">去換玩偶</button>
    ${sec('兌換的禮物', `${gifts.length} / ${REWARDS.length}`, gifts.length ? `<div class="shop bagg">${gifts.map(r => cell(r)).join('')}</div>` : none('用印章換到的帽子、寵物和裝飾會放在這裡。'))}<button class="btn sm" data-k="gift">去換禮物</button>
    ${sec('我做過的料理', `${DISHES.filter(d => S.cooked[d.look]).length} / ${DISHES.length}`, `<div class="shop bagg">${DISHES.map(d => cell(d, !S.cooked[d.look])).join('')}</div>`)}
    ${sec('找到的小動物', `${HID.filter(k => S.found[k]).length} / 6`, `<div class="row">${HID.map(k => `<span class="item">${S.found[k] ? BEAST[k].name : '？？？'}</span>`).join('')}</div>`)}
    ${sec('食材', `${food.reduce((a, [, n]) => a + n, 0)} 份`, food.length ? `<div class="row">${food.map(([id, n]) => `<span class="item">${img(id)}${P[id].name} ${n}</span>`).join('')}</div>` : none('結帳買回來的食材會放在這裡，可以拿去廚房做料理。'))}${S.coupons.length ? sec('優惠券', `${S.coupons.length} 張`, `<div class="row">${S.coupons.map(c => `<span class="saletag">${couponText(c)}</span>`).join('')}</div>`) : ''}`, k => { if (k === 'doll') shop('doll'); if (k === 'gift') shop(); });
  pics(sh, '[data-gift]', i => [...DOLLS, ...REWARDS, ...DISHES].find(r => r.id === i.dataset.gift));
}

// ---------- 每日任務、集章、撲滿 ----------
function tasks() {
  const sh = open('每日任務與集章', 'tall'), draw = () => {
    const page = Math.floor(S.stamps / 10) * 10, G = GOALS[S.goal];
    sh.set(`<h3>第 ${S.day} 天的任務</h3><ul class="items">${S.tasks.map(t => `<li><span style="color:${t.done ? 'var(--green)' : 'var(--line)'};font-size:24px">${I(t.done ? 'check' : 'star')}</span><div class="g"><b>${tName(t)}</b><small>${t.done ? '完成了' : `${Math.min(t.p, tNeed(t))} / ${tNeed(t)}${TASKS[t.id].role && TASKS[t.id].role !== S.role ? `，要切換成${ROLES[TASKS[t.id].role].name}` : ''}`}</small></div>${t.done ? '' : `<button class="btn sm" data-k="go" data-v="${t.id}">前往</button>`}</li>`).join('')}</ul><h3>想做就做的任務</h3><div class="opts two"><button class="opt" data-k="go" data-v="cook">${I('pot')}料理任務<small>完成得 3 到 5 點</small></button><button class="opt" data-k="go" data-v="clean">${I('broom')}打掃超市<small>用勞動賺現金</small></button></div><button class="btn" data-k="doll">${I('heart')}玩偶兌換（有 ${S.tickets || 0} 張券，已收集 ${S.dolls.length} / 30）</button><button class="btn yel" data-k="end">結束今天，存錢</button>
      <h3>點數</h3><div class="cmp pts"><span>路人任務</span><div class="meter b"><i style="width:${(S.points || 0) * 10}%"></i></div><span>${S.points || 0} / 10</span></div><p class="note">完成路人的任務可以得到點數，集滿 10 點自動換 1 個印章。</p><h3>集章卡</h3><div class="stamps">${Array.from({ length: 10 }, (_, i) => `<i class="${page + i < S.stamps ? 'on' : ''}">${page + i < S.stamps ? I('star') : page + i + 1}</i>`).join('')}</div><button class="btn red big" data-k="shop">${I('star')}用 ${avail()} 個印章兌換裝飾品</button><p class="note">一共集了 ${S.stamps} 個，用掉 ${S.spent || 0} 個。已經換到 ${S.claimed.length} / ${REWARDS.length} 種。</p>
      <h3>撲滿</h3><p>已經存了 <b>${nt(S.bank)}</b>，目標是${G.name}（${nt(G.cost)}）。</p><div class="meter"><i style="width:${Math.min(100, S.bank / G.cost * 100)}%"></i></div><div class="opts two">${GOALS.map((g, i) => `<button class="opt" data-k="goal" data-v="${i}" aria-pressed="${i === S.goal}">${g.name}<small>${nt(g.cost)}</small></button>`).join('')}</div>${S.coupons.length ? `<h3>我的優惠券</h3><div class="row">${S.coupons.map(c => `<span class="saletag">${couponText(c)}</span>`).join('')}</div>` : ''}`, async (k, v) => {
        if (k === 'shop') return shop();
        if (k === 'goal') { S.goal = +v; save(); draw(); } if (k === 'end') endDay();
        if (k === 'doll') return shop('doll'); if (k === 'go') { if (v === 'quiz') return practice(); const tip = { pet: '店貓橘子和店狗麻糬會到處走，點牠們就能摸', water: '走到盆栽旁邊，按「澆水」', goal: '門口有皮球，往右邊的小球門踢', star: '小地圖上的星星就是藏的地方，走過去就能撿', find: '店裡四個角落各躲著一隻小動物，去找找看' }[v]; if (tip) { close(); return toast(tip, 4200); } if (v === 'cook') { close(); return kitchen(); } if (v === 'clean') return S.shift ? close() : cleanJob(); if (v === 'help') { if (S.role === 'cashier') { S.role = 'customer'; save(); enter(); } else close(); return toast('找頭上有黃色問號的路人，點他就能交談', 4000); } const role = TASKS[v].role; if (role && S.role !== role) { S.role = role; save(); enter(); } else close(); toast({ help: '找頭上有黃色問號的客人，走過去幫忙', list: '看左上角的清單，點商品就會帶你過去', cashier: '客人走到櫃台後，按「開始收銀」', manage: '先補貨，再到辦公桌的「營業」開店' }[v], 4000); if (v === 'manage') office('stock'); }
      });
  }; draw();
}
const SHOP = { doll: '玩偶', all: '全部', deco: '店面裝飾', floor: '地板牆面', acc: '個人配件', pet: '寵物', cart: '購物車和店貓' };
function shop(tab = 'all') {
  const sh = open('兌換禮物', 'wide tall'), inTab = r => tab === 'doll' ? r.kind === 'doll' : tab === 'all' || r.kind === tab || (tab === 'floor' && r.kind === 'wall') || (tab === 'acc' && r.kind === 'hat') || (tab === 'cart' && r.kind === 'catw');
  const doll = () => tab === 'doll', has = r => r.kind === 'doll' ? S.dolls.includes(r.id) : S.claimed.includes(r.id);
  const draw = keep => { const y = sh.b.scrollTop; sh.set(`<div class="purse"><span>${doll() ? `玩偶兌換券　已收集 ${S.dolls.length} / 30` : '可以用的印章'}</span><b>${doll() ? `${I('heart')}${S.tickets || 0}` : I('star') + avail()}</b></div><div class="tabs">${Object.entries(SHOP).map(([k, t]) => `<button data-k="tab" data-v="${k}" aria-pressed="${k === tab}">${t}</button>`).join('')}</div><div class="shop">${(doll() ? DOLLS : REWARDS).filter(inTab).map(r => { if (r.kind === 'doll') { const c = has(r), ok = S.tickets > 0; return `<button data-k="get" data-v="${r.id}" class="${c ? 'gone' : ok ? 'ok' : ''}"><img alt="" data-gift="${r.id}" ${giftPic[r.id] ? `src="${giftPic[r.id]}"` : ''}><b>${r.name}</b><small>${c ? `${I('check')}已兌換` : ok ? '可以兌換' : '1 張券'}</small></button>`; } const c = S.claimed.includes(r.id), ok = avail() >= r.n; return `<button data-k="get" data-v="${r.id}" class="${c ? 'own' : ok ? 'ok' : ''}"><img alt="" data-gift="${r.id}" ${giftPic[r.id] ? `src="${giftPic[r.id]}"` : ''}><b>${r.name}</b><small>${c ? `${I('check')}已擁有` : `${I('star')}${r.n} 個${ok ? '' : `，還差 ${r.n - avail()}`}`}</small></button>`; }).join('')}</div><p class="note">${doll() ? '每完成一個任務（今天的任務或路人的任務）就得到 1 張券，1 張換 1 個玩偶。灰色的是已經兌換過的。</p><p class="note" hidden>' : ''}印章來自每日任務、答題寶箱、澆水和幫助客人。換過的裝飾可以到「店務，賣場佈置」或「換造型」打開和關掉。</p>`, (k, v) => { if (k === 'tab') { tab = v; draw(); } if (k === 'get') doll() ? pickDoll(DOLLS.find(r => r.id === v)) : pickGift(REWARDS.find(r => r.id === v)); }); if (keep) sh.b.scrollTop = y; pics(sh, '[data-gift]', i => [...DOLLS, ...REWARDS, ...DISHES].find(r => r.id === i.dataset.gift)); };
  const pickDoll = r => {
    const pic = giftPic[r.id] ||= W.giftThumb(r); if (has(r)) return sh.set(`<div class="done"><img class="giftbig" alt="" src="${pic}"><p class="big">${r.name}</p><p class="note">你已經兌換過了，是你的收藏。</p></div><div class="row"><button class="btn grow" data-k="b">回到玩偶列表</button></div>`, () => draw());
    if (!(S.tickets > 0)) return toast('還沒有兌換券，先完成一個任務吧！頭上有黃色問號的路人正需要幫忙', 3800);
    sh.set(`<div class="done"><img class="giftbig" alt="" src="${pic}"><p class="big">用 1 張券換「${r.name}」嗎？</p><p class="note">你有 ${S.tickets} 張，換完剩下 ${S.tickets - 1} 張。</p></div><div class="row"><button class="btn red grow" data-k="y">確定兌換</button><button class="btn lite" data-k="n">再想想</button></div>`, k => {
      if (k === 'n') return draw(); S.tickets--; S.dolls.push(r.id); save(); sfx.chest(); W.cheer(); const [x, y] = center(); spray(x, y, 130, { star: .5 });
      sh.set(`<div class="done"><img class="giftbig hop" alt="" src="${pic}"><p class="big">${r.name}是你的了！</p><p class="note">已收集 ${S.dolls.length} / 30 種，還有 ${S.tickets} 張券。</p></div><div class="row"><button class="btn grow" data-k="b">回到玩偶列表</button></div>`, () => draw());
    });
  };
  const pickGift = r => {
    if (S.claimed.includes(r.id)) return toast(`${r.name}已經是你的了`); const left = avail() - r.n; if (left < 0) return toast(`還差 ${-left} 個印章，再完成幾個任務就能換了`);
    sh.set(`<div class="done"><img class="giftbig" alt="" src="${giftPic[r.id] ||= W.giftThumb(r)}"><p class="big">用 ${r.n} 個印章換「${r.name}」嗎？</p><p class="note">你有 ${avail()} 個，換完剩下 ${left} 個。想想看，這是你最想要的嗎？</p></div><div class="row"><button class="btn red grow" data-k="y">確定兌換</button><button class="btn lite" data-k="n">再想想</button></div>`, k => {
      if (k === 'n') return draw(); S.spent = (S.spent || 0) + r.n; S.claimed.push(r.id);
      applyGift(r);
      sfx.stamp(); W.cheer(); save(); const [x, y] = center(); spray(x, y, 110, { star: .5 }); fxAdd(`${RAYS}<div class="badge"><b>換到了！</b></div>`, 'pop good', 1250).style.cssText = `left:${x}px;top:${y}px`; const see = r.kind === 'deco' || r.kind === 'catw';
      sh.set(`<div class="done"><img class="giftbig" alt="" src="${giftPic[r.id]}"><p class="big">「${r.name}」是你的了！</p><p class="note">還有 ${avail()} 個印章。</p></div><div class="row">${see ? '<button class="btn grow" data-k="see">走過去看看</button>' : ''}<button class="btn lite" data-k="more">再看看其他的</button></div>`, k => { if (k === 'more') return draw(); close(); W.lookAt(r.id); });
    });
  }; draw();
}
async function endDay() {
  const sh = open('今天辛苦了', 'half'), max = S.wallet, G = GOALS[S.goal]; let v = Math.floor(max / 20) * 10;
  if (max > 0) {
    const go = await new Promise(r => { sh.closed(() => r(0)); sh.set(`<h3>錢包剩下 ${max} 元</h3><p>要存多少進撲滿？留下來的明天可以用。</p><input type="range" id="sv" min="0" max="${max}" step="${max >= 10 ? 5 : 1}" value="${v}" aria-label="存入金額"><div class="kpis"><div><span>存進撲滿</span><b id="s1"></b></div><div><span>留在錢包</span><b>？</b></div></div><button class="btn" data-k="ok">就這樣分配</button>`, () => r(1)); const i = sh.b.querySelector('#sv'), up = () => sh.b.querySelector('#s1').textContent = (v = +i.value) + ' 元'; i.oninput = up; up(); }); if (!go) return;
    if (v) { const r = await ask(sh, L.qRemain(max, v, `有 ${max} 元，存進撲滿 ${v} 元。錢包還剩多少元？`)); if (r.closed) return; S.wallet -= v; S.bank += v; save(); }
  }
  const hit = S.bank >= G.cost; if (hit) { S.bank -= G.cost; S.goal = (S.goal + 1) % GOALS.length; stamp(1, `存到${G.name}了`); }
  const d = S.tasks.filter(t => t.done).length, a = await choose(sh, `<div class="done"><p>第 ${S.day} 天完成</p><p class="n">${d} / 3 個任務</p></div>${talk(hit ? `你用自己存的錢，實現了「${G.name}」的目標！` : [`撲滿現在有 ${S.bank} 元。`, `算算看，離${G.name}的 ${G.cost} 元還差多少？`])}<button class="btn big" data-k="n">迎接第 ${S.day + 1} 天</button>`);
  if (!a) return; dropQuest(); S.shift = null; st.newDay(); W.build(); W.drawTags(); W.refreshStock(); W.refreshCart(); W.weather(); close(); toast(`第 ${S.day} 天開始，今日預算 ${S.list.budget} 元`, 3600);
}

// ---------- 學習助理「算算」 ----------
function tutorSheet() {
  const sh = open('學習助理 算算', 'tall'), log = [talk(['嗨！想問什麼都可以，例如「什麼是打折」。', '我會陪你想，但不會直接說答案。'])];
  const quick = ['什麼是預算？', '怎麼算找零？', S.level > 1 ? '打 8 折是什麼意思？' : '特價是什麼？', '利潤是什麼？', '我不會，好難'];
  const draw = () => { sh.set(`<button class="btn yel big" data-k="prac">${I('star')}數學練習</button><div class="chat">${log.join('')}</div><div class="helps">${quick.map(q => `<button class="btn sm lite" data-k="q" data-v="${q}">${q}</button>`).join('')}</div><form class="say"><input id="msg" maxlength="60" placeholder="打字問算算" autocomplete="off" aria-label="問題"><button class="btn">送出</button></form><p class="note">本機教材示範模式：回答來自遊戲內建教材，不連線、不傳送你輸入的內容，也不會記下來。</p>`, (k, v) => k === 'prac' ? practice() : say(v)); sh.b.onsubmit = e => { e.preventDefault(); const v = sh.b.querySelector('#msg').value.trim(); if (v) say(v); }; };
  const say = t => { const a = L.tutor(trIn(t)); log.push(talk(esc(t), 'me'), talk(a)); while (log.length > 9) log.shift(); draw(); sh.b.querySelector('.chat').lastElementChild.scrollIntoView({ block: 'center' }); if (S.set.voice) speak([].concat(a).join('。')); }; draw();
}
async function practice() {
  const sh = open('數學練習', 'tall'), w = S.wrong.length, v = await choose(sh, `<p>選一種題型，一次 5 題。</p>${w ? `<button class="btn red" data-k="k" data-v="wrong">複習錯題本（${w} 種）</button>` : ''}<button class="btn" data-k="k" data-v="mix">綜合練習</button><div class="opts two">${Object.entries(L.SKILLS).map(([k, s]) => `<button class="opt" data-k="k" data-v="${k}">${s.name}<small>${L.status(S.log[k])}</small></button>`).join('')}</div>`); if (!v) return;
  const ks = Object.keys(L.SKILLS), bag = ks.slice().sort(() => Math.random() - .5), qs = v === 'wrong' ? S.wrong.slice(0, 5).map(w => L.gen(w.skill, w.level)) : Array.from({ length: 5 }, (_, i) => L.gen(v === 'mix' ? bag[i] : v)); let ok = 0;
  for (let i = 0; i < qs.length; i++) { const r = await ask(sh, qs[i], { head: `<p class="note">第 ${i + 1} 題，共 ${qs.length} 題</p><div class="meter b"><i style="width:${i / qs.length * 100}%"></i></div>` }); if (r.solved) { ok++; if (v === 'wrong') { const j = S.wrong.findIndex(w => w.skill === qs[i].skill && w.level === qs[i].level); if (j >= 0) S.wrong.splice(j, 1); } progress('quiz'); } if (r.closed) return; }
  sh.set(`<div class="done"><p>練習完成</p><p class="n">解出 ${ok} / ${qs.length} 題</p></div>${talk(ok === qs.length ? '每一題你都自己想出來了。可以試試別種題型！' : '還沒解出來的題型放在錯題本，休息一下再回來挑戰。')}<div class="row"><button class="btn" data-k="m">再練一次</button><button class="btn lite" data-k="q">回到超市</button></div>`, k => k === 'm' ? practice() : close());
}
async function test(which) {
  const nm = which === 'pre' ? '前測' : '後測', lv = which === 'post' ? S.tests.pre.level : S.level, sh = open(nm, 'tall'), qs = L.testForm(lv), res = {};
  for (let i = 0; i < qs.length; i++) { const r = await ask(sh, qs[i], { test: true, head: `<p class="note">${nm}第 ${i + 1} 題，共 ${qs.length} 題。照自己的想法作答就好，這裡不用計算機。</p><div class="meter b"><i style="width:${i / qs.length * 100}%"></i></div>` }); if (r.closed) return toast(`${nm}還沒做完，可以到「成效」重新開始`, 3500); res[qs[i].skill] = r.solved ? 1 : 0; sfx.pop(); }
  const d = new Date(); S.tests[which] = { level: lv, res, score: Object.values(res).reduce((a, b) => a + b), date: `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}` }; if (which === 'pre') S.tests.post = null; save(); const weak = Object.keys(res).filter(k => !res[k]);
  sh.set(`${talk([`${nm}完成，謝謝你認真想每一題！`, weak.length ? `接下來可以多練習：${weak.slice(0, 3).map(k => L.SKILLS[k].name).join('、')}。` : '八種題型你都掌握了，可以挑戰更難的程度。'])}<div class="row"><button class="btn" data-k="g">回到超市</button><button class="btn lite" data-k="r">看學習成效</button></div>`, k => k === 'r' ? reportSheet() : close());
}

// ---------- 學習成效 ----------
const pct = (a, b) => b ? Math.round(a / b * 100) : null, P100 = v => v === null ? '－' : v + '%';
function reportSheet(tab = 'me') {
  const sh = open('學習成效', 'wide tall'), g = Object.values(S.log), sum = k => g.reduce((a, b) => a + b[k], 0), { pre, post } = S.tests, a = pre && pct(pre.score, 8), b = post && pct(post.score, 8), gain = pre && post ? (a === 100 ? null : Math.round((b - a) / (100 - a) * 100)) : null;
  const draw = () => sh.set(`<div class="tabs"><button data-k="tab" data-v="me" aria-pressed="${tab === 'me'}">學習紀錄</button><button data-k="tab" data-v="teach" aria-pressed="${tab === 'teach'}">給老師和家長</button></div>${tab === 'me' ? `
    <div class="kpis"><div><b>${P100(pct(sum('right'), sum('tries')))}</b><span>正確率</span></div><div><b>${P100(pct(sum('first'), sum('q')))}</b><span>首次答對率</span></div><div><b>${P100(pct(S.tasksDone, S.tasksOffered))}</b><span>任務完成率</span></div><div><b>${sum('hints')}</b><span>使用提示次數</span></div><div><b>${g.reduce((a, b) => a + (b.calc || 0), 0)}</b><span>用計算機的題數</span></div></div>
    <h3>前測與後測</h3>${pre ? `<div class="cmp"><span>前測</span><div class="meter b"><i style="width:${a}%"></i></div><span>${a}%</span>${post ? `<span>後測</span><div class="meter"><i style="width:${b}%"></i></div><span>${b}%</span>` : ''}</div><p class="note">${LEVELS[pre.level].name}題本，前測 ${pre.date}${post ? `，後測 ${post.date}。進步 ${b - a} 個百分點${gain === null ? '' : `，標準化進步量 ${gain}%`}` : '。練習幾天後再做後測，題型相同、數字隨機。'}</p>` : '<p>還沒有做前測。一共 8 題，每種題型一題。</p>'}<div class="row"><button class="btn sm" data-k="pre">${pre ? '重做前測' : '開始前測'}</button>${pre ? `<button class="btn sm yel" data-k="post">${post ? '重做後測' : '開始後測'}</button>` : ''}</div>
    <h3>各題型</h3><div class="scroll"><table class="tbl" style="min-width:620px"><tr><th>題型</th><th>作答</th><th>正確</th><th>錯誤</th><th>提示</th><th>計算機</th><th>首次答對</th><th>狀態</th></tr>${Object.entries(L.SKILLS).map(([k, s]) => { const x = S.log[k]; return `<tr><td>${s.name}</td><td>${x.tries}</td><td>${x.right}</td><td>${x.wrong}</td><td>${x.hints}</td><td>${x.calc || 0}</td><td>${P100(pct(x.first, x.q))}</td><td>${L.status(x)}</td></tr>`; }).join('')}</table></div><p class="note">遊戲金錢和印章數量不列入學習表現。</p><button class="btn lite" data-k="copy">複製紀錄（可貼到試算表）</button>` : `<div class="guide">
    <h3>建議的使用流程</h3><ul><li>第一次使用先做前測，不給提示，也不顯示對錯。</li><li>每週玩 2 到 3 次，每次約 20 分鐘，輪流體驗三種身分。</li><li>二到四週後做後測。前後測題型與難度相同，數字每次隨機產生。</li></ul>
    <h3>指標怎麼算</h3><ul><li>正確率：答對次數 ÷ 作答次數。</li><li>首次答對率：第一次作答就答對的題數 ÷ 總題數。</li><li>進步量：後測減前測；標準化進步量再除以前測的進步空間。</li><li>任務完成率：完成的每日任務 ÷ 出現過的每日任務。</li><li>已熟練：最近 5 題中，八成以上不用提示和計算機就第一次答對（至少 3 題）。</li><li>計算機：記錄有按「=」算出結果的題數。前測與後測不能使用計算機。</li></ul>
    <h3>判讀時請留意</h3><ul><li>每種題型在前後測只有一題，適合看整體趨勢，不適合單獨判定某項能力。</li><li>提示次數多，可能代表孩子願意求助，請搭配首次答對率一起看。</li></ul>
    <h3>教學設計</h3><ul><li>情境式學習：每一題都來自購物、收銀或經營的當下需要。</li><li>遊戲式學習：每日任務、角色扮演、集章換造型與佈置。</li><li>做中學：親手拿鈔票找零、排班、定價，再看到結果。</li><li>即時回饋：依錯誤類型給線索，提示分三層，答錯可以一直重試。</li></ul>
    <h3>資料與隱私</h3><ul><li>不需要帳號，不詢問姓名，紀錄只存在這台裝置的瀏覽器。</li><li>清除瀏覽器資料或換裝置，紀錄就會消失，請先複製保存。</li><li>學習助理使用內建教材，網頁裡沒有任何 API 金鑰。若要接上真正的 AI 服務，金鑰應放在學校自己的伺服器，由伺服器轉送。</li></ul></div>`}`, async (k, v) => {
      if (k === 'tab') { tab = v; draw(); } if (k === 'pre' || k === 'post') test(k);
      if (k === 'copy') { const rows = [['題型', '題數', '作答次數', '正確', '錯誤', '提示', '計算機', '首次答對', '狀態'], ...Object.entries(L.SKILLS).map(([k, s]) => { const x = S.log[k]; return [s.name, x.q, x.tries, x.right, x.wrong, x.hints, x.calc || 0, x.first, L.status(x)]; }), [], ['前測', pre ? `${pre.score}/8` : '', pre?.date || ''], ['後測', post ? `${post.score}/8` : '', post?.date || ''], ['任務完成', `${S.tasksDone}/${S.tasksOffered}`], ['程度', LEVELS[S.level].name]]; try { await navigator.clipboard.writeText(rows.map(r => r.join('\t')).join('\n')); toast('已複製，可以貼到試算表'); } catch { toast('瀏覽器不允許複製，請改用截圖'); } }
    }); draw();
}

// ---------- 設定、錢包 ----------
function settings() {
  const sh = open('設定', 'tall'), sw = (k, t) => `<button class="opt" data-k="t" data-v="${k}" aria-pressed="${!!S.set[k]}">${t}<small>${S.set[k] ? '開' : '關'}</small></button>`;
  const draw = () => sh.set(`<div class="opts">${sw('sound', '音效')}${canSpeak ? sw('voice', '自動唸題') : ''}${sw('shadow', '影子')}${sw('guide', '導引箭頭')}<button class="opt" data-k="ql" aria-pressed="${S.set.quality === 'low'}">省電畫質<small>${S.set.quality === 'low' ? '開' : '關'}</small></button></div><div><p class="lab">Language 語言</p><div class="opts two"><button class="opt" data-k="lang" data-v="zh" aria-pressed="${!EN}">${EN ? 'Chinese' : '中文'}</button><button class="opt" data-k="lang" data-v="en" aria-pressed="${EN}">English</button></div></div><div><p class="lab">題目程度（明天的清單會跟著改變）</p>${levels()}</div><div><p class="lab">操作方式</p><ul class="guide"><li>走路：W A S D、方向鍵或點地板；觸控時按住畫面左下方任一處拖曳</li><li>跑步：按住 Shift，或把搖桿推到底</li><li>視角：拖曳畫面，或按 Q、R；C 回正；滾輪或雙指縮放</li><li>互動：按畫面下方按鈕，或 E、空白鍵</li><li>小地圖：點一下就會走過去</li><li>遊戲手把：左搖桿走路、右搖桿轉視角、A 鍵互動</li><li>放下或推購物車：F</li><li>題目面板擋住畫面時：按住面板上方的綠色標題拖開</li><li>店裡還能踢球射門、幫盆栽澆水，直接點就可以</li><li>店貓橘子和店狗麻糬會走來走去，點牠們就能摸，好感度滿 5 顆心可以開彩蛋；店裡每個角落都躲著一隻小動物，每天隨機換</li><li>地上髒了可以打掃賺錢；想做料理就到廚房選一道</li><li>點路人可以交談；頭上有黃色問號的有任務，完成可以得點數</li></ul></div><p class="note">手機和平板：在瀏覽器選單按「加入主畫面」，就能像 App 一樣全螢幕開啟。</p><p class="note">${st.canSave ? '進度會自動存在這台裝置的瀏覽器。' : '這個瀏覽器不允許存檔，關掉網頁後進度會消失。'}物理引擎：${W.phys.kind}</p>${document.fullscreenEnabled ? '<button class="btn" data-k="full">全螢幕</button>' : ''}<button class="btn lite" data-k="home">回到開始畫面</button>`, (k, v) => { if (k === 't') { S.set[v] = !S.set[v]; W.resize(); } if (k === 'full') { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => toast('這個裝置不支援全螢幕，可以改用「加入主畫面」')); return; } if (k === 'lang') { save(); return setLang(v); } if (k === 'ql') { S.set.quality = S.set.quality === 'low' ? 'high' : 'low'; W.resize(); } if (k === 'lv') { S.level = +v; S.coupons = []; toast(`程度改成${LEVELS[v].name}`); } if (k === 'home') { st.flush(); close(true); document.body.dataset.screen = 'title'; W.mode('title'); return title(true); } save(); draw(); }); draw();
}
function wallet() { if (S.role !== 'customer') return office('stock'); const sh = open('我的錢包', 'half'); sh.set(`<div class="kpis"><div><span>錢包</span><b>${nt(S.wallet)}</b></div><div><span>撲滿</span><b>${nt(S.bank)}</b></div><div><span>今日預算</span><b>${nt(S.list.budget)}</b></div></div>${talk('預算是今天最多可以花的錢。錢包裡的錢不一定要全部用完喔。')}<button class="btn" data-k="t">看任務和撲滿</button>`, () => tasks()); }

// ---------- 事件 ----------
const ACT = {
  calc: () => calcToggle(), look: () => avatar('換好了', () => { close(); toast('新造型真好看！'); }),
  resume: () => ui.resume(), new: newGame, close: () => close(), cart: cartSheet, settings, wallet, roles: () => roles(), tasks, kitchen, office: () => office(), tutor: tutorSheet, report: () => reportSheet(), checkout, register: () => { if (Math.hypot(W.pos[0] - 5, W.pos[1] - 7.7) > 1.4) W.role(); register(); },
  shop: () => shop(), kick: () => { if (W.kick()) { sfx.kick(); W.reselect(); } }, water: id => { if (wetNow(id)) return toast('剛澆過水，等它喝完再澆'); if ((S.grow?.[id] || 0) >= 4) return ACT.reseed(id); W.water(id); sfx.water(); }, reseed: id => { if ((S.grow?.[id] || 0) < 4) return; const old = W.seed(id); delete S.plant[id]; S.grow[id] = 0; delete S.wet[id]; W.cheer(); sfx.star(); addPoints(2); toast(`收下一束${old.color}的${old.name}！種下一顆神祕種子，會長出什麼呢？`, 4200); save(); W.reselect(); }, stroke, critter: () => stroke(W.sel?.id), play: id => { const k = BEAST[id]; if (k?.act && W.touch(id, k.act)) { sfx.pet(id); W.reselect(); } },
  ball: () => ACT.kick(), plant: () => ACT.water(W.sel?.id),
  bag: () => bag(), ingr() { const id = W.sel?.id; if (W.sel?.kind !== 'bay' || !cookWants(id)) return; if (S.stock[id] > 0) S.stock[id]--; S.pantry[id] = (S.pantry[id] || 0) + 1; W.refreshStock(); W.fly(id); sfx.pop(); save(); W.reselect(); hud(); if (!missing(RECIPES.find(r => r.id === S.cook)).length) { sfx.star(); toast('食材都拿齊了！跟著箭頭回廚房做料理', 3400); } },
  mess: id => { if (W.clean(id ?? W.sel?.id)) { sfx.sweep(); W.reselect(); } }, egg: openEgg, peel: id => { if (!W.pick(id ?? W.sel?.id)) return; sfx.star(); addPoints(1); toast('謝謝你把香蕉皮丟進垃圾桶，得到 1 點！'); W.reselect(); },
  help, npc: () => help(), take: takeQuest, prev: id => W.near(id, -1), nextp: id => W.near(id, 1), center: () => W.recenter(), next: () => { const [k, id] = nextStep(); if (k === 'bay') W.goBay(id); else if (k === 'npc') W.talkTo(W.npcs()[id]); else if (k === 'mess') W.goMess(id); else if (k === 'register') ACT.register(); else if (k) W.goSpot(k); else tasks(); },
  track: () => { trackOpen = !trackOpen; hud(); }, goto: id => { W.goBay(id); if (innerWidth < 760) { trackOpen = false; hud(); } }, gozone: z => W.goBay(byZone(z)[2].id), add: id => addCart(id, 1), sub: id => addCart(id, -1), restock,
};
export const ui = {
  resume() { if (!S.day) st.newDay(); else st.shuffleShelves(); W.build(); if (S.shift) { const k = W.mess(S.shift.n - S.shift.done); S.shift.n = S.shift.done + k; if (!k) S.shift = null; } save(); enter(); toast(`歡迎回來，今天是第 ${S.day} 天`); },
  hooks: {
    resized() { dragged = false; $('sheet').style.translate = ''; reframe(); if (innerWidth < 760 || innerHeight < 560) { if (trackOpen) { trackOpen = false; hud(); } } },
    select: card, blocked: () => !!sheet || document.body.dataset.screen !== 'play',
    goal() { S.goals = (S.goals || 0) + 1; progress('goal'); sfx.goal(); W.cheer(); fxAdd('<div class="badge"><b>進球了！</b></div>', 'pop good', 1250).style.cssText = `left:${innerWidth / 2}px;top:${innerHeight * .3}px`; spray(innerWidth / 2, innerHeight * .34, 70); save(); W.reselect(); },
    watered(id) {
      S.wet = { ...S.wet, [id]: Date.now() }; const lv = Math.min(4, (S.grow?.[id] || 0) + 1), sd = W.seed(id); S.grow = { ...S.grow, [id]: lv }; const [x, y] = [innerWidth / 2, innerHeight * .4];
      if (lv === 4) { sfx.chest(); spray(x, y, 120, { star: .4 }); toast(`開花了！是${sd.color}的${sd.name}`, 3800); } else { sfx.star(); toast(`${['', '長出葉子了', '長高了', '長出花苞了'][lv]}！再澆 ${4 - lv} 次就會開花`); }
      if (Object.keys(S.wet).length >= W.plantCount() && S.wetDay !== S.day) { S.wetDay = S.day; setTimeout(() => stamp(1, '今天的盆栽都澆過水了'), 2600); } progress('water'); save(); W.reselect(); setTimeout(() => W.reselect(), WETMS + 200);
    },
    star(i) { S.stars[i] = 1; progress('star'); sfx.coin(); const n = S.stars.reduce((a, b) => a + b); if (n === 3) { if (S.coupons.length < 5) S.coupons.push(st.newCoupon()); toast('找到今天全部的星星，得到一張優惠券！', 3400); sfx.stamp(); } else toast(`找到星星了！今天還有 ${3 - n} 顆`); save(); },
    belt: v => beltTap?.(v), swept: n => swept(n), mess: i => ACT.mess(i), peel: i => ACT.peel(i),
    slip() { sfx.slip(); navigator.vibrate?.([30, 40, 60]); fxAdd('<div class="badge"><b>滑倒了！</b></div>', 'pop hm', 1150).style.cssText = `left:${innerWidth / 2}px;top:${innerHeight * .3}px`; setTimeout(() => toast('踩到香蕉皮了！下次看到可以撿起來丟掉，得 1 點', 3600), 900); },
    /** 靠近路人時，頭上自動跳出一句話；點一下就開始交談 */
    hail(n, x, y) { const e = $('say'); if (!n) { e.classList.remove('on'); return; } if (e.n !== n || Date.now() > (n.sayEnd || 0) + 9000) { if (e.n !== n && Date.now() - (e.at || 0) < 700) return; e.n = n; e.at = Date.now(); n.sayEnd = Date.now() + 6500; e.textContent = n.job ? pick(['嗨！可以請你幫個忙嗎？', '不好意思，我有個問題……', '你好！你會算數學嗎？', '可以幫我想一想嗎？', '太好了，有人可以問！']) : pick(['嗨！你好呀', '今天要買什麼呢？', '要不要聊聊天？', '哇，好多東西！', '你的推車好酷', '好想吃點心喔']); e.classList.toggle('job', n.job); } e.classList.toggle('on', Date.now() < n.sayEnd); e.style.transform = `translate(${Math.max(90, Math.min(innerWidth - 100, x))}px,${Math.max(120, y)}px) translate(-50%,-100%)`; }, talk: n => talk2(n), critter: id => stroke(id), kick: () => ACT.kick(), plant: id => ACT.water(id), played(id) { sfx.pet(id); befriend(id, id === 'cat' ? '橘子玩得好開心！' : '麻糬把球撿回來了，好棒！'); }, pet() { W.petJoy(); sfx.pet(W.pet?.id); },
    stick(x, y, dx, dy) { const s = $('stick'), k = s.firstElementChild; if (x === null) { s.style.cssText = ''; k.style.transform = ''; return; } s.style.cssText = `left:${x - s.offsetWidth / 2}px;top:${y - s.offsetHeight / 2}px;bottom:auto`; k.style.transform = `translate(${dx * 38}px,${dy * 38}px)`; },
    key(k) { if (k === 'c') W.recenter(); if (k === 'e' || k === 'enter' || k === ' ') { if (k === ' ' && document.activeElement?.closest?.('button')) return; if (document.activeElement?.closest?.('button') && k === 'enter') return; const s = W.sel; if (!s) return; if (s.kind === 'bay') { if (quest?.id === s.id && quest.got < quest.need) takeQuest(); else if (cookWants(s.id)) ACT.ingr(); else if (S.role === 'customer') addCart(s.id, 1); else if (S.role === 'manager') restock(s.id); } else ACT[s.kind](); } if (k === 'f') { const r = W.toggleCart(); if (r === 'far') toast('走近購物車再推'); } if (k === 'j') tasks(); },
  },
};
const mapX = (x, w) => (x + 12) / 24 * w, mapZ = (z, h) => (z + 10) / 21 * h;
function drawMap() {
  const c = $('map'); if (document.hidden || !c.offsetWidth) return; const d = Math.min(2, devicePixelRatio || 1), w = c.offsetWidth, h = c.offsetHeight, m = W.map; if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
  const x = c.getContext('2d'), X = v => mapX(v, w), Z = v => mapZ(v, h); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
  m.fixtures.forEach((f, i) => { x.fillStyle = ZONES[S.layout[i]].color; x.beginPath(); x.roundRect(X(f.x - m.hw), Z(f.z) - 4, X(m.hw * 2 - 12), 9, 3); x.fill(); }); x.fillStyle = '#0d6b5c'; for (const s of [-5, 5]) x.fillRect(X(s - 1.6), Z(6.2), X(3.2 - 12), 6); x.fillStyle = '#c98d4e'; for (const s of [-10.2, 10.2]) x.fillRect(X(s - 1.2), Z(8.2), X(2.4 - 12), 6);
  for (const [a, b] of m.stars) { x.fillStyle = '#e0a200'; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 2 : 4.6; x.lineTo(X(a) + Math.sin(i * .628) * r, Z(b) - Math.cos(i * .628) * r); } x.fill(); }
  for (const [a, b, q] of m.npcs) { x.fillStyle = q ? '#ffc93c' : 'rgba(90,110,102,.55)'; x.strokeStyle = '#7a5200'; x.beginPath(); x.arc(X(a), Z(b), q ? 5 : 2.6, 0, 7); x.fill(); if (q) x.stroke(); }
  if (m.guide) { x.strokeStyle = '#e2442f'; x.lineWidth = 2.5; x.beginPath(); x.arc(X(m.guide.x), Z(m.guide.az), 5 + Math.sin(performance.now() * .006) * 1.5, 0, 7); x.stroke(); }
  x.save(); x.translate(X(m.x), Z(m.z)); x.rotate(Math.PI - m.h); x.fillStyle = '#e2442f'; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -8); x.lineTo(6, 6); x.lineTo(0, 3); x.lineTo(-6, 6); x.closePath(); x.stroke(); x.fill(); x.restore();
}
export function initUI(world) {
  W = world; calcInit(); $('say').addEventListener('click', () => { const n = $('say').n; if (n) W.talkTo(n); }); new ResizeObserver(() => { if (!dragged) reframe(); }).observe($('sheet'));
  { const hd = $('sheet').querySelector('header'), el = $('sheet'); let d = null; hd.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const r = el.getBoundingClientRect(), o = (el.style.translate || '0px 0px').split(' ').map(parseFloat); d = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: o[0] || 0, oy: o[1] || 0, r }; hd.setPointerCapture?.(e.pointerId); }); hd.addEventListener('pointermove', e => { if (d?.id !== e.pointerId) return; const dx = Math.max(60 - d.r.right, Math.min(innerWidth - 60 - d.r.left, e.clientX - d.x)), dy = Math.max(-d.r.top, Math.min(innerHeight - 56 - d.r.top, e.clientY - d.y)); if (Math.abs(dx) + Math.abs(dy) > 5) dragged = true; if (dragged) el.style.translate = `${d.ox + dx}px ${d.oy + dy}px`; }); for (const t of ['pointerup', 'pointercancel']) hd.addEventListener(t, () => d = null); } $('center').innerHTML = I('eye'); setInterval(drawMap, 90); $('map').addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(); W.goPoint((e.clientX - r.left) / r.width * 24 - 12, (e.clientY - r.top) / r.height * 21 - 10); }); $('h-set').innerHTML = I('gear'); $('sheet-x').innerHTML = I('x'); st.onChange(hud);
  document.addEventListener('click', e => { const t = e.target.closest('[data-act]'); if (t && !t.disabled) ACT[t.dataset.act]?.(t.dataset.id); });
  addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('calc').hidden) calcToggle(false); else if (sheet) close(); });
  const s = $('stick'), k = s.firstElementChild; let id = null; const mv = e => { const r = s.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } W.joy.x = x; W.joy.y = y; k.style.transform = `translate(${x * R * .62}px,${y * R * .62}px)`; }, off = e => { if (e.pointerId !== id) return; id = null; W.joy.x = W.joy.y = 0; k.style.transform = ''; };
  s.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; s.setPointerCapture?.(id); mv(e); }); s.addEventListener('pointermove', e => e.pointerId === id && mv(e)); s.addEventListener('pointerup', off); s.addEventListener('pointercancel', off); s.addEventListener('lostpointercapture', off);
  setInterval(() => { if (document.hidden || document.body.dataset.screen !== 'play') return; if (S.clock < 1260) S.clock += 1; hud(); if (S.role === 'cashier' && W.sel?.kind === 'register') card(W.sel); }, 2000);
}
