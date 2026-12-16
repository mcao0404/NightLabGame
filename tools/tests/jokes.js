// 科研梗检查：加载提示、楼层开场便签、暂停画面便签、倒下画面的一句话；中英文、电脑和手机
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0;
 for (const lang of ['zh', 'en']) for (const [w, h] of [[1280, 800], [844, 390]]) { const p = await (await b.newContext(w < 900 ? { viewport: { width: w, height: h }, hasTouch: true, isMobile: true } : { viewport: { width: w, height: h } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript((l) => { localStorage.setItem('nightlab-lang', l); localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, entries: 9, npcTold: 5 }));
   new MutationObserver(() => { const j = document.getElementById('loadJoke'); if (j && j.textContent) window.__loadJoke = j.textContent; }).observe(document, { childList: true, subtree: true, characterData: true }); }, lang);
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(2200);
  const out = { load: await p.evaluate(() => window.__loadJoke || null) };
  await p.evaluate(() => { const r = newRun(false); r.floor = 8; r.roomKind = 'normal'; game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('GameScene', { run: r }); }); await p.waitForTimeout(2500);
  out.tip = await p.evaluate(() => { const t = game.scene.getScene('GameScene').tipsText; return t && t.active ? { text: t.text, w: Math.round(t.displayWidth), bottom: Math.round(t.y + t.displayHeight), scale: +t.scaleX.toFixed(2), font: t.style.fontSize } : null; });
  if (w === 1280) await p.screenshot({ path: `/tmp/nl/jk-tip-${lang}.png` });
  await p.evaluate(() => game.scene.getScene('GameScene').pauseGame()); await p.waitForTimeout(900);
  out.pause = await p.evaluate(() => { const j = document.querySelector('#sheet .labJoke'), pn = document.querySelector('#sheet .panel'); return j ? { text: j.textContent, panelBottom: Math.round(pn.getBoundingClientRect().bottom), vh: innerHeight } : null; });
  await p.screenshot({ path: `/tmp/nl/jk-pause-${lang}-${w}.png` });
  await p.keyboard.press('Escape'); await p.waitForTimeout(600);
  await p.evaluate(() => { const s = game.scene.getScene('GameScene'); if (game.scene.isPaused('GameScene')) game.scene.resume('GameScene'); const m = META.get(); m.records = m.records || {}; Object.keys(HEROES).forEach(k => ['C', 'E', 'T'].forEach(x => m.records[k + x] = { floor: 30, kills: 9, wins: 0 })); s.run.hp = 0; s.gameOver(); }); await p.waitForTimeout(2600);
  out.over = await p.evaluate(() => { const v = document.querySelector('#sheet .verse'), pn = document.querySelector('#sheet .panel'); return v ? { text: v.textContent, panelBottom: Math.round(pn.getBoundingClientRect().bottom), vh: innerHeight } : null; });
  await p.screenshot({ path: `/tmp/nl/jk-over-${lang}-${w}.png` });
  const cjk = /[一-鿿]/; const probs = [];
  if (!out.load || out.tip || !out.pause || !out.over) probs.push('missing, or a floor-start note is back (removed in v1.20.0)');
  if (lang === 'en') for (const k of ['load', 'pause', 'over']) { const t = out[k] && (out[k].text || out[k]); if (t && cjk.test(t)) probs.push('chinese in ' + k); }
  for (const k of ['pause', 'over']) if (out[k] && out[k].panelBottom > out[k].vh) probs.push(k + ' panel overflows');
  if (errs.length) probs.push('errors ' + errs.join('|')); bad += probs.length;
  console.log(lang, w, JSON.stringify(out), probs.length ? 'PROBLEMS ' + probs.join('; ') : 'ok'); await p.close(); }
 console.log('BAD', bad); await b.close(); })();
