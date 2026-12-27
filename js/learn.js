// 數學教材：題型產生、錯誤診斷、提示、學習紀錄。全部在本機執行，不連線。
import { S, save, pick, int, rng } from './state.js';
import { PRODUCTS } from './data.js';
import { SKILLS } from './data.js';
export { SKILLS };
export const money = n => `NT$${n.toLocaleString('en-US')}`;
const noCarry = (a, b) => { let r = 0, m = 1; while (a || b) { r += (a % 10 + b % 10) % 10 * m; a = a / 10 | 0; b = b / 10 | 0; m *= 10; } return r; };
const noBorrow = (a, b) => { let r = 0, m = 1; while (a || b) { r += Math.abs(a % 10 - b % 10) * m; a = a / 10 | 0; b = b / 10 | 0; m *= 10; } return r; };
const T = (v, m) => ({ v, m });
const CARRY = '直式加法時，個位滿 10 要向十位進 1。看看是不是漏了進位？';
const BORROW = '個位不夠減的時候，要向十位借 1。看看是不是忘了借位？';
const zh = n => ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'][n] || n;

// ---------- 情境題（遊戲流程中使用） ----------
export function qTotal(ls) {
  const ans = ls.reduce((a, l) => a + l.price * l.n, 0), many = ls.some(l => l.n > 1);
  const once = ls.reduce((a, l) => a + l.price, 0), ex = ls.find(l => l.n > 1);
  return {
    skill: many ? 'mul' : 'add', text: '這些商品一共要付多少元？', ans, unit: '元', table: ls,
    ask: '題目要你算出「全部商品加起來」的價錢。先看單價，再看買了幾個。',
    hints: many ? [`先找出買超過 1 個的商品。${ex.name}買了 ${ex.n} ${ex.unit}，要加幾次 ${ex.price} 元？`, '每一種商品先用「單價 × 數量」算出小計，寫在紙上。', `先算 ${ls.map(l => l.n > 1 ? `${l.price}×${l.n}` : l.price).join('、')}，再把這幾個小計加起來。`]
      : ['把每樣商品的價錢圈出來，想想要「合起來」還是「拿走」。', `可以先加前兩個：${ls[0].price}${ls[1] ? ' + ' + ls[1].price : ''}。`, `算式是 ${ls.map(l => l.price).join(' + ')}。先加個位，再加十位。`],
    traps: [T(once, '每種商品好像只算了 1 個。再看一次「數量」那一欄。'), ...(ls.length === 2 && !many ? [T(noCarry(ls[0].price, ls[1].price), CARRY), T(Math.abs(ls[0].price - ls[1].price), '你好像用了減法。要付全部的錢，是把價錢合起來喔。')] : []), ...ls.map(l => T(ans - l.price * l.n, `好像漏掉了一種商品。對照清單，一樣一樣打勾看看。`))],
    ex: many ? '像這樣想：一顆 8 元的橘子買 3 顆，加一瓶 12 元的水。先算 8×3＝24，再算 24＋12＝36。' : '像這樣想：17＋25，先算 7＋5＝12，寫 2 進 1；再算 1＋2＋1＝4，是 42。',
    ok: many ? '先算每種商品的小計，再全部加起來，這個順序很清楚。' : '把每樣價錢合起來，就是總價。',
    ext: '下次和家人去買菜，可以在走到收銀台之前，先估算大約要付多少錢。',
  };
}
export function qChange(tot, paid, who = '店員應該找給你') {
  const ans = paid - tot;
  return {
    skill: 'change', text: `商品要 ${tot} 元，付了 ${paid} 元。${who}多少元？`, ans, unit: '元',
    ask: '付的錢比商品價錢多，多出來的部分就是「找零」。',
    hints: ['付出去的錢和商品價錢，哪一個比較大？把大的寫在前面。', `也可以往上數：從 ${tot} 開始，要加多少才會到 ${paid}？`, `算式是 ${paid} − ${tot}。${tot % 10 && paid % 10 < tot % 10 ? '個位不夠減，記得借位。' : '從個位開始減。'}`],
    traps: [T(paid + tot, '你把兩個數加起來了。找零是「付的錢」拿走「商品價錢」後剩下的。'), T(noBorrow(paid, tot), BORROW), T(tot, '這是商品的價錢。題目問的是要找回多少。')],
    ex: '像這樣想：買 63 元的東西，付 100 元。從 63 數到 70 是 7，再數到 100 是 30，所以找 37 元。',
    ok: '付的錢 − 商品價錢 ＝ 找零。你也可以用「找零＋商品價錢」檢查會不會等於付的錢。', ext: '拿到找零時，先數一數再收進錢包，是保護自己的好習慣。',
  };
}
export function qSale(name, p, s) {
  if (s.off) return {
    skill: 'disc', text: `${name}原價 ${p} 元，今天折 ${s.off} 元。特價是多少元？`, ans: p - s.off, unit: '元', ask: '「折 5 元」的意思是比原來少付 5 元。',
    hints: ['特價會比原價多，還是少？', '少付的錢，要從原價拿走。', `算式是 ${p} − ${s.off}。`], traps: [T(p + s.off, '特價應該變便宜，可是你的答案比原價還高喔。'), T(s.off, '這是「少付的錢」。題目問折完以後要付多少。')],
    ex: '像這樣想：18 元的筆折 3 元，18−3＝15，要付 15 元。', ok: '原價 − 折掉的錢 ＝ 特價。', ext: '看到特價標籤時，想想看：這樣東西我本來就需要嗎？',
  };
  const r = s.rate, R = r === 8.5 ? '85' : r, ans = Math.round(p * r / 10);
  return {
    skill: 'disc', text: `${name}原價 ${p} 元，打 ${R} 折。特價是多少元？`, ans, unit: '元', ask: `打 ${R} 折，是付原價的 ${r * 10}%${r === 8.5 ? '' : `，也就是十分之${zh(r)}`}，不是少付 ${r * 10}%。`,
    hints: [`先把原價平分成 10 份，一份是多少？`, `打 ${R} 折要付其中的 ${r} 份。`, `算式是 ${p} × ${(r / 10)}，或 ${p} ÷ 10 × ${r}。`],
    traps: [T(p - ans, `這是「省下來的錢」。題目問的是實際要付多少。`), T(p - r, `打 ${R} 折不是減 ${r} 元喔，是付原價的 ${r * 10}%。`), T(p * r, '答案比原價大很多。打折要乘的是小數，記得除以 10。')],
    ex: '像這樣想：200 元打 6 折，200÷10＝20 是一份，付 6 份就是 20×6＝120 元。', ok: `原價 × ${r / 10} ＝ 特價。`, ext: '商店寫「8 折」，英文常寫成「20% off」。想想看為什麼兩個數字不一樣？',
  };
}
export function qCoupon(t, c) {
  const ans = c.rate ? Math.round(t * c.rate / 10) : t - c.off;
  if (c.rate) return { ...qSale('這次購物', t, { rate: c.rate }), text: `總共 ${t} 元，用了「滿 ${c.min} 元打 ${c.rate} 折」的券。要付多少元？${t * c.rate % 10 ? '（四捨五入到整數）' : ''}` };
  return {
    skill: 'disc', text: `總共 ${t} 元，用了「滿 ${c.min} 元折 ${c.off} 元」的券。要付多少元？`, ans, unit: '元', ask: `總價有超過 ${c.min} 元，所以可以少付 ${c.off} 元。`,
    hints: [`先確認：${t} 有沒有滿 ${c.min}？`, `折 ${c.off} 元，是少付還是多付？`, `算式是 ${t} − ${c.off}。`], traps: [T(t, '這是還沒用優惠券的價錢。'), T(t + c.off, '用了券應該更便宜喔。'), T(c.min - c.off, '這是剛好買到門檻時的價錢。要用你這次的總價來算。')],
    ex: '像這樣想：買 260 元，滿 200 折 20，就是 260−20＝240 元。', ok: '總價 − 折抵金額 ＝ 實付金額。', ext: '如果只差一點就滿額，為了湊滿多買東西，一定比較省嗎？',
  };
}
export function qRemain(have, use, text, ask = '花掉的錢要從原本有的錢拿走，剩下的就是答案。') {
  return {
    skill: 'budget', text, ans: have - use, unit: '元', ask, hints: ['找出「原本有多少」和「用掉多少」。', '用掉之後會變少，要用哪一種算法？', `算式是 ${have} − ${use}。`],
    traps: [T(have + use, '用掉錢之後，剩下的應該比原本少。'), T(noBorrow(have, use), BORROW), T(use, '這是花掉的錢，題目問的是剩下的錢。')],
    ex: '像這樣想：有 80 元，花了 35 元，80−35＝45，還剩 45 元。', ok: '原有的錢 − 花掉的錢 ＝ 剩下的錢。', ext: '試試看把一週的零用錢分成「要用的」和「要存的」兩份。',
  };
}
export function qOrder(p, n, L) {
  if (L === 1) return { skill: 'profit', text: `架上有 ${S.stock[p.id]} ${p.unit}${p.name}，再補 ${n} ${p.unit}。現在有幾${p.unit}？`, ans: S.stock[p.id] + n, unit: p.unit, ask: '補貨會讓架上的東西變多。', hints: ['補貨之後，數量變多還是變少？', '把原本的和新來的合起來。', `算式是 ${S.stock[p.id]} + ${n}。`], traps: [T(Math.abs(S.stock[p.id] - n), '補貨是放上去，不是拿走喔。')], ex: '像這樣想：架上有 6 盒，再放 3 盒，就是 6＋3＝9 盒。', ok: '原有庫存 ＋ 進貨 ＝ 現在庫存。', ext: '家裡的衛生紙快用完時，要多買幾包才夠用一個月？' };
  return { skill: 'profit', text: `${p.name}每${p.unit}進貨成本 ${p.cost} 元，要進 ${n} ${p.unit}。進貨要花多少元？`, ans: p.cost * n, unit: '元', ask: '進貨成本，是商店向廠商買東西要付的錢。每個成本一樣，買了很多個。', hints: [`${n} 個 ${p.cost}，用哪一種算法比較快？`, `可以把 ${p.cost} 拆成十位和個位，分開乘以 ${n}。`, `算式是 ${p.cost} × ${n}。`], traps: [T(p.cost + n, '你把成本和數量加起來了。每一個都要付成本，要用乘的。'), T(S.price[p.id] * n, '你用的是「售價」。進貨要看「成本」。')], ex: '像這樣想：一個成本 14 元，進 6 個。10×6＝60，4×6＝24，合起來 84 元。', ok: '單位成本 × 數量 ＝ 進貨成本。', ext: '為什麼商店賣的價錢，要比進貨的價錢高一些？' };
}
export function qProfit(rev, cost, wage) {
  const ans = rev - cost - (wage || 0);
  return { skill: 'profit', text: wage ? `今天收入 ${rev} 元，商品成本 ${cost} 元，員工薪資 ${wage} 元。利潤是多少元？${ans < 0 ? '（虧損請填負數，例如 -50）' : ''}` : `賣出商品收入 ${rev} 元，商品成本 ${cost} 元。賺了多少元？`, ans, unit: '元', ask: '收入是客人付的錢，不全是賺到的，要先扣掉花出去的成本。', hints: ['哪些是「進來的錢」？哪些是「出去的錢」？', wage ? '出去的錢有兩項：商品成本和薪資，都要扣掉。' : '從收入拿走成本。', `算式是 ${rev} − ${cost}${wage ? ' − ' + wage : ''}。`], traps: [T(rev - cost, '別忘了還要付員工薪資。'), T(rev, '這是收入。還要扣掉花出去的錢，才是利潤。'), T(rev + cost, '成本是花出去的錢，要用減的。'), T(rev - cost + (wage || 0), '薪資也是花出去的錢，要用減的。'), T(noBorrow(rev, cost), BORROW)].filter(t => t.v !== ans), ex: '像這樣想：賣了 90 元，成本 60 元，90−60＝30，賺 30 元。', ok: `收入 − 成本${wage ? ' − 薪資' : ''} ＝ 利潤。`, ext: '如果利潤是負的，店長可以改變哪些事情？' };
}
export function qWage(n, w) { return { skill: 'mul', text: `今天一共排了 ${n} 個班，每班薪資 ${w} 元。薪資一共多少元？`, ans: n * w, unit: '元', ask: '每個班的薪資一樣，要算全部的班。', hints: ['數一數排了幾個班。', `${n} 個 ${w} 是多少？`, `算式是 ${w} × ${n}。可以先算 ${w / 10} × ${n}，再乘以 10。`], traps: [T(n + w, '每一班都要付薪資，要用乘的。'), T(n * w / 10, '差了一個 0，再檢查位數。')], ex: '像這樣想：每班 120 元，4 個班。12×4＝48，再補一個 0，是 480 元。', ok: '每班薪資 × 班數 ＝ 總薪資。', ext: '人手太少客人要等很久，太多薪資又變高。你會怎麼安排？' }; }
export function qServings([, base, unit], name, food, L) {
  const m = L === 3 ? pick([3, 5, 6]) : int(2, L === 1 ? 5 : 9), from = L === 3 ? 2 : 1, have = L === 3 ? base * 2 : base, ans = have / from * m;
  return { skill: L === 3 ? 'div' : 'mul', text: `${name} ${from} 人份要用 ${have} ${unit}${food}。做 ${m} 人份，要用多少${unit}？`, ans, unit, ask: '每個人吃的份量一樣，人變多，材料也要跟著變多。', hints: from > 1 ? ['先想 1 人份要用多少。', `${have} ÷ ${from} 是 1 人份。`, `再把 1 人份乘以 ${m}。`] : [`1 個人用 ${have}，2 個人用多少？`, `${m} 個人就是 ${m} 個 ${have}。`, `算式是 ${have} × ${m}。`], traps: [T(have + m, '你把份量和人數加起來了。每個人都要一份，用乘的。'), T(have * m, from > 1 ? `${have} 是 ${from} 人份的量，要先換成 1 人份。` : '')].filter(t => t.v !== ans), ex: '像這樣想：1 人份用 3 片，4 人份就是 3×4＝12 片。', ok: '1 人份的量 × 人數 ＝ 全部的量。', ext: '翻翻家裡的食譜，如果全家一起吃，材料要變成幾倍？' };
}

