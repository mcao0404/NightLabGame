// 大厅截图 + 文字清单：node hubshot.js <built.html> <zh|en> [phone]
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
 const lang = process.argv[3] || 'zh', phone = process.argv[4] === 'phone';
 const p = await (await b.newContext(phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 800 } })).newPage();
 const errs = []; p.on('pageerror', e => errs.push(e.message));
 await p.addInitScript((l) => { localStorage.setItem('nightlab-lang', l); localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, entries: 9, npcTold: 5, stones: 120 })); }, lang);
 await p.goto('file://' + process.argv[2]); await p.waitForTimeout(3500);
 const t = await p.evaluate(() => { const s = game.scene.getScenes(true)[0]; const out = [s.scene.key]; s.children.list.forEach(function w(o) { if (o.list) o.list.forEach(w); if (o.type === 'Text' && o.visible && o.alpha > 0.05 && o.text.trim()) out.push(Math.round(o.x) + ',' + Math.round(o.y) + ' ' + Math.round(parseInt(o.style.fontSize) * o.scaleX) + 'px w' + Math.round(o.displayWidth) + ' ' + o.text.replace(/\n/g, ' / ').slice(0, 60)); }); return out; });
 t.forEach(x => console.log('  ', x)); await p.screenshot({ path: `/tmp/nl/hub-${lang}-${phone ? 'p' : 'd'}.png` }); console.log('errors', errs); await b.close(); })();
