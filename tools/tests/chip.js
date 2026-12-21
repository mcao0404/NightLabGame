// 手机上的状态小条不能压住技能栏和按钮：node chip.js <built.html> [zh|en]
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
 const lang = process.argv[3] || 'en';
 const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
 await p.addInitScript((l) => { localStorage.setItem('nightlab-lang', l); localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, entries: 9, npcTold: 5 })); }, lang);
 await p.goto('file://' + process.argv[2]); await p.waitForTimeout(2200);
 await p.evaluate(() => { const r = newRun(false); r.floor = 12; game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('GameScene', { run: r }); document.body.classList.remove('hub'); }); await p.waitForTimeout(2500);
 await p.evaluate(() => { const s = game.scene.getScene('GameScene'); s.fog = 2; s.fogUntil = s.clock + 9000; s.lastTag = ''; s.paintFate(); }); await p.waitForTimeout(400);
 const r = await p.evaluate(() => { const box = e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; }; const sm = document.querySelector('#satchel small'); const cv = document.querySelector('canvas').getBoundingClientRect(), k = cv.width / 960; const s = game.scene.getScene('GameScene'); const hud = [s.skillHud, s.lampText].map(t => { const bb = t.getBounds(); return [Math.round(cv.left + bb.x * k), Math.round(cv.top + bb.y * k), Math.round(cv.left + bb.right * k), Math.round(cv.top + bb.bottom * k)]; }); const others = [...document.querySelectorAll('#satchel b,#temper,.pad')].filter(e => e.offsetParent).map(box); return { chip: box(sm), text: sm.textContent, hud, others }; });
 const hit = (a, c) => a[0] < c[2] && c[0] < a[2] && a[1] < c[3] && c[1] < a[3]; const over = r.hud.concat(r.others).filter(c => hit(r.chip, c));
 console.log(lang, JSON.stringify(r.chip), r.text, 'overlaps', JSON.stringify(over), over.length ? 'BAD' : 'ok', errs); await p.screenshot({ path: '/tmp/nl/chip-' + lang + '.png' }); await b.close(); })();