// ---------- 路人任務：用店裡真實的商品和價格隨機出題 ----------
const two = () => { const a = pick(PRODUCTS); let b; do b = pick(PRODUCTS); while (b.id === a.id); return [a, b]; };
export function qWhere(zones) {
  const p = pick(PRODUCTS), all = Object.keys(zones), wrong = all.filter(z => z !== p.zone).sort(() => Math.random() - .5).slice(0, 2), ch = [p.zone, ...wrong].sort(() => Math.random() - .5);
  return { kind: 'choice', text: `請問${p.name}在哪一區？`, choices: ch.map(z => zones[z].name), ans: ch.indexOf(p.zone), ask: '想想看這樣商品是什麼：要冰的、要冷凍的，還是可以放在一般架子上？', hints: ['先想它是吃的還是喝的。', '它需要放冰箱保存嗎？', '看看小地圖和貨架上方的招牌。'], traps: [], ex: '像這樣想：鮮奶要冰起來，所以在冷藏區。', ok: `${p.name}就在${zones[p.zone].name}。商店把同類的東西放在一起，找起來比較快。`, ext: '家裡的冰箱和櫃子，是怎麼分類放東西的？' };
}
export function qEnough(L = S.level) {
  const [a, b] = two(), n = L === 1 ? 1 : int(1, L), m = L === 1 ? 1 : int(1, 3), pa = S.price[a.id], pb = S.price[b.id], sum = pa * n + pb * m, d = int(3, L === 1 ? 15 : 45), have = Math.max(5, Math.random() < .5 ? sum + d : sum - d), ok = have >= sum;
  return { skill: 'budget', kind: 'choice', level: L, text: `我有 ${have} 元，想買 ${n} ${a.unit}${a.name}（每${a.unit} ${pa} 元）和 ${m} ${b.unit}${b.name}（每${b.unit} ${pb} 元）。錢夠嗎？`, choices: ['夠', '不夠'], ans: ok ? 0 : 1, ask: '先算兩種商品一共要多少錢，再和身上的錢比一比。', hints: ['先分別算出兩種商品各要多少錢。', '可以先估算：把價錢看成整十的數加起來。', `算式是 ${pa} × ${n} + ${pb} × ${m}，再和 ${have} 比大小。`], traps: [], ex: '像這樣想：有 50 元，買 20 元和 25 元的東西，一共 45 元，比 50 元少，所以夠。', ok: '付錢之前先算總價，就不會到收銀台才發現錢不夠。', ext: '如果錢不夠，你會先放回哪一樣？為什麼？' };
}
export function qCheaper(L = S.level) {
  let a, b, n, m, va, vb; do { [a, b] = two(); n = L === 1 ? 1 : int(1, L + 1); m = L === 1 ? 1 : int(2, L + 2); va = S.price[a.id] * n; vb = S.price[b.id] * m; } while (va === vb);
  return { skill: 'comp', kind: 'choice', level: L, text: '這兩個選擇，哪一個花的錢比較少？', choices: [`${n} ${a.unit}${a.name}（每${a.unit} ${S.price[a.id]} 元）`, `${m} ${b.unit}${b.name}（每${b.unit} ${S.price[b.id]} 元）`], ans: va < vb ? 0 : 1, ask: '把兩邊各要付多少錢算出來，再比大小。', hints: [n + m > 2 ? '不能只看單價，還要看買幾個。' : '哪一個數字比較小？', `第一個要付 ${S.price[a.id]} × ${n}。`, `第二個要付 ${S.price[b.id]} × ${m}。算好後比一比。`], traps: [], ex: '像這樣想：3 個 10 元是 30 元，2 個 18 元是 36 元，30 比 36 少。', ok: '比價時，單價和數量都要看。', ext: '花錢比較少的，一定是比較好的選擇嗎？' };
}

