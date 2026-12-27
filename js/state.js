// 遊戲狀態與自動存檔。只存在這台裝置的瀏覽器，不含姓名等個人資料。
import { PRODUCTS, ZONES, P, byZone, SKILLS, TASKS } from './data.js';
const KEY = 'little-supermarket-v1';
export const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
export const int = (a, b, r = Math.random) => a + Math.floor(r() * (b - a + 1));

const blank = () => ({
  v: 1, started: false, level: 2, role: 'customer', day: 0, clock: 540, weather: 'sun',
  avatar: { gender: 'girl', hair: 'bob', hairc: '#5a3421', skin: '#f3bd92', outfit: 'overall', cloth: '#ffb52e', hat: '', glasses: false, scarf: false, bag: false, pet: '' },
  wallet: 0, bank: 0, goal: 0, cart: {}, pantry: {}, stock: Object.fromEntries(PRODUCTS.map((p, i) => [p.id, 8 + (i * 7) % 13])), price: Object.fromEntries(PRODUCTS.map(p => [p.id, p.ref])),
  cash: 5000, reports: [], shifts: { ming: [1, 1, 0], yun: [0, 1, 1], de: [0, 0, 1], shan: [0, 0, 0] },
  list: { items: [], free: null, budget: 0, done: false }, sale: {}, coupons: [], stamps: 0, spent: 0, claimed: [], cartc: '',
  tasks: [], cooked: {}, served: 0, layout: Object.keys(ZONES), floor: 'cream', wall: 'mint', deco: { plants: true, balls: true },
  log: Object.fromEntries(Object.keys(SKILLS).map(k => [k, { q: 0, tries: 0, right: 0, wrong: 0, hints: 0, calc: 0, first: 0, recent: [] }])),
  wrong: [], tests: { pre: null, post: null }, tasksOffered: 0, tasksDone: 0, stars: [0, 0, 0], helped: 0, energy: 0, grow: {}, wet: {}, goals: 0, friend: {}, fday: {}, found: {}, nook: [], place: {}, fixed: false, points: 0, cook: null, shift: null, cleaned: 0, starP: [], plant: {}, dolls: [], tickets: 0, wetDay: 0,
  set: { sound: true, shadow: true, voice: false, quality: 'auto', guide: true },
});
export let S = blank();
export let canSave = true;
export function hasSave() { try { return !!JSON.parse(localStorage.getItem(KEY))?.started; } catch { return false; } }
export function load() { try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.v === 1) { const b = blank(); S = { ...b, ...o, set: { ...b.set, ...o.set }, log: { ...b.log, ...o.log }, stock: { ...b.stock, ...o.stock }, price: { ...b.price, ...o.price }, avatar: { ...b.avatar, ...o.avatar } }; if (S.avatar.hat === 'glasses') { S.avatar.hat = ''; S.avatar.glasses = true; } return true; } } catch { } return false; }
const subs = new Set();
export const onChange = f => subs.add(f);
let timer;
export function save() {
  subs.forEach(f => f());
  clearTimeout(timer); timer = setTimeout(flush, 250);
}
export function flush() { if (!S.started) return; try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch { canSave = false; } }
export function reset() { S = blank(); try { localStorage.removeItem(KEY); } catch { } }

// ---- 促銷價：低年級折固定金額，中年級滿額折，高年級打折 ----
export const salePrice = id => { const s = S.sale[id], p = S.price[id]; return !s ? p : s.off ? p - s.off : Math.round(p * s.rate / 10); };
export const saleText = id => { const s = S.sale[id]; return !s ? '' : s.off ? `折 ${s.off} 元` : `${s.rate === 8.5 ? '85' : s.rate} 折`; };
export const cartCount = () => Object.values(S.cart).reduce((a, b) => a + b, 0);
export const lines = c => Object.entries(c).map(([id, n]) => ({ id, n, name: P[id].name, unit: P[id].unit, price: salePrice(id), full: S.price[id] }));
export const total = ls => ls.reduce((a, l) => a + l.price * l.n, 0);

