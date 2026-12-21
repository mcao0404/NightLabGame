// 打开背包和改装面板，打印标题行和“下一阶”一行（英文）
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
 await p.addInitScript(() => { localStorage.setItem('nightlab-lang', 'en'); localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, entries: 9, npcTold: 5 })); });
 await p.goto('file://' + process.argv[2]); await p.waitForTimeout(2200);
 await p.evaluate(() => { const r = newRun(false); r.floor = 3; game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('GameScene', { run: r }); document.body.classList.remove('hub'); }); await p.waitForTimeout(2200);
 await p.keyboard.press('t'); await p.waitForTimeout(900); console.log('bag:', await p.evaluate(() => (document.querySelector('#sheet .rule') || {}).textContent)); await p.keyboard.press('Escape'); await p.waitForTimeout(600);
 await p.keyboard.press('g'); await p.waitForTimeout(900); console.log('forge:', await p.evaluate(() => { const t = document.querySelector('#sheet').innerText; const m = t.match(/Next tier[^\n]*/); return [(document.querySelector('#sheet .rule') || {}).textContent, m && m[0]]; }), errs); await b.close(); })();
// 暂停面板标题里的层数
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
 await p.addInitScript(() => { localStorage.setItem('nightlab-lang', 'en'); localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, entries: 9, npcTold: 5 })); });
 await p.goto('file://' + process.argv[2]); await p.waitForTimeout(2200);
 await p.evaluate(() => { const r = newRun(false); r.floor = 3; game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('GameScene', { run: r }); document.body.classList.remove('hub'); }); await p.waitForTimeout(2200);
 await p.evaluate(() => game.scene.getScene('GameScene').pauseGame()); await p.waitForTimeout(900); console.log('pause:', await p.evaluate(() => (document.querySelector('#sheet .rule') || {}).textContent)); await b.close(); })();