// ---------- 練習與前後測題庫：每種題型、每個程度各有範本 ----------
const cheap = (r, a, b) => pick(PRODUCTS.filter(p => p.ref >= a && p.ref <= b), r);
const G = {
  add(L, r) {
    const n = L === 1 ? 2 : L === 2 ? 3 : 4, ls = [], used = new Set();
    while (ls.length < n) { const p = cheap(r, 10, L === 1 ? 45 : 130); if (used.has(p.id)) continue; used.add(p.id); ls.push({ name: p.name, unit: p.unit, price: p.ref + (L > 1 ? int(0, 9, r) : int(0, 4, r)), n: 1 }); }
    return { ...qTotal(ls), skill: 'add' };
  },
  mul(L, r) {
    const p = L === 1 ? int(2, 9, r) : L === 2 ? int(12, 48, r) : int(15, 65, r), n = L === 1 ? int(2, 5, r) : L === 2 ? int(3, 9, r) : int(12, 28, r), [it, u] = pick(L === 1 ? [['貼紙', '張'], ['糖果', '顆'], ['鉛筆', '枝'], ['橡皮筋', '條'], ['小卡片', '張']] : L === 2 ? [['優格', '杯'], ['飯糰', '個'], ['果汁', '瓶'], ['麵包', '個'], ['筆記本', '本']] : [['飲料', '瓶'], ['點心', '盒'], ['便當盒', '個'], ['水果', '份'], ['作業簿', '本']], r);
    return { skill: 'mul', text: `一${u}${it} ${p} 元，${L === 3 ? pick(['全班', '園遊會', '校外教學'], r) : pick(['', '小安', '姐姐', '媽媽'], r)}買 ${n} ${u}，要付多少元？`, ans: p * n, unit: '元', ask: '每一個的價錢都一樣，買了好幾個。', hints: ['每個一樣多，可以用連加，也可以用什麼更快？', L === 1 ? `${n} 個 ${p} 加起來是多少？` : `把 ${n > 9 ? n : p} 拆成十位和個位，分開乘再相加。`, `算式是 ${p} × ${n}。`], traps: [T(p + n, '你把單價和數量加起來了。買幾個就要付幾次錢喔。'), T(p * (n - 1), '好像少算了一個。再數一次。'), T(p * (n + 1), '好像多算了一個。再數一次。')], ex: '像這樣想：一個 13 元買 4 個。10×4＝40，3×4＝12，合起來 52 元。', ok: '單價 × 數量 ＝ 總價。', ext: '家裡有哪些東西是一次買好幾個的？算算看一共多少錢。' };
  },
  div(L, r) {
    const n = L === 1 ? int(2, 5, r) : L === 2 ? int(3, 8, r) : int(3, 9, r); let u = L === 1 ? int(2, 6, r) : L === 2 ? int(11, 28, r) : int(6, 24, r); if (u === n) u++;
    const o = L === 1 ? (([a, b, c]) => ({ text: `${n * u} ${b}${a}平分給 ${n} ${c}，每${c === '個小朋友' ? '人' : c}有幾${b}？`, unit: b }))(pick([['草莓', '顆', '個小朋友'], ['餅乾', '片', '個小朋友'], ['葡萄', '顆', '盤'], ['雞蛋', '顆', '盒'], ['糖果', '顆', '袋']], r)) : L === 2 ? (([a, b]) => ({ text: `${n} ${b}${a}一共 ${n * u} 元，每${b}多少元？`, unit: '元' }))(pick([['綠茶', '瓶'], ['豆漿', '盒'], ['可樂', '罐'], ['海苔', '包'], ['優格', '杯']], r)) : { text: `一包 ${n * 100} 公克的${pick(['堅果', '糙米', '麥片', '冷凍蔬菜', '義大利麵'], r)}賣 ${n * u} 元，平均每 100 公克多少元？`, unit: '元' };
    return { skill: 'div', ...o, ans: u, ask: L === 3 ? '把整包分成一份一份的 100 公克，看每一份多少錢。' : '把全部平均分開，每一份要一樣多。', hints: [L === 3 ? `${n * 100} 公克裡有幾個 100 公克？` : '全部有多少？要分成幾份？', `想想看：${n} 乘以多少會等於 ${n * u}？`, `算式是 ${n * u} ÷ ${n}。`], traps: [T(n * u * n, '你用了乘法。平分之後，每一份應該比全部少。'), T(n * u - n, '你用了減法。平分是分成一樣多的幾份，要用除的。'), T(n, '這是份數。題目問的是每一份有多少。')], ex: '像這樣想：20 元平分成 4 份，4×5＝20，所以每份 5 元。', ok: '總量 ÷ 份數 ＝ 每一份。', ext: '超市標籤上常有「每 100 公克多少元」的小字，下次找找看。' };
  },
  change(L, r) { if (L === 1) { const paid = pick([50, 100], r); return qChange(paid - int(6, 34, r), paid); } if (L === 2) { const paid = pick([500, 1000], r); return qChange(paid - int(37, 289, r), paid); } const p = int(24, 65, r), n = int(3, 9, r), paid = p * n < 500 ? 500 : 1000, q = qChange(p * n, paid); return { ...q, text: `買 ${n} 盒每盒 ${p} 元的${pick(['點心', '餅乾', '草莓', '壽司', '麻糬'], r)}，付 ${paid} 元。應找回多少元？`, ask: '要分兩步：先算點心一共多少元，再算找零。', hints: [`先算 ${n} 盒點心一共多少元。`, `用 ${p} × ${n} 算出總價。`, `再用 ${paid} 減去剛才算出的總價。`], traps: [T(paid - p, `好像只算了 1 盒的錢，要買 ${n} 盒喔。`), T(p * n, '這是點心的總價。還有最後一步：算找零。')] }; },
  budget(L, r) {
    if (L === 1) { const h = int(6, 9, r) * 10, u = int(12, 48, r); return qRemain(h, u, `${pick(['小安', '小晴', '阿哲', '米米', '弟弟'], r)}有 ${h} 元，買${pick(['點心', '果汁', '鉛筆', '貼紙', '麵包'], r)}用了 ${u} 元，還剩多少元？`); }
    if (L === 2) { const h = int(3, 6, r) * 100, a = int(45, 120, r), b = int(35, 95, r), q = qRemain(h, a + b, `預算 ${h} 元，買${pick(['菜', '肉', '米'], r)}用了 ${a} 元，買${pick(['水果', '牛奶', '麵包'], r)}用了 ${b} 元。還剩多少元可以存起來？`); return { ...q, hints: ['一共花了哪兩筆錢？', `先算花掉的：${a} + ${b}。`, `再用 ${h} 減去花掉的錢。`], traps: [T(h - a, '還有第二筆花費沒扣掉。'), T(h - b, '還有第一筆花費沒扣掉。'), T(a + b, '這是花掉的錢。題目問還剩多少。')] }; }
    const w = int(4, 12, r) * 10, k = int(5, 12, r), s = int(3, 9, r) * 50, g = s + w * k; return { skill: 'budget', text: `想買 ${g} 元的${pick(['桌遊', '故事書', '籃球', '積木', '滑板'], r)}，已經存了 ${s} 元，每週再存 ${w} 元。還要幾週才存夠？`, ans: k, unit: '週', ask: '先看還差多少錢，再看每週存的錢要存幾次。', hints: [`還差多少元？用 ${g} 減 ${s}。`, `差的錢裡面有幾個 ${w}？`, `算式是 (${g} − ${s}) ÷ ${w}。`], traps: [T(g / w, '別忘了已經先存了一些錢，要先扣掉。'), T(g - s, '這是還差多少「元」。題目問要幾「週」。')], ex: '像這樣想：目標 300 元，已有 100 元，每週存 50 元。還差 200，200÷50＝4 週。', ok: '還差的錢 ÷ 每週存的錢 ＝ 要存的週數。', ext: '你有想存錢買的東西嗎？算算看要存幾週。' };
  },
  disc(L, r) { if (L === 1) return qSale(pick(['果汁', '餅乾', '海苔', '優格', '吐司', '洋芋片'], r), int(18, 45, r), { off: pick([5, 8, 10], r) }); if (L === 2) return qCoupon(int(205, 390, r), { min: 200, off: pick([20, 30, 50], r) }); return qSale(pick(['書包', '水壺', '禮盒', '雨傘', '外套', '球鞋'], r), int(6, 45, r) * 20, { rate: pick([7, 8, 9, 8.5], r) }); },
  comp(L, r) {
    const flip = r() < .5, [it, un] = pick([['果汁', '瓶'], ['鮮奶', '瓶'], ['優格', '杯'], ['海苔', '包'], ['麵包', '個']], r), C = (a, b) => flip ? [b, a] : [a, b]; let A, B, va, vb, ask, h3, ex;
    if (L === 1) { va = int(21, 60, r); vb = va + pick([-9, -3, 4, 10], r); A = `甲店${it} ${va} 元`; B = `乙店${it} ${vb} 元`; ask = '一樣的東西，價錢比較小的比較便宜。'; h3 = '先比十位，十位大的數就比較大；十位一樣再比個位。'; ex = '像這樣想：38 和 42，3 個十比 4 個十少，所以 38 比較小。'; }
    else if (L === 2) { const n = int(3, 6, r); vb = int(15, 30, r); va = vb + pick([-3, -2, 2, 3], r); A = `甲店 ${n} ${un}一組賣 ${va * n} 元`; B = `乙店每${un} ${vb} 元`; ask = '一個是整組的價錢，一個是單個的價錢，要先換成一樣的單位才能比。'; h3 = `算出甲店每${un}多少：${va * n} ÷ ${n}，再和 ${vb} 比。`; ex = '像這樣想：4 瓶 72 元，72÷4＝18，每瓶 18 元，比單瓶 20 元便宜。'; }
    else { const p = int(2, 8, r) * 10, rate = pick([6, 7, 8], r); va = p * 2; vb = p * 3 * rate / 10; A = `甲店「買二送一」`; B = `乙店「全部打 ${rate} 折」`; ask = `都要買 3 個，每個原價 ${p} 元。比比看拿到 3 個一共要付多少。`; h3 = `甲店付 2 個的錢：${p} × 2。乙店付 ${p} × 3 × ${rate / 10}。`; ex = '像這樣想：原價 10 元買 3 個。買二送一付 20 元；打 9 折付 27 元。'; A += `（原價 ${p} 元）`; B += `（原價 ${p} 元）`; }
    const ch = C([A, va], [B, vb]);
    return { skill: 'comp', kind: 'choice', text: L === 3 ? '要買 3 個，哪一家比較便宜？' : `一樣的${it}，哪一家比較便宜？`, choices: [...ch.map(c => c[0]), '兩家一樣'], ans: va === vb ? 2 : ch[0][1] < ch[1][1] ? 0 : 1, ask, hints: ['先圈出兩家的價錢，看看單位一不一樣。', L === 1 ? '哪一個數比較小？' : '兩邊都換成「買一樣多要付多少」再比。', h3], traps: [], ex, ok: '比價錢之前，先讓兩邊的數量或單位一樣。', ext: '大包裝一定比較划算嗎？用單價檢查看看，也想想吃不吃得完。' };
  },
  profit(L, r) {
    if (r() < .4) { const a = int(18, 24, r) * (L === 1 ? 1 : 3), b = int(6, 14, r) * (L === 1 ? 1 : 3), c = int(5, 12, r) * (L === 1 ? 1 : 4); return { skill: 'profit', text: `貨架上有 ${a} 盒${pick(['鮮奶', '豆漿', '雞蛋', '餅乾', '巧克力', '豆腐'], r)}，賣出 ${b} 盒，又補了 ${c} 盒。現在有幾盒？`, ans: a - b + c, unit: '盒', ask: '賣出去會變少，補貨會變多，要照順序算。', hints: ['「賣出」之後變多還是變少？', `先算 ${a} − ${b}。`, `再把補的 ${c} 盒加上去。`], traps: [T(a + b + c, '賣出去的要拿走，不是加上。'), T(a - b, '還有補貨的沒算進去。'), T(a - b - c, '補貨會讓架上變多喔。')], ex: '像這樣想：有 10 盒，賣 4 盒剩 6 盒，再補 5 盒就是 11 盒。', ok: '原有 − 賣出 ＋ 補貨 ＝ 現在庫存。', ext: '打開家裡冰箱看看，哪樣東西的「庫存」快沒了？' }; }
    if (L === 1) { const c = int(11, 40, r); return qProfit(c + int(6, 25, r), c); }
    if (L === 3) return qProfit(int(32, 78, r) * 100, int(18, 26, r) * 100 + int(1, 9, r) * 10, int(4, 9, r) * 160);
    const c = int(12, 30, r), g = int(4, 12, r), n = int(5, 9, r); return { skill: 'profit', text: `${pick(['餅乾', '起司', '巧克力', '魚片', '豆腐'], r)}每盒成本 ${c} 元，賣 ${c + g} 元。賣出 ${n} 盒，一共賺多少元？`, ans: g * n, unit: '元', ask: '賣一盒會賺一點點，賣很多盒就把每盒賺的合起來。', hints: ['先想賣 1 盒賺多少。', `一盒賺 ${c + g} − ${c}。`, `再乘以 ${n} 盒。`], traps: [T((c + g) * n, '這是收入，還沒扣掉成本。'), T(g, '這是賣 1 盒賺的錢。題目賣了好幾盒。'), T(c * n, '這是成本。題目問賺多少。')], ex: '像這樣想：成本 10 元賣 15 元，一個賺 5 元，賣 4 個賺 20 元。', ok: '(售價 − 成本) × 數量 ＝ 利潤。', ext: '園遊會擺攤時，除了材料費，還有哪些成本？' };
  },
};
// 每次都重新隨機出題；最近出過的 80 題不會重複
const seen = [], keyOf = q => q.text + JSON.stringify(q.table || '') + (q.choices || '');
export function gen(skill, L = S.level, r = Math.random) { let q, k, i = 0; do { q = G[skill](L, r); k = keyOf(q); } while (seen.includes(k) && ++i < 40); seen.push(k); if (seen.length > 80) seen.shift(); return { ...q, level: L }; }
// 前測與後測為平行題本：題型與難度相同，數字每次隨機產生
export const testForm = L => Object.keys(SKILLS).map(k => { let q; do q = gen(k, L); while (k === 'profit' && q.text.startsWith('貨架')); return q; });

