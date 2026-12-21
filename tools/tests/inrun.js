// 局内菜单巡检（英文）：暂停、路线、背包、改装、选成果、采购、事件、结算
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const phone = process.argv[3] === 'phone', tag = phone ? '-p' : '';
  const page = await (await browser.newContext(phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 800 } })).newPage(); const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); }); page.on('pageerror', e => errors.push(String(e.stack || e).slice(0, 400)));
  await page.addInitScript(() => { localStorage.setItem('nightlab-lang', 'en'); if (!localStorage.getItem('nightshift-biolab-meta')) localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 2, maxDifficulty: 3, entries: 9, npcTold: 5, stones: 500 })); });
  await page.goto('file://' + process.argv[2]); await page.waitForTimeout(2500);
  const S = (fn) => page.evaluate(`(()=>{const s=game.scene.getScene('GameScene');return (${fn})(s)})()`);
  await page.evaluate(() => { const r = newRun(false); r.coins = 200; game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('GameScene', { run: r }); });
  await page.waitForTimeout(2500);
  const seen = new Set();
  const snap = async (name) => {
    await page.waitForTimeout(900);
    const r = await page.evaluate(() => { const C = /[㐀-鿿]/, out = { cjk: [], over: [] }; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t;
      while (t = w.nextNode()) { const el = t.parentElement; if (!el || !el.offsetParent || el.closest('#l10nBtn') || el.closest('script,style')) continue; const s = t.nodeValue.trim(); if (s && C.test(s)) out.cjk.push(s.slice(0, 50)); }
      document.querySelectorAll('button, b, h2, h3, summary, td, th, li, span').forEach(el => { if (!el.offsetParent) return; if (getComputedStyle(el).overflow === 'visible' && el.scrollWidth > el.clientWidth + 3 && el.clientWidth > 20 && el.children.length === 0) out.over.push(el.innerText.slice(0, 40) + ' [' + el.scrollWidth + '>' + el.clientWidth + ']'); });
      game.scene.getScenes(true).forEach(sc => sc.children.list.forEach(function f(o) { if (o.list) o.list.forEach(f); if (o.type === 'Text' && o.visible && o.alpha > 0 && C.test(o.text)) out.cjk.push('[canvas] ' + o.text.slice(0, 50)); if (o.type === 'Text' && o.visible && o.alpha > 0 && parseFloat(o.style.fontSize) <= 10 && o.text.length > 3) out.over.push('[tiny ' + o.style.fontSize + '] ' + o.text.slice(0, 40)); }));
      return out; });
    const cj = r.cjk.filter(x => !seen.has(x)); cj.forEach(x => seen.add(x));
    console.log('== ' + name + (cj.length ? '\n  CJK: ' + JSON.stringify(cj.slice(0, 20)) : '') + (r.over.length ? '\n  OVER: ' + JSON.stringify([...new Set(r.over)].slice(0, 12)) : ''));
    await page.screenshot({ path: `/tmp/nl/in-${name}${tag}.png` });
  };
  const room = async (kind, f) => { await S(`s=>{s.run.floor=${f};s.run.roomKind='${kind}';s.run.route=null;s.run.routeShown=1e9;s.run.hp=s.run.stats.maxHp;s.scene.restart({run:s.run})}`); await page.waitForTimeout(1900); };
  const close = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(600); await page.evaluate(() => { const s = game.scene.getScene('GameScene'); if (s.sys.isPaused()) { game.scene.stop('PauseScene'); s.scene.resume(); } }); await page.waitForTimeout(300); };
  await room('normal', 3); await page.keyboard.press('Enter');
  await S(`s=>s.pauseGame()`); await snap('pause'); await close();
  await S(`s=>s.pauseGame('route')`); await snap('route'); await close();
  await page.keyboard.press('t'); await snap('bag'); await close();
  await page.keyboard.press('g'); await snap('forge'); await close();
  // 清场 → 进门 → 选成果
  for (let i = 0; i < 8; i++) { await S(`s=>{s.hurtPlayer=()=>{};s.enemies.getChildren().filter(e=>e.active).forEach(e=>s.hitEnemy(e,99999,{}))}`); await page.waitForTimeout(500); if (await S(`s=>s.cleared`)) break; }
  await page.waitForTimeout(1500); await snap('portals');
  await S(`s=>{const po=s.portals.getChildren().filter(x=>x.active);s.enterPortal(s.player,po[0])}`); await page.waitForTimeout(1500); await snap('cards');
  console.log('state', await S(`s=>({ch:s.choosing,mode:s.choiceMode,scenes:game.scene.getScenes(true).map(x=>x.scene.key).join(',')})`));
  for (const k of ['shop', 'event', 'rest', 'forge', 'risk', 'treasure', 'spring', 'altar']) { if (!(await page.evaluate((k) => !!CONFIG.ROOM_KINDS[k], k))) { console.log('no kind', k); continue; } await page.evaluate(() => { const s = game.scene.getScene('GameScene'); if (!s.sys.isActive()) { game.scene.getScenes(true).forEach(x => game.scene.stop(x.scene.key)); game.scene.start('GameScene', { run: s.run }); } }); await page.waitForTimeout(800); await room(k, 4); await page.waitForTimeout(1200); await snap('room-' + k); }
  await S(`s=>{s.run.hp=0;s.gameOver()}`); await page.waitForTimeout(2500); await snap('gameover');
  console.log('errors', [...new Set(errors)].slice(0, 8)); await browser.close();
})();
