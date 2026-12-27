/* A small spreadsheet: shows each lesson's workbook on the page and recalculates it as the learner types. */
const Sheet=(()=>{
const err=c=>Object.assign(new Error(c),{xl:c}),num=v=>{if(v===null||v==='')return v===''?bad():0;if(v===true)return 1;if(v===false)return 0;if(typeof v==='number')return v;const n=Number(v);return Number.isFinite(n)&&v.trim()?n:bad()},bad=()=>{throw err('#VALUE!')};
const ok=n=>{if(!Number.isFinite(n))throw err('#NUM!');return n};
/* Number formats used in the workbooks */
const fmt=(v,f)=>{if(v===null||v===undefined)return'';if(typeof v==='boolean')return v?'TRUE':'FALSE';if(typeof v!=='number')return String(v);if(!f)return String(+v.toPrecision(12));const[pos,neg]=f.split(';'),paren=!!neg&&neg.includes('('),p=pos.includes('%'),d=(/\.(0+)/.exec(pos)||['',''])[1].length,x=Math.abs(p?v*100:v),s=(pos.includes('$')?'$':'')+x.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:pos.includes(',')})+(p?'%':'')+(pos.includes('"x"')?'x':'');return v<0&&/[1-9]/.test(s)?(paren?`(${s})`:'-'+s):s};
/* What someone types: 98,000, $98,000, 40%, (2,000), 1.33x, or a formula */
const typed=(raw,f)=>{const t=raw.trim();if(!t)return null;if(t[0]==='=')return{f:t.slice(1)};let s=t.replace(/[$,\s]|US\$/g,'').replace(/−/g,'-'),neg=/^\(.+\)$/.test(s);if(neg)s=s.slice(1,-1);const m=/^([-+]?(?:\d+\.?\d*|\.\d+))(%|x)?$/i.exec(s);if(!m)return{v:t};let n=+m[1]*(neg?-1:1);if(m[2]==='%'||(f?.includes('%')&&!m[2]&&Math.abs(n)>=1))n/=100;return{v:n}};
const TK=/\s*(?:("(?:[^"]|"")*")|((?:'[^']+'|[A-Za-z_]\w*)!)?(\$?[A-Za-z]{1,2}\$?\d+)(?![\w(])(?::(\$?[A-Za-z]{1,2}\$?\d+))?|(\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+)|([A-Za-z]+)\s*(\()|(TRUE|FALSE)\b|(<=|>=|<>|[-+*/^&=<>(),%×÷−]))/iy;
const lex=t=>{const o=[];TK.lastIndex=0;let at=0;while(t.slice(at).trim()){TK.lastIndex=at;const m=TK.exec(t);if(!m)throw err('#NAME?');at=TK.lastIndex;if(m[1])o.push({k:'s',v:m[1].slice(1,-1).replace(/""/g,'"')});else if(m[3])o.push({k:'r',s:m[2]?m[2].slice(0,-1).replace(/^'|'$/g,''):null,a:m[3].replace(/\$/g,'').toUpperCase(),b:m[4]?.replace(/\$/g,'').toUpperCase()});else if(m[5])o.push({k:'n',v:+m[5]});else if(m[6])o.push({k:'f',v:m[6].toUpperCase()});else if(m[8])o.push({k:'b',v:/^t/i.test(m[8])});else o.push({k:'o',v:{'×':'*','÷':'/','−':'-'}[m[9]]||m[9]})}return o};
const col=s=>[...s].reduce((a,c)=>a*26+c.charCodeAt(0)-64,0),name=n=>n>26?String.fromCharCode(64+Math.floor((n-1)/26))+String.fromCharCode(65+(n-1)%26):String.fromCharCode(64+n);
/* Formula to a tree of closures; ctx.get(sheet,address) returns a value */
const parse=(t,home)=>{const T=lex(t);let i=0;const is=v=>T[i]?.k==='o'&&T[i].v===v,eat=v=>{if(!is(v))throw err('#NAME?');i++};
const bin=(next,ops)=>()=>{let a=next();while(T[i]?.k==='o'&&ops[T[i].v]){const f=ops[T[i++].v],l=a,r=next();a=c=>f(l(c),r(c))}return a};
const prim=()=>{const x=T[i++];if(!x)throw err('#NAME?');if(x.k==='n'||x.k==='s'||x.k==='b')return()=>x.v;
if(x.k==='r'){const s=x.s||home;if(!x.b)return Object.assign(c=>c.get(s,x.a),{cells:c=>[c.get(s,x.a)]});const p=a=>{const m=/([A-Z]+)(\d+)/.exec(a);return[col(m[1]),+m[2]]},[a,b]=p(x.a),[d,e]=p(x.b),L=[];for(let r=Math.min(b,e);r<=Math.max(b,e);r++)for(let k=Math.min(a,d);k<=Math.max(a,d);k++)L.push(name(k)+r);if(L.length>5000)throw err('#REF!');return Object.assign(()=>{throw err('#VALUE!')},{cells:c=>L.map(q=>c.get(s,q)),range:true})}
if(x.k==='f'){const A=[];if(!is(')')){A.push(expr());while(is(',')){i++;A.push(expr())}}eat(')');const f=FN[x.v];if(!f)throw err('#NAME?');return c=>f(c,A)}
if(x.v==='('){const a=expr();eat(')');return a}throw err('#NAME?')};
const post=()=>{let a=prim();while(is('%')){i++;const l=a;a=c=>num(l(c))/100}return a};
const un=()=>{if(is('-')){i++;const a=un();return c=>-num(a(c))}if(is('+')){i++;return un()}return post()};
const pow=bin(un,{'^':(a,b)=>ok(num(a)**num(b))}),mul=bin(pow,{'*':(a,b)=>num(a)*num(b),'/':(a,b)=>{const n=num(a),d=num(b);if(!d)throw err('#DIV/0!');return n/d}}),add=bin(mul,{'+':(a,b)=>num(a)+num(b),'-':(a,b)=>num(a)-num(b)}),cat=bin(add,{'&':(a,b)=>fmt(a)+fmt(b)});
const cmp=(a,b)=>{const e=(x,y)=>x===null?(typeof y==='string'?'':0):x;a=e(a,b);b=e(b,a);const k=v=>typeof v==='number'?0:typeof v==='string'?1:2;if(k(a)!==k(b))return k(a)-k(b);if(typeof a==='string'){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
const expr=bin(cat,{'=':(a,b)=>cmp(a,b)===0,'<>':(a,b)=>cmp(a,b)!==0,'<':(a,b)=>cmp(a,b)<0,'>':(a,b)=>cmp(a,b)>0,'<=':(a,b)=>cmp(a,b)<=0,'>=':(a,b)=>cmp(a,b)>=0});
const out=expr();if(i<T.length)throw err('#NAME?');return out};
const nums=(c,A)=>A.flatMap(a=>a.cells?a.cells(c).filter(v=>typeof v==='number'):[num(a(c))]),vals=(c,A)=>A.flatMap(a=>a.cells?a.cells(c):[a(c)]),n1=(c,A,i,d)=>A[i]?num(A[i](c)):d===undefined?bad():d;
const irr=f=>{const g=r=>f.reduce((a,p,i)=>a+p/(1+r)**i,0);let lo=-.99,hi=10;if(!(g(lo)*g(hi)<0))throw err('#NUM!');for(let i=0;i<200;i++){const m=(lo+hi)/2;g(m)*g(lo)>0?lo=m:hi=m}return(lo+hi)/2};
const FN={SUM:(c,A)=>nums(c,A).reduce((a,b)=>a+b,0),PRODUCT:(c,A)=>nums(c,A).reduce((a,b)=>a*b,1),MAX:(c,A)=>Math.max(...nums(c,A),...(nums(c,A).length?[]:[0])),MIN:(c,A)=>Math.min(...nums(c,A),...(nums(c,A).length?[]:[0])),AVERAGE:(c,A)=>{const n=nums(c,A);if(!n.length)throw err('#DIV/0!');return n.reduce((a,b)=>a+b,0)/n.length},COUNT:(c,A)=>nums(c,A).length,COUNTA:(c,A)=>vals(c,A).filter(v=>v!==null).length,
IF:(c,A)=>{const t=A[0](c);return(typeof t==='string'?bad():t)?A[1](c):A[2]?A[2](c):false},IFERROR:(c,A)=>{try{return A[0](c)}catch(e){if(!e.xl)throw e;return A[1](c)}},AND:(c,A)=>vals(c,A).every(Boolean),OR:(c,A)=>vals(c,A).some(Boolean),NOT:(c,A)=>!A[0](c),ISNUMBER:(c,A)=>{try{return typeof A[0](c)==='number'}catch(e){if(!e.xl)throw e;return false}},
ABS:(c,A)=>Math.abs(n1(c,A,0)),SQRT:(c,A)=>ok(Math.sqrt(n1(c,A,0))),POWER:(c,A)=>ok(n1(c,A,0)**n1(c,A,1)),INT:(c,A)=>Math.floor(n1(c,A,0)),ROUND:(c,A)=>{const d=10**n1(c,A,1,0),x=n1(c,A,0);return Math.sign(x)*Math.round(Math.abs(x)*d+1e-9)/d},TRIM:(c,A)=>fmt(A[0](c)).trim().replace(/ +/g,' '),TEXT:(c,A)=>fmt(A[0](c)??0,A[1](c)),
INDEX:(c,A)=>{const v=A[0].cells(c)[n1(c,A,1)-1];if(v===undefined)throw err('#REF!');return v},COUNTIF:(c,A)=>{const q=A[1](c),m=/^(<=|>=|<>|<|>|=)?(.*)$/.exec(String(q)),n=Number(m[2]),isN=m[2]!==''&&Number.isFinite(n);return A[0].cells(c).filter(v=>{if(isN){if(typeof v!=='number')return m[1]==='<>';return{'<':v<n,'>':v>n,'<=':v<=n,'>=':v>=n,'<>':v!==n}[m[1]]??v===n}const e=String(v??'').toLowerCase()===m[2].toLowerCase();return m[1]==='<>'?!e:e}).length},
IRR:(c,A)=>irr(nums(c,A)),NPV:(c,A)=>{const r=n1(c,A,0);return nums(c,A.slice(1)).reduce((a,p,i)=>a+p/(1+r)**(i+1),0)},SUMPRODUCT:(c,A)=>{const R=A.map(a=>a.cells(c));return R[0].reduce((s,_,i)=>s+R.reduce((p,r)=>p*(typeof r[i]==='number'?r[i]:0),1),0)}};
/* A workbook: base cells plus the learner's entries */
class Book{constructor(sheets,edits){this.e=edits;this.c={};for(const s in sheets)sheets[s].r.forEach(([,cs],i)=>cs.forEach(d=>this.c[`${s}!${name(d.c)}${i+1}`]=d));this.tree={};this.clear()}
clear(){this.m=new Map()}
raw(k){const d=this.c[k],e=this.e[k];if(e!==undefined&&e!==''&&d){const t=d.t?{v:e}:typed(e,d.f);return t&&(t.f!==undefined?'='+t.f:t.v)}return d?.v??null}
get(s,a){const k=s+'!'+a;if(this.m.has(k)){const v=this.m.get(k);if(v===this)throw err('#CIRC!');if(v?.xl)throw v;return v}this.m.set(k,this);let v;try{const r=this.raw(k);if(typeof r==='string'&&r[0]==='='){const p=this.tree[k]?.[0]===r?this.tree[k][1]:parse(r.slice(1),s);this.tree[k]=[r,p];v=p(this)??0}else v=r}catch(e){if(!e.xl)throw e;this.m.set(k,e);throw e}this.m.set(k,v);return v}
show(s,a){try{return fmt(this.get(s,a),this.c[s+'!'+a]?.f)}catch(e){if(!e.xl)throw e;return e.xl}}
calc(t){try{return parse(t.replace(/^=/,''),'Questions')(this)}catch(e){if(!e.xl)throw e;return e.xl}}}
return{Book,fmt,typed,name,parse}})();
if(typeof module!=='undefined')module.exports=Sheet;
