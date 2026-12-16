// 新玩家第一次打开：从封面一路点进第一局，逐步截图，查报错和漏翻
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const lang = process.argv[3] || 'en', phone = process.argv[4] === 'phone';
  const page = await (await browser.newContext(phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 800 } })).newPage(); const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); }); page.on('pageerror', e => errors.push(String(e.stack || e).slice(0, 400)));
  await page.addInitScript((l) => { if (!sessionStorage.s) { localStorage.clear(); sessionStorage.s = 1; } localStorage.setItem('nightlab-lang', l); }, lang);
  await page.goto('file://' + process.argv[2]); await page.waitForTimeout(2500);
  const state = () => page.evaluate(() => { const C = /[㐀-鿿]/; const vis = [...document.querySelectorAll('button')].filter(e => e.offsetParent && e.id !== 'l10nBtn' && !e.closest('#touch') && getComputedStyle(e).visibility !== 'hidden'); const cj = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t; while (t = w.nextNode()) { const el = t.parentElement; if (!el || !el.offsetParent || el.closest('#l10nBtn,script,style')) continue; const s = t.nodeValue.trim(); if (s && C.test(s)) cj.push(s.slice(0, 40)); }
    game.scene.getScenes(true).forEach(sc => sc.children.list.forEach(function f(o) { if (o.list) o.list.forEach(f); if (o.type === 'Text' && o.visible && o.alpha > 0 && C.test(o.text)) cj.push('[canvas] ' + o.text.slice(0, 40)); }));
    const g = game.scene.getScene('GameScene'); return { scenes: game.scene.getScenes(true).map(s => s.scene.key).join(','), sheet: !document.getElementById('sheet').hidden, btns: vis.slice(0, 8).map(e => (e.innerText || e.getAttribute('aria-label') || e.id).replace(/\s+/g, ' ').slice(0, 22)), cj, floor: g && g.run && g.sys.isActive() ? g.run.floor : null, guide: g && g.sys.isActive() ? !!g.guide : null }; });
  for (let i = 0; i < 9; i++) {
    const st = await state(); console.log(i, JSON.stringify({ ...st, cj: lang === 'en' ? st.cj.slice(0, 8) : undefined }));
    await page.screenshot({ path: `/tmp/nl/fresh-${lang}${phone ? 'p' : ''}-${i}.png` });
    if (st.floor) break;
    if (st.scenes === 'HubScene' && !st.sheet) { await page.evaluate(() => INK.act('dungeon')); await page.waitForTimeout(1500); continue; }
    // 点最显眼的按钮：.main / 第一张角色卡 / 第一个按钮
    const sel = ['#sheet button.main', '#sheet .member button', '#sheet .members button', '#sheet button[data-go]:not(.close):not(.return)', '#nav button', '#screen button'];
    let done = false; for (const s of sel) { const els = await page.$$(s); for (const el of els) { if (await el.isVisible()) { await el.click().catch(() => {}); done = true; break; } } if (done) break; }
    if (!done) { if (phone) await page.touchscreen.tap(422, 195); else await page.keyboard.press('Enter'); }
    await page.waitForTimeout(1800);
  }
  // 第一局：等 6 秒看引导
  await page.waitForTimeout(6000); await page.screenshot({ path: `/tmp/nl/fresh-${lang}${phone ? 'p' : ''}-run.png` }); const st = await state(); console.log('run', JSON.stringify({ ...st, cj: lang === 'en' ? st.cj.slice(0, 8) : undefined }));
  console.log('errors', [...new Set(errors)].slice(0, 6)); await browser.close();
})();
