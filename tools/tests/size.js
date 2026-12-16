// 人物大小检查：每一种蓄力招式放完后，人物的缩放必须回到原来的值（v1.21.1 修过“震地后人变成三倍大”）
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
 const errs = []; p.on('pageerror', e => errs.push(e.message));
 await p.addInitScript(() => { localStorage.setItem('nightlab-lang', 'zh'); localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, entries: 9, npcTold: 5 })); });
 await p.goto('file://' + process.argv[2]); await p.waitForTimeout(2200);
 await p.evaluate(() => { const r = newRun(false); r.floor = 3; game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('GameScene', { run: r }); }); await p.waitForTimeout(2200);
 const moves = await p.evaluate(() => { const s = game.scene.getScene('GameScene'); return Object.getOwnPropertyNames(Object.getPrototypeOf(s)).concat(Object.keys(s)).filter(k => /^charge_/.test(k)); });
 let bad = 0; const base = await p.evaluate(() => game.scene.getScene('GameScene').player.scaleX);
 for (const m of moves) { const r = await p.evaluate((m) => { const s = game.scene.getScene('GameScene'); try { s[m](0, 1); return null; } catch (e) { return String(e.message).slice(0, 80); } }, m); await p.waitForTimeout(900);
  const sc = await p.evaluate(() => { const pl = game.scene.getScene('GameScene').player; return [pl.scaleX, pl.scaleY]; }); const ok = Math.abs(sc[0] - base) < 0.01 && Math.abs(sc[1] - base) < 0.01; if (!ok) bad++;
  console.log(m, sc.map(x => +x.toFixed(3)).join(','), ok ? 'ok' : 'SIZE CHANGED', r || ''); }
 console.log('base', +base.toFixed(3), 'BAD', bad, 'errors', errs.length, errs.slice(0, 2)); await b.close(); })();
// 分身（镜像仪）出手时也不能变大
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
 await p.addInitScript(() => { localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, entries: 9, npcTold: 5 })); });
 await p.goto('file://' + process.argv[2]); await p.waitForTimeout(2200);
 await p.evaluate(() => { const r = newRun(false); r.floor = 3; game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('GameScene', { run: r }); }); await p.waitForTimeout(2200);
 await p.evaluate(() => { const s = game.scene.getScene('GameScene'); s.spawnMinion(s.player.x + 30, s.player.y, 'clone', 3); s.spawnMinion(s.player.x - 30, s.player.y, 'clone', 3); window.__max = 0; s.events.on('update', () => s.minions.forEach(m => { if (m.kind === 'clone') window.__max = Math.max(window.__max, m.sprite.scaleX); })); });
 await p.waitForTimeout(5000); const mx = await p.evaluate(() => window.__max); console.log('clone max scale', +mx.toFixed(3), mx < 0.5 ? 'ok' : 'SIZE CHANGED'); await b.close(); })();
