// 论文发表证书检查：通关后先出证书（期刊随难度变），点“收下证书”后进结算；中英文、电脑和手机
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0;
 for (const lang of ['zh', 'en']) for (const [w, h] of [[1280, 800], [844, 390]]) for (const dif of (w === 1280 ? [1, 5, 10, 12] : [7])) { const p = await (await b.newContext(w < 900 ? { viewport: { width: w, height: h }, hasTouch: true, isMobile: true } : { viewport: { width: w, height: h } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript((l) => { localStorage.setItem('nightlab-lang', l); localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, entries: 9, npcTold: 5, maxDifficulty: 12 })); }, lang);
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(2200);
  await p.evaluate((dif) => { const r = newRun(false); r.floor = 50; r.difficulty = dif; game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('GameScene', { run: r }); }, dif); await p.waitForTimeout(2200);
  await p.evaluate(() => game.scene.getScene('GameScene').victory()); await p.waitForTimeout(3500);
  const fit = () => p.evaluate(() => { const pn = document.querySelector('#sheet .panel'); if (!pn) return null; const r = pn.getBoundingClientRect(); return { cls: pn.className, top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, text: pn.innerText.replace(/\s+/g, ' ').slice(0, 260) }; });
  const c = await fit(); if (dif === 10 || w === 844) await p.screenshot({ path: `/tmp/nl/cert-${lang}-${w}.png` });
  await p.click('#sheet .paperCert button').catch(() => {}); await p.waitForTimeout(700); const s2 = await fit();
  const saved = await p.evaluate(() => JSON.stringify(META.get().papers || null));
  const probs = []; if (!c || !/paperCert/.test(c.cls)) probs.push('no certificate'); else { if (c.bottom > c.vh || c.top < 0) probs.push('certificate overflows'); if (lang === 'en' && /[一-鿿]/.test(c.text)) probs.push('chinese left'); }
  if (!s2 || !/resultPanel/.test(s2.cls)) probs.push('no summary after certificate'); else if (s2.bottom > s2.vh) probs.push('summary overflows');
  if (errs.length) probs.push('errors ' + errs.join('|')); bad += probs.length;
  console.log(lang, w, 'difficulty', dif, '|', c && c.text, '| saved', saved, probs.length ? 'PROBLEMS ' + probs.join('; ') : 'ok'); await p.close(); }
 console.log('BAD', bad); await b.close(); })();