const mix = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** 每次遊戲用程式隨機安排：哪一區在哪個貨架、區內商品的左右順序。店長可以改成固定 */
export function shuffleShelves(force) { if (S.fixed && !force) return; const old = S.layout.join(); do S.layout = mix(Object.keys(ZONES)); while (S.layout.join() === old); S.place = Object.fromEntries(Object.keys(ZONES).map(z => [z, mix(byZone(z).map(p => p.id))])); }
export const shelfOrder = z => { const o = S.place?.[z], a = byZone(z); return o?.length === a.length ? a.slice().sort((x, y) => o.indexOf(x.id) - o.indexOf(y.id)) : a; };
export function newDay() {
  shuffleShelves();
  S.day++; S.clock = 540; S.cart = {}; S.served = 0; S.stars = [0, 0, 0]; S.helped = 0; S.wet = {}; S.pets = 0; S.goals = 0; S.fday = {}; S.nook = [];
  const r = Math.random, L = S.level; // 天氣、特價和購物清單每天都隨機
  S.weather = pick(['sun', 'sun', 'cloud', 'rain'], r);
  // 今日特價
  S.sale = {};
  const pool = PRODUCTS.slice().sort(() => r() - .5);
  if (L === 1) pool.filter(p => S.price[p.id] >= 15 && S.price[p.id] <= 45).slice(0, 2).forEach(p => S.sale[p.id] = { off: 5 });
  if (L === 3) for (const rate of [8, 9, 7]) { const p = pool.find(p => !S.sale[p.id] && S.price[p.id] >= 20 && S.price[p.id] * rate % 10 === 0); if (p) S.sale[p.id] = { rate }; }
  // 購物清單
  const items = [], zones = Object.keys(ZONES).sort(() => r() - .5);
  let sum = 0;
  const want = L === 1 ? 2 : 3, saleIds = Object.keys(S.sale);
  if (saleIds.length) { const id = saleIds[0]; items.push({ id, n: 1 }); sum += salePrice(id); }
  for (const z of zones) {
    if (items.length >= want) break;
    if (items.some(i => P[i.id].zone === z)) continue;
    const c = byZone(z).filter(p => L > 1 || salePrice(p.id) <= Math.min(45, 90 - sum));
    if (!c.length) continue;
    const p = pick(c, r), n = L === 1 ? 1 : salePrice(p.id) > 60 ? 1 : int(L === 2 ? 1 : 2, L === 2 ? 3 : 4, r);
    items.push({ id: p.id, n }); sum += salePrice(p.id) * n;
  }
  const free = L === 1 ? null : pick(zones.filter(z => !items.some(i => P[i.id].zone === z)), r) || 'snack';
  const need = sum + (free ? Math.min(...byZone(free).map(p => salePrice(p.id))) + 20 : 5);
  const budget = L === 1 ? 100 : Math.ceil(need / 50) * 50;
  S.list = { items, free, budget, done: false };
  S.wallet += budget;
  items.forEach(i => { if (S.stock[i.id] < i.n + 2) S.stock[i.id] = 10; });
  if (free) byZone(free).forEach(p => { if (S.stock[p.id] < 1) S.stock[p.id] = 6; });
  // 每日任務（三項）
  const old = S.tasks.map(t => t.id), rest = mix(Object.keys(TASKS).filter(k => k !== 'list' && !(k === 'water' && !S.deco.plants) && !(k === 'goal' && !S.deco.balls))).sort((a, b) => old.includes(a) - old.includes(b)); // 盡量不和昨天重複
  S.tasks = ['list', rest[0], rest[1]].map(id => ({ id, p: 0, n: int(...TASKS[id].n, r), done: false }));
  S.starP = mix([...Array(11).keys()]).slice(0, 3);
  S.tasksOffered += 3;
  if (S.day % 2 === 0 && S.coupons.length < 3) S.coupons.push(newCoupon());
  save();
}
export const newCoupon = () => S.level === 1 ? { min: 30, off: 10 } : S.level === 2 ? { min: 200, off: 30 } : { min: 200, rate: 9 };
export const couponText = c => `滿 ${c.min} 元${c.rate ? `打 ${c.rate} 折` : `折 ${c.off} 元`}`;
export const couponPay = (c, t) => c.rate ? Math.round(t * c.rate / 10) : t - c.off;
