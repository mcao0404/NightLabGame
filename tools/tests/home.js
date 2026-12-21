// 课题组（HomeScene）截图 + 文字清单：node home.js <built.html> <zh|en> [phone|portrait]
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const lang = process.argv[3] || 'zh', mode = process.argv[4] || 'desktop';
 const vp = mode === 'phone' ? { width: 844, height: 390 } : mode === 'portrait' ? { width: 390, height: 844 } : { width: 1280, height: 800 };
 const p = await (await b.newContext(mode === 'desktop' ? { viewport: vp } : { viewport: vp, hasTouch: true, isMobile: true })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
 await p.addInitScript((l) => { localStorage.setItem('nightlab-lang', l); localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, entries: 9, npcTold: 5, stones: 500 })); }, lang);
 await p.goto('file://' + process.argv[2]); await p.waitForTimeout(3000); await p.evaluate(() => INK.act('home')); await p.waitForTimeout(1800);
 const k = await p.evaluate(() => document.querySelector('canvas').getBoundingClientRect().width / 960);
 const t = await p.evaluate(() => { const s = game.scene.getScenes(true)[0]; const out = [s.scene.key]; s.children.list.forEach(function w(o) { if (o.list) o.list.forEach(w); if (o.type === 'Text' && o.visible && o.alpha > 0.05 && o.text.trim()) out.push([Math.round(o.x), Math.round(o.y), +(parseFloat(o.style.fontSize) * o.scaleX).toFixed(1), Math.round(o.displayWidth), o.text.replace(/\n/g, ' / ').slice(0, 50)]); }); return out; });
 console.log(t[0], 'canvas scale', k.toFixed(2)); const small = t.slice(1).filter(x => x[2] * k < 9); console.log('texts', t.length - 1, 'under 9 screen px:', small.length); small.slice(0, 14).forEach(x => console.log('  ', (x[2] * k).toFixed(1) + 'px', x.join(' | ')));
 await p.screenshot({ path: `/tmp/nl/home-${lang}-${mode}.png` }); console.log('errors', errs); await b.close(); })();
