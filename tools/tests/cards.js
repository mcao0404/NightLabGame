// 选成果卡片上的字号检查：node cards.js <built.html> <zh|en> [phone]。列出卡片上每段文字在屏幕上的实际字号，小于 9 像素算问题
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
 const lang = process.argv[3] || 'en', phone = process.argv[4] === 'phone'; let bad = 0; const errs = [];
 for (let n = 0; n < 4; n++) { const p = await (await b.newContext(phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 800 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript((l) => { localStorage.setItem('nightlab-lang', l); localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, entries: 9, npcTold: 5 })); }, lang);
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(2200);
  await p.evaluate((n) => { const r = newRun(false); r.floor = 3 + n * 4; r.coins = 99; game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('GameScene', { run: r }); document.body.classList.remove('hub'); }, n); await p.waitForTimeout(2200);
  for (let i = 0; i < 14; i++) { const done = await p.evaluate(() => { const s = game.scene.getScene('GameScene'); s.enemies.getChildren().slice().forEach(e => { try { s.hitEnemy(e, 99999, {}); } catch (x) {} }); return s.portals && s.portals.getChildren().filter(x => x.active).length; }); if (done) break; await p.waitForTimeout(600); }
  await p.waitForTimeout(700); await p.evaluate(() => { const s = game.scene.getScene('GameScene'); const po = s.portals.getChildren().filter(x => x.active); if (po[0]) s.enterPortal(s.player, po[0]); }); await p.waitForTimeout(1800);
  const r = await p.evaluate(() => { const s = game.scene.getScene('GameScene'), k = document.querySelector('canvas').getBoundingClientRect().width / 960, out = []; s.children.list.forEach(o => { if (o.type === 'Text' && o.visible && o.alpha > .5 && o.depth >= 32 && o.text.trim()) out.push([+(parseFloat(o.style.fontSize) * o.scaleX * k).toFixed(1), Math.round(o.displayWidth), Math.round(o.displayHeight), o.text.replace(/\n/g, ' / ').slice(0, 70)]); }); return out; });
  r.forEach(x => { if (x[0] < 9) { bad++; console.log('  SMALL', x.join(' | ')); } }); console.log('run', n, 'texts', r.length, 'smallest', Math.min(...r.map(x => x[0])));
  if (n === 0) await p.screenshot({ path: `/tmp/nl/cards-${lang}-${phone ? 'p' : 'd'}.png` }); await p.close(); }
 console.log(lang, phone ? 'phone' : 'desktop', 'BAD', bad, 'errors', errs.length, errs.slice(0, 2)); await b.close(); })();
