// 各种房间截图 + 文字清单：node rooms.js <built.html> <zh|en> [phone] [kinds,comma] ；图在 /tmp/nl/rm-*.png
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
 const lang = process.argv[3] || 'zh', phone = process.argv[4] === 'phone', kinds = (process.argv[5] || 'treasure,spring,altar,trial,duel,swarm,dark').split(',');
 const p = await (await b.newContext(phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 800 } })).newPage();
 const errs = []; p.on('pageerror', e => errs.push(e.message));
 await p.addInitScript((l) => { localStorage.setItem('nightlab-lang', l); localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, entries: 9, npcTold: 5 })); }, lang);
 await p.goto('file://' + process.argv[2]); await p.waitForTimeout(2200);
 for (const k of kinds) { await p.evaluate((k) => { const r = newRun(false); r.floor = k === 'boss' ? 10 : 12; r.coins = 300; r.roomKind = k; game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('GameScene', { run: r }); document.body.classList.remove('hub'); }, k); await p.waitForTimeout(3200);
  const t = await p.evaluate(() => { const s = game.scene.getScene('GameScene'); const out = []; s.children.list.forEach(function w(o) { if (o.list) o.list.forEach(w); if (o.type === 'Text' && o.visible && o.alpha > 0.05 && o.text.trim()) out.push(Math.round(o.x) + ',' + Math.round(o.y) + ' ' + parseInt(o.style.fontSize) * +o.scaleX.toFixed(2) + 'px ' + o.text.replace(/\n/g, ' / ').slice(0, 60)); }); return out; });
  console.log('==', k); t.forEach(x => console.log('  ', x)); await p.screenshot({ path: `/tmp/nl/rm-${lang}-${phone ? 'p' : 'd'}-${k}.png` }); }
 console.log('errors', errs); await b.close(); })();
