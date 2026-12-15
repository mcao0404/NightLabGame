const fs=require('fs'),acorn=require('acorn'),walk=require('acorn-walk');
const t=fs.readFileSync(process.argv[2],'utf8');
const C=/[一-鿿]/;
const set=new Map();const add=(s,k)=>{ if(C.test(s)){ set.set(s,(set.get(s)||0)+1);} };
let re=/<script\b[^>]*>([\s\S]*?)<\/script>/g,m,n=0,fail=0;
let html=t.replace(re,(a,code)=>{n++;
  try{const ast=acorn.parse(code,{ecmaVersion:'latest'});
   walk.simple(ast,{Literal(x){if(typeof x.value==='string')add(x.value)},TemplateElement(x){add(x.value.cooked)}});
  }catch(e){fail++;console.error('parse fail',n,e.message)}
  return ''}).replace(/<style[\s\S]*?<\/style>/g,'').replace(/<!--[\s\S]*?-->/g,'');
let hs=0;for(const x of html.split(/<[^>]+>/)){const s=x.trim();if(C.test(s)){add(s);hs++}}
for(const a of html.matchAll(/(?:title|placeholder|aria-label|alt|content)="([^"]*)"/g))add(a[1]);
const arr=[...set.keys()];
console.log('scripts',n,'fail',fail,'html strings',hs,'unique',arr.length,'chars',arr.join('').length,'cjk',arr.join('').replace(/[^一-鿿]/g,'').length);
const L=arr.map(s=>s.length).sort((a,b)=>a-b);console.log('median len',L[L.length>>1],'max',L[L.length-1], '>200:',L.filter(x=>x>200).length);
fs.writeFileSync(process.argv[3],JSON.stringify(arr,null,0));
