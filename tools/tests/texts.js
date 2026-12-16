// 列出关卡里某一刻屏幕上所有可见的文字（画布文字 + DOM），用来检查文字是不是太多
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
 const lang = process.argv[3] || 'zh', phone = process.argv[4] === 'phone', fl = +(process.argv[5] || 8);
 const p = await (await b.newContext(phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 800 } })).newPage();
 await p.addInitScript((l) => { localStorage.setItem('nightlab-lang', l); localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, entries: 9, npcTold: 5 })); }, lang);
 await p.goto('file://' + process.argv[2]); await p.waitForTimeout(2200);
 await p.evaluate((fl) => { const r = newRun(false); r.floor = fl; r.roomKind = 'normal'; game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('GameScene', { run: r }); }, fl); await p.waitForTimeout(2500);
 const list = () => p.evaluate(() => { const s = game.scene.getScene('GameScene'); const out = []; s.children.list.forEach(function w(o) { if (o.list) o.list.forEach(w); if (o.type === 'Text' && o.visible && o.alpha > 0.05 && o.text.trim()) out.push([Math.round(o.x), Math.round(o.y), o.style.fontSize, o.text.replace(/\n/g, ' / ').slice(0, 70)]); }); const dom = [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && e.textContent.trim() && e.offsetParent && e.tagName !== 'SCRIPT' && e.tagName !== 'STYLE').map(e => e.textContent.trim().slice(0, 50)); return { out, dom, chars: out.reduce((a, x) => a + x[3].length, 0) }; });
 const a = await list(); console.log('START chars', a.chars); a.out.forEach(x => console.log(' ', x.join(' | '))); console.log(' DOM', JSON.stringify(a.dom));
 await p.screenshot({ path: `/tmp/nl/tx-${lang}-${phone ? 'p' : 'd'}-start.png` });
 await p.waitForTimeout(11000); const c = await list(); console.log('IDLE chars', c.chars); c.out.forEach(x => console.log(' ', x.join(' | ')));
 await p.screenshot({ path: `/tmp/nl/tx-${lang}-${phone ? 'p' : 'd'}-idle.png` });
 await p.evaluate(() => { const s = game.scene.getScene('GameScene'); s.enemies.getChildren().slice().forEach(e => { try { s.hitEnemy(e, 99999, {}); } catch (x) {} }); }); await p.waitForTimeout(2500);
 const d = await list(); console.log('CLEARED chars', d.chars); d.out.forEach(x => console.log(' ', x.join(' | ')));
 await p.screenshot({ path: `/tmp/nl/tx-${lang}-${phone ? 'p' : 'd'}-clear.png` });
 await b.close(); })();
