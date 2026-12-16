// 通关画面是否一屏放得下；v1.8.0 的旧存档能不能在新版接着玩
const { chromium } = require('playwright');
const [NEW, OLD] = process.argv.slice(2);
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
 for (const lang of ['zh', 'en']) for (const [w, h] of [[1280, 800], [1280, 720], [844, 390]]) { const p = await (await b.newContext(w < 900 ? { viewport: { width: w, height: h }, hasTouch: true, isMobile: true } : { viewport: { width: w, height: h } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack).slice(0, 300)));
  await p.addInitScript((l) => { localStorage.setItem('nightlab-lang', l); localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, entries: 9, npcTold: 5 })); }, lang);
  await p.goto('file://' + NEW); await p.waitForTimeout(2200);
  await p.evaluate(() => { const r = newRun(false); r.coins = 200; r.floor = 50; r.roomKind = 'boss'; r.kills = 400; r.flawless = 12; game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('GameScene', { run: r }); }); await p.waitForTimeout(3000);
  await p.evaluate(() => game.scene.getScene('GameScene').victory()); await p.waitForTimeout(3500); await p.click('#sheet .paperCert button').catch(() => {}); await p.waitForTimeout(600);
  console.log('victory', lang, w, h, JSON.stringify(await p.evaluate(() => { const s = document.getElementById('sheet'), pn = s.querySelector('.panel'); if (!pn) return { none: true, scenes: game.scene.getScenes(true).map(x => x.scene.key).join(',') }; const r = pn.getBoundingClientRect(), bs = [...pn.querySelectorAll('.bar button')].map(x => Math.round(x.getBoundingClientRect().bottom)); return { cls: pn.className, top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, btnBottom: Math.max(...bs), h2: pn.querySelector('h2').innerText }; })), errs);
  if (h === 800 || w === 844) await p.screenshot({ path: `/tmp/nl/win-${lang}-${w}.png` }); await p.close(); }
 // 旧存档
 const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); let p = await ctx.newPage();
 await p.goto('file://' + OLD); await p.waitForTimeout(2500);
 const dump = await p.evaluate(async () => { const m = META.get(); m.guided = true; m.clears = 1; m.entries = 9; m.npcTold = 5; m.stones = 321; if (META.save) META.save(); const r = newRun(false); r.floor = 7; r.kills = 55; r.coins = 44; saveRun(r); const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
 console.log('old save keys', Object.keys(dump).join(','), 'stones in old meta', JSON.parse(dump['nightshift-biolab-meta'] || '{}').stones);
 await p.close(); p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack).slice(0, 300))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
 await p.goto('file://' + NEW); await p.waitForTimeout(2500); // 同一个浏览器环境：file:// 下 localStorage 是否共用不一定，所以再写一遍
 await p.evaluate((d) => { for (const k in d) localStorage.setItem(k, d[k]); }, dump); await p.reload(); await p.waitForTimeout(2500);
 const res = await p.evaluate(() => { const s = loadSavedRun(false); const m = META.get(); return { saved: s && { floor: s.floor, kills: s.kills, coins: s.coins }, stones: m.stones, clears: m.clears }; });
 console.log('new build reads old save', JSON.stringify(res));
 await p.evaluate(() => { const s = loadSavedRun(false); game.scene.getScenes(true).forEach(x => game.scene.stop(x.scene.key)); game.scene.start('GameScene', { run: s }); }); await p.waitForTimeout(3000);
 console.log('resumed', JSON.stringify(await p.evaluate(() => { const s = game.scene.getScene('GameScene'); return { active: s.sys.isActive(), floor: s.run.floor, hp: s.run.hp, streak: s.run.cleanStreak, enemies: s.enemies.countActive() }; })));
 await p.evaluate(() => { const s = game.scene.getScene('GameScene'); s.hurtPlayer = () => {}; }); for (let i = 0; i < 8; i++) { await p.evaluate(() => { const s = game.scene.getScene('GameScene'); s.enemies.getChildren().filter(e => e.active).forEach(e => s.hitEnemy(e, 99999, {})); }); await p.waitForTimeout(500); }
 console.log('cleared', JSON.stringify(await p.evaluate(() => { const s = game.scene.getScene('GameScene'); return { cleared: s.cleared, streak: s.run.cleanStreak, coins: s.run.coins }; })), 'errors', errs);
 await b.close(); })();
