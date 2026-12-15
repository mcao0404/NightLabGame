// 用法：node build.js <原版html> <输出html> <版本号>
const fs=require('fs'),W=__dirname+'/';
const [src,out,ver]=process.argv.slice(2);
const zh=require(W+'strings.json');
const en=new Array(zh.length);
for(let i=1;i<=5;i++)for(const line of fs.readFileSync(W+'en'+i+'.txt','utf8').split('\n')){
  if(!line)continue;let t=line.indexOf('\t');if(t<0){en[+line]='';continue;}const idx=+line.slice(0,t);
  en[idx]=JSON.parse('"'+line.slice(t+1)+'"');}
const miss=zh.map((_,i)=>i).filter(i=>en[i]===undefined);if(miss.length)throw new Error('missing '+miss.slice(0,20));
for(let i=0;i<zh.length;i++){const a=JSON.stringify(zh[i]).slice(1,-1);} 
const D={},P=[],C=/[\u3400-\u9fff]/;
const put=(a,b)=>{a=a.trim();b=b.trim();if(!a||!C.test(a))return; if(!(a in D))D[a]=b;};
const TAG=/<[^>]*>|^[^<>]*>|<[^<>]*$/g, ATT=/(?:title|placeholder|aria-label|alt)=\\?"([^"\\]*)/g;
let bad=0;
zh.forEach((z,i)=>{const e=en[i];
  if(/[<>]/.test(z)){
    const za=z.split(TAG),ea=e.split(TAG);
    if(za.length!==ea.length){bad++;console.error('seg mismatch',i,za.length,ea.length);return;}
    za.forEach((s,k)=>put(s,ea[k]));
    const zt=[...z.matchAll(ATT)],et=[...e.matchAll(ATT)];
    zt.forEach((m,k)=>{if(et[k])put(m[1],et[k][1]);});
    return;}
  if(/\{[a-z]\}/.test(z)){
    const names=[];const re=z.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{([a-z])\}/g,(_,n)=>{names.push(n);return '([\\s\\S]+?)';});
    const rep=e.replace(/\{([a-z])\}/g,(_,n)=>'$'+(names.indexOf(n)+1));
    P.push([re,rep]);return;}
  // 首尾空白要保留（用于拼接），所以不 trim
  if(z.trim()!==z){ if(!(z in D))D[z]=e; const t=z.trim(); if(t.length<4||/^[，。·：（）「」、—]|[，。·：（）「」、—]$/.test(t))return; }
  put(z,e);
  if(z.indexOf('\n')>=0){const zl=z.split('\n'),el=e.split('\n');if(zl.length===el.length)zl.forEach((x,k)=>put(x,el[k]));else console.error('line mismatch',i);}
});
// 有些长说明在游戏里是一句一句分开显示的：句数对得上的，按句再存一份
zh.forEach((z,i)=>{const e=en[i];if(/[<>{}\n]/.test(z)||!z.includes('。'))return;
  const zs=z.split('。').filter(x=>x.trim()),es=e.split(/\.\s+|\.$/).filter(x=>x.trim());
  if(zs.length<2||zs.length!==es.length)return;
  zs.forEach((x,k)=>{x=x.trim();if(x.length>=6){put(x+'。',es[k].trim()+'.');put(x,es[k].trim());}});});
// 后来版本新增的文字：extra.json（中文 → 英文）
const X=require(W+'extra.json');for(const k in X){D[k]=X[k];}
// 泛用的「第 」不能译成 Night
D['第 ']='No. ';D['第']='No.';
console.error('dict',Object.keys(D).length,'patterns',P.length,'bad',bad);
let rt=fs.readFileSync(__dirname+'/runtime.js','utf8').replace('__DICT__',()=>JSON.stringify(D).replace(/<\//g,'<\\/')).replace('__PATS__',()=>JSON.stringify(P)).replace('__VERSION__',ver);
let html=fs.readFileSync(src,'utf8');
const mark='</script>\n<script>';const at=html.indexOf(mark);if(at<0)throw new Error('no mark');
html=html.slice(0,at)+'</script>\n<script id="l10n">\n'+rt+'\n</script>\n<script>'+html.slice(at+mark.length);
fs.writeFileSync(out,html);console.error('wrote',out,html.length);
