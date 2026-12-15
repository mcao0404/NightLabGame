// 深夜实验室巡检：逐层 × 各种房间打开，清场，记录报错和每帧耗时
const { chromium } = require('playwright');
const FILE = process.argv[2]; const phone = process.argv[3] === 'phone';
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext(phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage(); const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
  page.on('pageerror', e => errors.push('PAGEERR ' + String(e.stack || e).slice(0, 500)));
  await page.addInitScript(() => { try { if (!localStorage.getItem('nightshift-biolab-meta')) localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 1, maxDifficulty: 2, entries: 9, npcTold: 5, taught: { pet: true, bag: true } })); } catch (e) {} });
  await page.goto('file://' + FILE, { waitUntil: 'load' }); await page.waitForTimeout(2500);
  const S = (fn, arg) => page.evaluate(`(()=>{const s=game.scene.getScene('GameScene');return (${fn})(s,${JSON.stringify(arg ?? null)})})()`);
  await page.evaluate(() => { const r = newRun(false); game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('GameScene', { run: r });
    // 每帧逻辑耗时
    window.__ft = []; const st = game.loop.callback; game.loop.callback = function (t, d) { const a = performance.now(); st(t, d); window.__ft.push(performance.now() - a); }; });
  await page.waitForTimeout(2500);
  console.log('started', await S(`s=>({active:s.sys.isActive(),floor:s.run&&s.run.floor,kind:s.run&&s.run.roomKind})`), errors.slice(0, 5));
  const kinds = await page.evaluate(() => Object.keys(CONFIG.ROOM_KINDS).filter(k => k !== 'boss'));
  const bad = [], slow = [];
  for (let f = 1; f <= 55; f++) {
    const kind = f % 5 === 0 ? 'boss' : kinds[f % kinds.length]; const n = errors.length;
    await S(`(s,a)=>{window.__ft=[];s.run.floor=a.f;s.run.roomKind=a.kind;s.run.route=null;s.run.endless=a.f>50;s.run.hp=s.run.stats.maxHp;s.run.routeShown=1e9;s.scene.restart({run:s.run})}`, { f, kind });
    await page.waitForTimeout(f % 5 === 0 ? 2200 : 1200);
    await page.keyboard.press('Enter'); await page.waitForTimeout(200);
    // 打一会儿：让敌人动起来，再清场
    await page.waitForTimeout(600);
    const ok = await S(`s=>s.sys.isActive()&&!!s.run.roomKind&&Number.isFinite(s.player.x)`).catch(e => false);
    await S(`s=>{try{s.enemies.getChildren().filter(e=>e.active).forEach(e=>s.hitEnemy(e,99999,{}));}catch(e){console.error('KILLERR '+e.stack)}}`).catch(() => {});
    await page.waitForTimeout(700);
    const ft = await page.evaluate(() => { const a = window.__ft.slice(5).sort((x, y) => x - y); return a.length ? { n: a.length, med: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), max: +a[a.length - 1].toFixed(1) } : null; });
    if (!ok || errors.length > n) bad.push(f + ':' + kind + ' ' + errors.slice(n, n + 2).join(' | '));
    if (ft) slow.push([f, kind, ft.med, ft.p95, ft.max]);
  }
  console.log('BAD', bad.length); bad.forEach(b => console.log('  ' + b));
  slow.sort((a, b) => b[3] - a[3]); console.log('slowest p95 (floor,kind,med,p95,max ms):'); slow.slice(0, 8).forEach(x => console.log('  ' + x.join(' ')));
  const meds = slow.map(x => x[2]).sort((a, b) => a - b); console.log('median of medians', meds[meds.length >> 1]);
  const uniq = [...new Set(errors)]; console.log('unique errors', uniq.length); uniq.slice(0, 15).forEach(e => console.log('  ' + e));
  await browser.close();
})();
