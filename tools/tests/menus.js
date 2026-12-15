// 英文下逐个打开大厅菜单：找没翻译的中文、撑出格子的文字
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const phone = process.argv[3] === 'phone';
  const page = await (await browser.newContext(phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 800 } })).newPage(); const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); }); page.on('pageerror', e => errors.push(String(e.stack || e).slice(0, 400)));
  await page.addInitScript(() => { localStorage.setItem('nightlab-lang', 'en'); if (!localStorage.getItem('nightshift-biolab-meta')) localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, maxDifficulty: 3, entries: 9, npcTold: 5, stones: 500 })); });
  await page.goto('file://' + process.argv[2]); await page.waitForTimeout(2500);
  await page.evaluate(() => { game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('HubScene'); }); await page.waitForTimeout(1500);
  const ids = await page.evaluate(() => HUB_SPOTS.map(s => s.id).concat(['settings', 'inn']));
  const seen = new Set();
  for (const id of ids) {
    const n = errors.length;
    await page.evaluate((id) => { try { INK.act(id); } catch (e) { console.error('ACT ' + id + ' ' + e.message); } }, id); await page.waitForTimeout(1200);
    const r = await page.evaluate(() => {
      const C = /[㐀-鿿]/; const out = { cjk: [], over: [], scene: game.scene.getScenes(true).map(s => s.scene.key).join(',') };
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t;
      while (t = w.nextNode()) { const el = t.parentElement; if (!el || !el.offsetParent || el.closest('#l10nBtn') || el.closest('script,style')) continue; const s = t.nodeValue.trim(); if (s && C.test(s)) out.cjk.push(s.slice(0, 50)); }
      document.querySelectorAll('button, .card, b, h2, h3, summary, td, th, li, span').forEach(el => { if (!el.offsetParent) return; const cs = getComputedStyle(el); if (cs.overflow === 'visible' && el.scrollWidth > el.clientWidth + 3 && el.clientWidth > 20 && el.children.length === 0) out.over.push(el.innerText.slice(0, 40) + ' [' + el.scrollWidth + '>' + el.clientWidth + ']'); });
      // 画布里的字
      game.scene.getScenes(true).forEach(sc => sc.children.list.forEach(function f(o) { if (o.list) o.list.forEach(f); if (o.type === 'Text' && o.visible && o.alpha > 0 && C.test(o.text)) out.cjk.push('[canvas] ' + o.text.slice(0, 50)); }));
      return out;
    });
    const cj = r.cjk.filter(x => !seen.has(x)); cj.forEach(x => seen.add(x));
    console.log('== ' + id + ' (' + r.scene + ')', errors.length > n ? 'ERR ' + errors.slice(n).join('|') : '');
    if (cj.length) console.log('  CJK:', JSON.stringify(cj.slice(0, 25)));
    if (r.over.length) console.log('  OVER:', JSON.stringify([...new Set(r.over)].slice(0, 10)));
    await page.screenshot({ path: `/tmp/nl/menu-${id}${phone ? '-p' : ''}.png` });
    // 关掉
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    await page.evaluate(() => { if (!game.scene.isActive('HubScene')) { game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('HubScene'); } }); await page.waitForTimeout(700);
  }
  console.log('errors', [...new Set(errors)].slice(0, 8)); await browser.close();
})();
