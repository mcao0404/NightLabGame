// 自动试玩：机器人一路打下去（不会倒下），记录每层用时、受伤、对象数量，抓报错
// node bot.js <built.html> <seconds>
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); }); page.on('pageerror', e => errors.push('PAGEERR ' + String(e.stack || e).slice(0, 500)));
  await page.addInitScript(() => { localStorage.setItem('nightlab-lang', 'zh'); if (!localStorage.getItem('nightshift-biolab-meta')) localStorage.setItem('nightshift-biolab-meta', JSON.stringify({ guided: true, lampTaught: true, clears: 1, entries: 9, npcTold: 5 })); });
  await page.goto('file://' + process.argv[2]); await page.waitForTimeout(2500);
  await page.evaluate(() => {
    const r = newRun(false); game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key)); game.scene.start('GameScene', { run: r });
    const B = window.__bot = { log: [], floor: 0, hits: 0, t0: 0, next: 0, idle: 0 };
    const A = Phaser.Math.Angle.Between, D = Phaser.Math.Distance.Between;
    game.events.on('step', () => {
      const s = game.scene.getScene('GameScene'); if (!s || !s.sys.isActive() || !s.player || !s.keys) return;
      const p = s.player, k = s.keys, now = s.clock, run = s.run;
      if (s.hurtPlayer.__w!==1 || B.key !== run.floor+run.roomKind) { B.key = run.floor+run.roomKind; if(s.hurtPlayer.__w!==1){ const h = s.hurtPlayer; s.hurtPlayer = function (d, src) { if (s.clock >= s.invincibleUntil && run.hp <= d + 1) run.hp = Math.min(run.stats.maxHp, d + 2); const b0 = run.hp, b2 = () => b0; const sh=s.shield; h.call(s, d, src); if (s.run.hp < run.hp + 0 && false) {} if (s.run.hp < b2() || s.shield < sh) B.hits++; }; s.hurtPlayer.__w=1;} B.hits = 0; B.t0 = performance.now(); B.cl = 0;
        B.log.push({ f: run.floor, k: run.roomKind, obj: s.children.list.length, tw: s.tweens.getTweens().length, tex: game.textures.getTextureKeys().length, mem: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : 0 }); }
      const L = B.log[B.log.length - 1];
      const set = (a) => { k.A.isDown = k.D.isDown = k.W.isDown = k.S.isDown = false; if (a === null) return; const c = Math.cos(a), n = Math.sin(a); if (c > .38) k.D.isDown = true; if (c < -.38) k.A.isDown = true; if (n > .38) k.S.isDown = true; if (n < -.38) k.W.isDown = true; };
      if (s.isGameOver) { L.dead = 1; return; }
      if (s.choosing) { set(null); if (now > B.next) { B.next = now + 600; try { if (s.choiceCards && s.choiceCards.length) { s.choiceReadyAt = 0; const c = s.choiceCards.find(c => !c.sold && !(c.up && c.up.can && !c.up.can(run)) && (!s.priceOf || s.choiceMode !== 'shop' || run.coins >= s.priceOf(c))); B.tries = (B.tries || 0) + 1; if (c && B.tries < 4) s.chooseCard(c); else { B.tries = 0; (s.closeShop || s.skipChoice || (() => {})).call(s); } } } catch (e) { console.error('BOTCHOOSE ' + e.stack); } } return; }
      B.tries = 0;
      if (s.cleared) { if (!L.ms) { L.ms = Math.round(performance.now() - B.t0); L.hits = B.hits; L.hp = run.hp; } const po = s.portals && s.portals.getChildren().filter(x => x.active); if (po && po.length && now > B.next) { B.next = now + 1500; try { s.enterPortal(p, po[Math.floor(Math.random() * po.length)]); } catch (e) { console.error('BOTPORTAL ' + e.stack); } } set(null); return; }
      const es = s.enemies.getChildren().filter(e => e.active); let t = null, bd = 1e9; es.forEach(e => { const d = D(p.x, p.y, e.x, e.y); if (d < bd) { bd = d; t = e; } });
      if (!t) { set(null); return; }
      let a = A(p.x, p.y, t.x, t.y); if (now > (B.chk||0)) { B.chk = now + 700; if (D(p.x,p.y,B.lx||0,B.ly||0) < 12 && bd > 140) { B.wa = a + (Math.random()<.5?1:-1)*(1.2+Math.random()*.8); B.wu = now + 650; } B.lx=p.x; B.ly=p.y; } if (now < (B.wu||0)) { set(B.wa); return; } set(bd > 70 + (t.displayWidth||0)/3 ? a : null); s.aimAngle = a; if (s.pointer) { } 
      if (bd < 130 + (t.displayWidth||0)/2 && now > B.next) { B.next = now + 230; s.attackPressed = true; s.useKeys = true; if (Math.random() < .12) s.dashPressed = true; if (Math.random() < .05) s.skillPressed = true; }
    });
  });
  const secs = +process.argv[3] || 150; let last = '', stuck = 0;
  for (let t = 0; t < secs; t += 5) {
    await page.waitForTimeout(5000);
    const st = await page.evaluate(() => { const s = game.scene.getScene('GameScene'); return { act: s.sys.isActive(), paused: s.sys.isPaused(), scenes: game.scene.getScenes(true).map(x => x.scene.key).join(','), f: s.run && s.run.floor, kind: s.run && s.run.roomKind, ch: !!s.choosing, mode: s.choiceMode, cl: !!s.cleared, en: (()=>{try{return s.enemies.countActive()}catch(e){return -1}})(), dom: [...document.querySelectorAll('button')].filter(e => e.offsetParent && e.id !== 'l10nBtn').slice(0, 6).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 14)) }; });
    const key = JSON.stringify(st); if (key === last) { stuck++; if (stuck === 3) { console.log('STUCK', key); await page.screenshot({ path: '/tmp/nl/stuck.png' }); } if (stuck >= 3) { await page.keyboard.press('Enter'); } } else stuck = 0; last = key;
    if (!st.act && st.dom.length && stuck >= 1) { const b = await page.$$('#sheet button, #screen button'); for (const x of b) { if (await x.isVisible()) { await x.click().catch(() => {}); break; } } }
  }
  const log = await page.evaluate(() => window.__bot.log);
  console.log('rooms', log.length, 'last floor', log.length && log[log.length - 1].f);
  log.forEach(l => console.log(JSON.stringify(l)));
  console.log('errors', [...new Set(errors)].slice(0, 12));
  await browser.close();
})();
