// 房间上限检查：模拟很多局的选门（不真打），三种选法：专挑补给、专挑常规区、随便挑。
// 每 10 层里，战斗类每种最多 5 次，补给类每种最多 2 次（核心区不算；首领前一层的保底休息室不算也不计数）。有路线图和没有路线图都测。
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
 const errs = []; p.on('pageerror', e => errs.push(e.message));
 await p.addInitScript(() => { localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, entries: 9, npcTold: 5 })); });
 await p.goto('file://' + process.argv[2]); await p.waitForTimeout(2200);
 await p.evaluate(() => { const r = newRun(false); game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('GameScene', { run: r }); }); await p.waitForTimeout(2200);
 const res = await p.evaluate(() => { const s = game.scene.getScene('GameScene'), K = CONFIG.ROOM_KINDS, out = {}; const hasNew = typeof roomSeen === 'function';
  for (const map of [true, false]) for (const style of ['supply', 'normal', 'random']) { let worstC = 0, worstS = 0, bad = 0, offersBad = 0, noRest = 0, preBoss = 0; const was = CONFIG.ROUTE_MAP; CONFIG.ROUTE_MAP = map;
   for (let n = 0; n < 150; n++) { const run = newRun(false); run.seed = 'cap' + n + style; const seen = {}; const note = (f, k) => { const bl = Math.floor((f - 1) / 10); seen[bl] = seen[bl] || {}; seen[bl][k] = (seen[bl][k] || 0) + 1; }; note(1, 'normal');
    while (run.floor < 50) { const list = s.nextRoomKinds.call({ run }); const next = run.floor + 1;
     if (next % 5 === 4) { preBoss++; if (!list.includes('rest')) noRest++; }
     list.forEach(k => { if (k !== 'boss' && !(k === 'rest' && next % 5 === 4) && ((seen[Math.floor((next - 1) / 10)] || {})[k] || 0) >= (K[k].combat ? 5 : 2)) offersBad++; });
     let pick = style === 'supply' ? list.find(k => !K[k].combat) : style === 'normal' ? list.find(k => k === 'normal') : null; if (!pick) pick = list[Math.floor(Math.random() * list.length)];
     routeStep(run, pick); if (hasNew) roomSeen(run, next, pick); if (!(pick === 'rest' && next % 5 === 4)) note(next, pick); run.floor = next; run.roomKind = pick; }
    Object.values(seen).forEach(bl => Object.entries(bl).forEach(([k, c]) => { if (k === 'boss') return; if (K[k].combat) worstC = Math.max(worstC, c); else worstS = Math.max(worstS, c); if (c > (K[k].combat ? 5 : 2)) bad++; })); }
   CONFIG.ROUTE_MAP = was; out[(map ? 'map ' : 'nomap ') + style] = { worstCombat: worstC, worstSupply: worstS, overCap: bad, cappedOffers: offersBad, preBossWithoutRest: noRest + '/' + preBoss }; }
  return out; });
 let bad = 0; Object.entries(res).forEach(([k, v]) => { bad += v.overCap + v.cappedOffers; console.log(k, JSON.stringify(v)); }); console.log('BAD', bad, 'errors', errs.length, errs.slice(0, 2)); await b.close(); })();