// ---------- 錯誤診斷：指出想法上的線索，不說出答案 ----------
export function diagnose(q, v) {
  const t = q.traps?.find(t => t.v === v && t.v !== q.ans && t.m);
  if (t) return t.m;
  if (q.kind === 'choice') return '先不要急著選。把兩邊各要付多少錢寫下來，再比一次。';
  const d = Math.abs(v - q.ans);
  if (d % 10 === 0 && d <= 100 && q.ans > 20) return '個位算對了！回頭檢查十位，看看進位或借位有沒有處理好。';
  if (v > 9 && [...String(v)].reverse().join('') === String(q.ans)) return '數字的位置好像寫反了。個位和十位各是多少？';
  if (v === q.ans * 10 || v * 10 === q.ans) return '數字很接近，但是位數不對。檢查一下有幾個 0。';
  if (d <= 3) return '非常接近了，想法沒問題。再把個位仔細算一次。';
  return v > q.ans ? '這個答案有點太大。先估一估大概是幾十或幾百，再重新算。' : '這個答案有點太小。先估一估大概是幾十或幾百，再重新算。';
}
export function record(q, { tries, wrong, hints, solved, calc }) {
  if (!q.skill || (!tries && !hints)) return;
  const g = S.log[q.skill]; g.q++; g.tries += tries; g.wrong += wrong; g.right += solved ? 1 : 0; g.hints += hints; g.calc = (g.calc || 0) + (calc ? 1 : 0);
  const first = solved && tries === 1; if (first) g.first++;
  g.recent = [...g.recent, first && !hints && !calc ? 1 : 0].slice(-5);
  if (!solved && !S.wrong.some(w => w.skill === q.skill && w.level === (q.level || S.level))) S.wrong = [...S.wrong, { skill: q.skill, level: q.level || S.level }].slice(-12);
  save();
}
export const status = g => !g.q ? '尚未開始' : g.recent.length >= 3 && g.recent.reduce((a, b) => a + b, 0) / g.recent.length >= .8 ? '已熟練' : g.q >= 3 && g.first / g.q < .5 ? '需要陪伴' : '練習中';

