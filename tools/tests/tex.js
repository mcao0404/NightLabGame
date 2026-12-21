// 贴图泄漏检查：同一层反复重开 12 次，看贴图数量涨不涨，新增的贴图叫什么
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
 await p.addInitScript(() => { localStorage.setItem('nightlab-lang', 'zh'); localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, entries: 9, npcTold: 5 })); });
 await p.goto('file://' + process.argv[2]); await p.waitForTimeout(2200);
 const go = (f, k) => p.evaluate(([f, k]) => { const r = newRun(false); r.floor = f; r.roomKind = k; game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('GameScene', { run: r }); }, [f, k]);
 const keys = () => p.evaluate(() => Object.keys(game.textures.list));
 await go(7, 'normal'); await p.waitForTimeout(2500); await go(7, 'normal'); await p.waitForTimeout(2500); const a = await keys();
 const kinds = ['normal', 'elite', 'swarm', 'dark', 'trap', 'shop', 'rest', 'normal', 'elite', 'swarm', 'dark', 'trap'];
 for (const k of kinds) { await go(7, k); await p.waitForTimeout(1800); await p.evaluate(() => { const s = game.scene.getScene('GameScene'); s.enemies.getChildren().slice().forEach(e => { try { s.hitEnemy(e, 99999, {}); } catch (x) {} }); }); await p.waitForTimeout(1200); }
 await go(7, 'normal'); await p.waitForTimeout(2500); const c = await keys(); const added = c.filter(k => !a.includes(k));
 console.log('before', a.length, 'after', c.length, 'added', added.length); console.log(added.slice(0, 40).join(' | ')); console.log('errors', errs.length); await b.close(); })();
