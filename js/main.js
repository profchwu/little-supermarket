import { S, load, hasSave, reset, flush } from './state.js';
import { createWorld } from './world.js';
import { ui, initUI, title } from './ui.js';
import { FONT } from './models.js';
import { PRODUCTS, ZONES } from './data.js';
const $ = id => document.getElementById(id);
const prog = (m, v) => { $('loadmsg').textContent = m; $('loadbar').style.width = v * 100 + '%'; return new Promise(r => setTimeout(r, 0)); };
async function start(resume) {
  const saved = hasSave() && load();
  try {
    await prog('載入字型', .12);
    const txt = PRODUCTS.map(p => p.name).join('') + Object.values(ZONES).map(z => z.name + z.en).join('') + '號收銀台我的廚房店長辦公桌$0123456789';
    await Promise.race([Promise.all([500, 700, 900].map(w => document.fonts.load(`${w} 40px ${FONT}`, txt))).catch(() => { }), new Promise(r => setTimeout(r, 4000))]);
    const world = await createWorld($('scene'), ui.hooks, prog);
    initUI(world); await prog('開店囉', 1);
    $('load').hidden = true; $('startbtns').hidden = false; document.body.dataset.screen = 'title'; title(saved);
    if (resume?.play && saved) ui.resume();
    window.littleSupermarket = { S, world, ui };
  } catch (e) { console.error(e); $('loadmsg').textContent = '這台裝置無法開啟 3D 畫面。請更新瀏覽器，或換一台電腦、平板再試試看。'; $('loadbar').parentElement.hidden = true; }
}
addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => document.hidden && flush());
const hot = window.claude?.hot; hot?.snapshot?.(() => { flush(); return { play: document.body.dataset.screen === 'play' }; });
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