// ---------- 本機教材助理：關鍵字比對內建教材 ----------
const KB = [
  [/(答案|直接告訴|幫我寫|幫我算)/, () => '我不會直接說答案，因為你自己想出來會更厲害。我們一起拆：題目先給了哪些數字？它要你找的是什麼？把這兩件事說給我聽。'],
  [/(難過|不想活|好累|被欺負|被罵|害怕|孤單)/, () => '謝謝你告訴我。這種感覺不用自己忍著，現在就去找一位你信任的大人，像爸媽、老師或輔導老師，把剛剛的話說給他聽。數學可以晚一點再做。'],
  [/(好難|不會|不懂|看不懂|笨|放棄)/, () => '覺得難，代表你正在學新的東西。先做一小步就好：把題目裡的數字圈起來，再找「一共、剩下、平分、每個」這些字，它們會告訴你用哪種算法。'],
  [/(找零|找錢|付款|付錢)/, () => ['找零就是「付的錢」比「商品價錢」多出來的部分。', '可以用減法，也可以往上數：從商品價錢數到付的錢。', '檢查方法：找零加上商品價錢，應該等於你付的錢。']],
  [/(信用卡|刷卡)/, () => '信用卡是先買、之後再付錢，不是免費的。月底會收到帳單，每一筆都要還。所以刷卡前一樣要想：這筆錢我付得起嗎？'],
  [/(行動支付|手機付款|掃碼)/, () => '行動支付是用手機把錢付出去。看不到鈔票變少，很容易忘記花了多少，所以付完要看一下餘額。'],
  [/(打折|折扣|特價|優惠|折)/, () => S.level === 1 ? ['「折 5 元」就是少付 5 元。', '用原價減掉折的錢，就是特價。', '特價一定比原價小，可以用來檢查。'] : ['打 8 折，是付原價的 80%，不是減 8 元。', '先把原價平分成 10 份，再取 8 份。', '「滿 200 折 30」要先看總價有沒有滿 200。']],
  [/(預算|儲蓄|存錢|零用錢)/, () => ['預算就是「最多可以花多少」。', '先買需要的，再看剩下的錢能不能買想要的。', '買之前先估總價，每樣用整十來加會比較快。']],
  [/(利潤|成本|收入|賺|虧)/, () => ['收入：客人付給商店的錢。', '成本：商店進貨、付薪水花掉的錢。', '利潤：收入減掉成本後留下的錢。如果成本比較高，就是虧損。']],
  [/(庫存|補貨|進貨)/, () => '庫存是現在還有多少商品。賣出去會變少，補貨會變多。太少客人買不到，太多又占空間、可能放到過期。'],
  [/(單價|比價|便宜|划算|比較)/, () => ['比價之前，先讓兩邊的數量一樣。', '整組的價錢 ÷ 數量 ＝ 每個多少錢。', '便宜的不一定要買，也要看吃不吃得完、需不需要。']],
  [/(乘|×|倍)/, () => ['每一份都一樣多的時候，就可以用乘法。', '「單價 × 數量 ＝ 總價」。', '數字大時，把它拆成十位和個位，分開乘再相加。']],
  [/(除|÷|平分|分給)/, () => ['把東西平均分成幾份，就用除法。', '想不出來時，倒過來想乘法：幾乘以多少會等於全部？']],
  [/(減|借位|剩)/, () => ['「剩下、還差、找回」常常要用減法。', '個位不夠減時，向十位借 1，個位就多了 10。', '用加法檢查：答案加上減掉的數，要等於原來的數。']],
  [/(加|進位|一共|總共)/, () => ['「一共、合起來」常常要用加法。', '直式要把個位對個位、十位對十位。', '個位加起來滿 10，就向十位進 1。']],
  [/(怎麼玩|操作|移動|控制)/, () => '用左下角的搖桿或 WASD 鍵走路，拖曳畫面可以轉動視角。走近貨架，商品會亮起黃框，再按「加入購物車」。'],
  [/(你是誰|你好|嗨|哈囉)/, () => '嗨，我是算算！我住在這個遊戲裡，專門陪你想數學。你可以問我找零、折扣、利潤，或是告訴我哪裡卡住了。'],
];
export function tutor(text) { for (const [re, f] of KB) if (re.test(text)) return f(); return '這個問題我的教材裡還沒有。你可以換個說法，例如「什麼是打折」「怎麼算找零」，或是去問問老師和家人。'; }
