/* ============================================================
   语言切换（中文 / English）—— 显示层翻译，不改游戏原有文字和逻辑
   L10N_DICT 是「中文 → 英文」对照表；游戏照常用中文运行，
   只在把字画到屏幕上之前换成英文。右上角按钮随时切换。
   ============================================================ */
(function(){
  var DICT = __DICT__, PATS = __PATS__, VERSION = '__VERSION__';
  var CJK = /[\u3400-\u9fff]/;
  var lang = 'zh';
  try { lang = localStorage.getItem('nightlab-lang') || ((navigator.language||'zh').toLowerCase().indexOf('zh')===0 ? 'zh' : 'en'); } catch(e){}
  var keys = Object.keys(DICT).filter(function(k){return k.length>=2;}).sort(function(a,b){return b.length-a.length;});
  var esc = function(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');};
  var BIG = new RegExp(keys.map(esc).join('|'),'g');
  var pats = PATS.map(function(p){return [new RegExp('^'+p[0]+'$'), p[1]];});
  var RULES = [
    [/第\s*(\d+)\s*\/\s*([^\s层]+)\s*层/g,'Floor $1 / $2'],[/第\s*(\d+)\s*层/g,'Floor $1'],[/第\s*(\d+)\s*夜/g,'Night $1'],[/第\s*(\d+)\s*区/g,'Zone $1'],
    [/第\s*(\d+)\s*级/g,'Lv $1'],[/(\d+)\s*级/g,'Lv $1'],[/(\d+(?:\.\d+)?)\s*秒/g,'$1 s'],
    [/(\d+)\s*次/g,'$1×'],[/(\d+)\s*层/g,'$1 F'],[/(\d+)\s*[点颗只块件个枚]/g,'$1'],[/(\d+)\s*阶/g,'T$1']
  ];
  var PUNCT = {'「':" '",'」':"' ",'，':', ','。':'. ','：':': ','；':'; ','！':'! ','？':'? ','（':' (','）':') ','、':', ','“':"'",'”':"'",'　':'  ','《':"'",'》':"'"};
  var cache = new Map();
  function core(s){
    var hit = DICT[s]; if (hit !== undefined) return hit;
    /* 句末少了句号的整句；一字一空格的大标题 */
    if (!/[。！？.!?]$/.test(s)){ hit = DICT[s+'。']; if (hit !== undefined) return hit.replace(/\.$/,''); }
    if (/^[\u3400-\u9fff]( [\u3400-\u9fff])+$/.test(s)){ hit = DICT[s.replace(/ /g,'')]; if (hit !== undefined) return hit; }
    for (var i=0;i<pats.length;i++){ var m = s.match(pats[i][0]); if (m) return pats[i][1].replace(/\$(\d)/g,function(_,n){return tr(m[+n]);}); }
    if (s.indexOf('\n')>=0){ return s.split('\n').map(function(x){return tr(x);}).join('\n'); }
    /* v1.30.1：「第 N 层/夜/区/级」如果被词典里泛用的「第 」抢先变成了 No.，就改成先换这几条规则再查词典 */
    var out = s.replace(BIG,function(k){return DICT[k];});
    if (/No\.\s?\d/.test(out)){ var alt = s; for (var j0=0;j0<5;j0++) alt = alt.replace(RULES[j0][0],RULES[j0][1]); alt = alt.replace(BIG,function(k){return DICT[k];}); if (!CJK.test(alt)) out = alt; }
    out = out.replace(/([a-z])(\d)/g,'$1 $2').replace(/(\d)([A-Za-z]{2,})/g,'$1 $2');
    for (var j=0;j<RULES.length;j++) out = out.replace(RULES[j][0],RULES[j][1]);
    if (CJK.test(out)) out = out.replace(/[一二三四五六七八九十]/g,function(c){return DICT[c]!==undefined?DICT[c]:c;});
    out = out.replace(/(^|[^\u3400-\u9fff])([\u3400-\u9fff])(?![\u3400-\u9fff])/g,function(all,pre,c){return DICT[c]!==undefined?pre+DICT[c]:all;});
    out = out.replace(/[「」，。：；！？（）、“”《》]/g,function(c){return PUNCT[c];});
    return out.replace(/ {2,}(?=[,.;:!?')])/g,'').replace(/ +([,.;:!?])/g,'$1').replace(/\( +/g,'(').replace(/ +\)/g,')');
  }
  function tr(s){
    if (lang!=='en' || typeof s!=='string' || !CJK.test(s)) return s;
    var c = cache.get(s); if (c!==undefined) return c;
    var m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
    var r = m[1]+core(m[2]).replace(/^ +(?=')/,'')+m[3];
    if (cache.size>20000) cache.clear();
    cache.set(s,r); return r;
  }
  window.L10N = {tr:tr, get lang(){return lang;}, set:setLang, version:VERSION};

  /* ---------- Phaser 画布上的字 ---------- */
  if (window.Phaser && Phaser.GameObjects && Phaser.GameObjects.Text){
    var TP = Phaser.GameObjects.Text.prototype, orig = TP.setText;
    TP.setText = function(v){
      if (Array.isArray(v)) v = v.join('\n');
      if (v===undefined||v===null) v='';
      v = String(v);
      this.__zh = v;
      var st = this.style;
      if (lang!=='en' || !CJK.test(v)){
        if (this.__fs0){ st.fontSize = this.__fs0; this.__fs0 = 0; st.update(true); }
        return orig.call(this,v);
      }
      var en = tr(v);
      if (en===this._text && !this.__refit) return this; this.__refit=0;
      try{
        if (this.__fs0){ st.fontSize = this.__fs0; this.__fs0 = 0; st.update(true); }
        var wrap = st.wordWrapWidth;
        orig.call(this,v); var wz = this.width, hz = this.height;
        orig.call(this,en);
        var k = 1;
        if (!wrap){ var lim = Math.max(wz*1.12+6, this.__roomW||0); if (this.width > lim) k = lim/this.width; }
        else if (this.height > hz*1.35+4) k = Math.sqrt((hz*1.35+4)/this.height);
        if (k<1){
          var px = parseFloat(st.fontSize)||16;
          this.__fs0 = st.fontSize;
          st.fontSize = Math.max(9, Math.round(px*Math.max(k,0.58)))+'px';
          st.update(true);
        }
      }catch(e){ orig.call(this,en); }
      return this;
    };
  }
  function eachText(fn){
    var games = []; try { if (game instanceof Phaser.Game) games = [game]; } catch(e){}
    games.forEach(function(g){
      if (!g || !g.scene) return;
      g.scene.scenes.forEach(function(sc){
        var walk = function(list){ (list||[]).forEach(function(o){
          if (!o) return;
          if (o.type==='Text' && typeof o.__zh==='string') fn(o);
          if (o.list && o.type==='Container') walk(o.list);
        }); };
        if (sc.sys && sc.sys.displayList) walk(sc.sys.displayList.list);
      });
    });
  }

  /* ---------- 网页菜单（DOM）上的字 ---------- */
  var zhOf = new WeakMap(), ATTRS = ['title','placeholder','aria-label','alt'];
  function skip(n){ var p = n.parentNode; return !p || p.nodeName==='SCRIPT' || p.nodeName==='STYLE' || p.nodeName==='TEXTAREA' || (p.closest && p.closest('#l10nBtn')); }
  function doText(n){
    if (skip(n)) return;
    var cur = n.nodeValue, rec = zhOf.get(n);
    if (rec && rec.en===cur && lang==='en') return;
    if (!rec || (rec.en!==cur && rec.zh!==cur)) { if (!CJK.test(cur)) { if (rec) zhOf.delete(n); return; } rec = {zh:cur,en:null}; zhOf.set(n,rec); }
    if (lang==='en'){ rec.en = (rec.zh.trim()==='爆' && n.parentNode.closest && n.parentNode.closest('#btn-ult')) ? 'Ult' : tr(rec.zh); if (cur!==rec.en) n.nodeValue = rec.en; }
    else if (cur!==rec.zh) n.nodeValue = rec.zh;
  }
  function doAttrs(el){
    if (!el.getAttribute) return;
    for (var i=0;i<ATTRS.length;i++){
      var a = ATTRS[i], v = el.getAttribute(a); if (v===null) continue;
      var store = el.__zhA || (el.__zhA = {}), rec = store[a];
      if (!rec || (rec.en!==v && rec.zh!==v)) { if (!CJK.test(v)) continue; rec = store[a] = {zh:v,en:null}; }
      var want = lang==='en' ? (rec.en = tr(rec.zh)) : rec.zh;
      if (v!==want) el.setAttribute(a,want);
    }
  }
  function sweep(root){
    if (!root) return;
    if (root.nodeType===3) return doText(root);
    if (root.nodeType!==1) return;
    doAttrs(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT), n;
    while ((n = w.nextNode())) { if (n.nodeType===3) doText(n); else doAttrs(n); }
  }
  var titleZh = document.title;
  new MutationObserver(function(ms){
    for (var i=0;i<ms.length;i++){
      var m = ms[i];
      if (m.type==='characterData') doText(m.target);
      else if (m.type==='attributes') doAttrs(m.target);
      else for (var j=0;j<m.addedNodes.length;j++) sweep(m.addedNodes[j]);
    }
  }).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});

  /* ---------- 切换按钮 ---------- */
  var btn;
  function paint(){
    document.documentElement.lang = lang==='en' ? 'en' : 'zh-CN';
    document.documentElement.classList.toggle('l10n-en', lang==='en');
    document.title = lang==='en' ? tr(titleZh) : titleZh;
    if (btn) btn.innerHTML = '<b>'+(lang==='en'?'中文':'EN')+'</b><small>v'+VERSION+'</small>';
    if (btn) btn.setAttribute('aria-label', lang==='en' ? '切换到中文' : 'Switch to English');
  }
  function setLang(l){
    lang = l==='en' ? 'en' : 'zh';
    try{ localStorage.setItem('nightlab-lang',lang); }catch(e){}
    paint(); sweep(document.body);
    eachText(function(o){ try{ o.setText(o.__zh); }catch(e){} });
  }
  function boot(){
    var css = document.createElement('style');
    css.textContent = '#l10nBtn{position:fixed;z-index:99999;top:42%;left:calc(4px + env(safe-area-inset-left,0px));flex-direction:column;align-items:center;gap:0;display:flex;gap:6px;align-items:baseline;padding:4px 7px;border:1px solid rgba(160,220,255,.35);border-radius:10px;background:rgba(6,24,40,.62);color:#cfeaff;font:600 12px/1.3 system-ui,sans-serif;cursor:pointer;opacity:.6;-webkit-tap-highlight-color:transparent}#l10nBtn:hover,#l10nBtn:focus{opacity:1}#l10nBtn small{font-weight:400;font-size:10px;opacity:.7}'
      + 'html.l10n-en body{word-break:normal;overflow-wrap:anywhere;letter-spacing:normal}html.l10n-en button,html.l10n-en h1,html.l10n-en h2,html.l10n-en h3,html.l10n-en strong,html.l10n-en small,html.l10n-en b,html.l10n-en span,html.l10n-en p{letter-spacing:normal}html.l10n-en .pad-label,html.l10n-en .pad{font-size:11px}';
    document.head.appendChild(css);
    btn = document.createElement('button'); btn.id = 'l10nBtn'; btn.type = 'button';
    btn.addEventListener('click',function(e){ e.stopPropagation(); setLang(lang==='en'?'zh':'en'); btn.blur(); });
    ['pointerdown','mousedown','touchstart','keydown','keyup'].forEach(function(t){ btn.addEventListener(t,function(e){e.stopPropagation();}); });
    document.body.appendChild(btn);
    paint(); sweep(document.body);
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded',boot);
})();
