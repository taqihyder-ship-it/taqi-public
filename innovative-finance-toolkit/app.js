{
const $=i=>document.getElementById(i),N=9,store={get(){try{return JSON.parse(localStorage.l1||'{}')}catch{return{}}},set(v){try{localStorage.l1=JSON.stringify(v)}catch{}}};
// Progress: q[lesson][question]=choice, w['lesson-case-chair']=best score out of 8. Older saves held Lesson 1 only.
let P=store.get();if(!P.q){const w={};for(const k in P.w||{})w[`1-${k[0]}-${k[1]}`]=P.w[k];P={q:{1:P.a||{}},w,last:1}}
let cur=0,X=null,G={c:0,h:0,s:[],p:null},V={},chat=[],role='',busy=false,sample=null,abort=null,notes=[];
const save=()=>store.set(P),right=n=>L[n].quiz.filter((q,i)=>P.q[n]?.[i]===q[2]).length,need=n=>Math.ceil(L[n].quiz.length*.8);
const both=n=>L[n].games.some((g,c)=>P.w[`${n}-${c}-0`]!==undefined&&P.w[`${n}-${c}-1`]!==undefined),passed=n=>both(n)&&right(n)>=need(n);
const wrap=(t,m)=>t.split(' ').reduce((a,w)=>{const l=a.at(-1);l&&(l+' '+w).length<=m?a[a.length-1]=l+' '+w:a.push(w);return a},[]);

/* Course map */
const ICON={1:'<path d="M-26 8Q0-26 26 8" fill="none" stroke="var(--hot)" stroke-width="5"/><path d="M-30 8H30" stroke="var(--ink)" stroke-width="6"/>',
2:'<path d="M-28 12Q0-14 28 12Z" fill="var(--hill)"/><path d="M0 6V-14" stroke="var(--ink)" stroke-width="3"/><path d="M0-6Q-16-8-15-20Q0-20 0-6Q0-24 16-24Q17-8 0-6Z" fill="#3f8f4f"/>',
3:'<path d="M-13 14V-18L0-32L13-18V14Z" fill="var(--hill2)"/><circle cy="-9" r="9" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><path d="M0-15V-9L5-6" fill="none" stroke="var(--ink)" stroke-width="2"/>',
4:'<path d="M-32 14Q-16 4 0 14T32 14V20H-32Z" fill="var(--river)"/><path d="M-20 8V-8H20V8Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><path d="M-26-8L-20-22H20L26-8Z" fill="var(--hot)"/>',
5:'<path d="M-30 14L-8-16L4-2L14-14L32 14Z" fill="var(--hill)"/><path d="M-10-16H10Q10 0 0 0T-10-16ZM0 0V8M-7 9H7" fill="var(--sun)" stroke="var(--ink)" stroke-width="2.5"/>',
6:'<path d="M-9 14L-6-18H6L9 14Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><path d="M-8.300 4H8.300L7.500-5H-7.500Z" fill="var(--hot)"/><path d="M-8-18L0-28L8-18Z" fill="var(--ink)"/><path d="M8-20L34-28V-10L8-14Z" fill="var(--sun)"/>',
7:'<path d="M-26 14V-14H-17V-7H-9V-14H9V-7H17V-14H26V14Z" fill="var(--suit)"/><path d="M-7 14V4Q0-5 7 4V14Z" fill="var(--ink)"/>',
8:'<path d="M-26 14V-6L0-22L26-6V14Z" fill="var(--sun)" stroke="var(--ink)" stroke-width="2"/><path d="M-5 14V2H5V14ZM-18 0h8v7h-8zM10 0h8v7h-8z" fill="var(--ink)"/><path d="M0-22V-34H12V-27H0" fill="var(--hot)"/>',
9:'<path d="M-28 14V-8H-14V14ZM-11 14V-32H5V14ZM8 14V-16H26V14Z" fill="var(--ink)"/><path d="M-7-26h3v4h-3zM-1-26h3v4h-3zM-7-16h3v4h-3zM-1-16h3v4h-3zM12-10h3v4h-3zM19-10h3v4h-3zM-24-2h3v4h-3z" fill="var(--sun)"/>'};
const trail=()=>{const W=$('trailbox').clientWidth||700,cols=W<620?2:3,rows=Math.ceil(N/cols),rh=cols===2?168:176,H=rows*rh+30,pt=[];
for(let i=0;i<N;i++){const r=Math.floor(i/cols),k=i%cols,c=r%2?cols-1-k:k;pt.push([W*(c+.5)/cols,r*rh+68])}
let d=`M${pt[0]}`;for(let i=1;i<N;i++){const[a,b]=pt[i-1],[x,y]=pt[i];if(b===y)d+=`Q${(a+x)/2} ${b+(i%2?26:-22)} ${x} ${y}`;else{const e=a>W/2?W-6:6;d+=`C${e} ${b} ${e} ${y} ${x} ${y}`}}
const bg=Array.from({length:rows},(_,r)=>`<path d="M0 ${r*rh+100}Q${W*.25} ${r*rh+50+r%2*50} ${W*.5} ${r*rh+96}T${W} ${r*rh+86}V${H}H0Z" fill="var(--hill)" opacity="${.22+r*.07}"/>`).join('');
$('trail').setAttribute('viewBox',`0 0 ${W} ${H}`);$('trail').setAttribute('height',H);
$('trail').innerHTML=bg+`<path d="${d}" fill="none" stroke="var(--bg)" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="var(--hill2)" stroke-width="3" stroke-dasharray="9 9" id="route"/>`+pt.map(([x,y],i)=>{const n=i+1,ok=passed(n),now=n===(P.last||1),ls=wrap(L[n].t,cols===2?17:22);return`<g class="stop${now?' now':''}" id="stop${n}" tabindex="0" role="button" aria-label="Lesson ${n}: ${L[n].t}${ok?', passed':''}" transform="translate(${x} ${y})"><circle r="44" fill="var(--sea)" stroke="${now?'var(--hot)':'var(--ink)'}" stroke-width="${now?6:2.5}"/><g transform="translate(0 6)"><g class="ic">${ICON[n]}</g></g>${ok?'<path class="flag" d="M30-26V-66M30-66L58-57L30-47Z" fill="var(--hot)" stroke="var(--ink)" stroke-width="3"/>':''}${ls.map((t,j)=>`<text y="${64+j*18}" text-anchor="middle" font-size="16">${j?'':n+'. '}${t}</text>`).join('')}</g>`}).join('')};
const home=()=>{const k=L.slice(1).filter((_,i)=>passed(i+1)).length,n=P.last||1;$('prog').textContent=k?`${k} of 9 stops passed.`:'No flags yet. Start at the bridge.';$('bar').firstChild.style.width=k/9*100+'%';$('resume').textContent=(k||n>1?'Continue with':'Start')+` Lesson ${n}: ${L[n].t}`;trail()};
const T=[['We cannot agree what the company is worth.',2,'SAFE, or a convertible note if you want a deadline','Both delay the price until a later round.'],['We have steady sales, but nobody will ever buy us.',4,'Revenue share agreement','The investor leaves by being paid from sales.'],['Serving poorer customers loses money.',5,'Social Impact Incentives','A funder pays for proven results, so the harder customer becomes worth serving.'],['We create impact, but cannot prove it.',5,'Impact-Ready Matching Fund','It matches seed money while you build a measuring system.'],['The bank likes us, but is afraid of losses.',7,'Partial guarantee or subordinated loan','Someone else takes part of the loss first.'],['We want cheaper debt because we do more good.',6,'Impact-linked loan','The interest falls as verified impact rises.'],['We are a non-profit and need money before results.',8,'Impact bond or performance contract','An investor or donor funds you, and payment follows results.'],['We have several of these problems.',9,'A combined deal','Give each tool one job, and close the contracts together.']];
$('tools').innerHTML=T.map((x,i)=>`<button id="tool${i}">${x[0]}</button>`).join('');
$('tools').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=T[+b.id.slice(4)];$('found').innerHTML=`<b>${x[2]}.</b> ${x[3]}<div class="row"><button class="go" id="goto" data-n="${x[1]}">Open Lesson ${x[1]}</button></div>`});
$('found').addEventListener('click',e=>{const b=e.target.closest('button');b&&go(+b.dataset.n)});
const stop=e=>{const g=e.target.closest('.stop');if(g&&(e.type==='click'||/^( |Enter)$/.test(e.key))){e.preventDefault();go(+g.id.slice(4))}};
$('trail').addEventListener('click',stop);$('trail').addEventListener('keydown',stop);
$('resume').addEventListener('click',()=>go(P.last||1));
let sure=false;$('wipe').addEventListener('click',()=>{if(!sure){sure=true;$('wipe').textContent='Press again to clear everything';return}sure=false;P={q:{},w:{},last:1};for(const k in xs)delete xs[k];xsave();save();home();$('wipe').textContent='Clear my progress';$('wiped').textContent='Progress cleared.'});
const watch=new ResizeObserver(()=>{if(!cur)trail()});watch.observe($('trailbox'));

/* Role play */
const btn=(id,t,on)=>`<button id="${id}" aria-pressed="${on}" class="${on?'go':''}">${t}</button>`,say=(h,t,me)=>`<div class="say ${me?'mine':''}"><b>${h}</b><p>${t}</p></div>`,last=w=>{const z=w.split(' ').at(-1);return z[0].toUpperCase()+z.slice(1)},low=w=>w.replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase());
const game=()=>{const C=X.games,c=C[G.c],me=c.who[G.h],ot=c.who[1-G.h],n=G.s.length,open=G.p!==null,k=open?n-1:n,end=n===4&&!open,sum=G.s.reduce((a,b)=>a+b,0);
$('casebtns').innerHTML=C.length>1?C.map((x,i)=>btn('case'+i,x.n,i===G.c)).join(''):`<h2 style="margin:0">Role play: ${c.n}</h2>`;$('chairbtns').innerHTML=c.who.map((x,i)=>btn('chair'+i,'Play the '+low(x),i===G.h)).join('');
$('brief').textContent=c.brief[G.h];$('lb').textContent=G.h?last(c.who[0]):'You';$('li').textContent=G.h?'You':last(c.who[1]);
$('planks').innerHTML=[0,1,2,3].map(i=>{const x=201+i*80,v=G.s[i],a=i===n-1&&open?'class="drop"':'';return v===undefined?`<rect x="${x}" y="197" width="77" height="9" fill="none" stroke="var(--ink)" stroke-dasharray="5 5"/>`:v===2?`<rect ${a} x="${x}" y="195" width="77" height="13" rx="2" fill="var(--ink)"/>`:v===1?`<path ${a} d="M${x} 195h34l5 7l-4 6h-35zM${x+42} 197h35v13h-38z" fill="var(--hill2)"/>`:`<path d="M${x+20} 226l40 12l-3 10l-40-12z" fill="var(--hill2)" opacity=".7"/>`}).join('');
$('scene').classList.toggle('deal',end&&sum>=5);$('conf').innerHTML=end&&sum>=7?Array.from({length:36},(_,i)=>`<rect class="cf" style="animation-delay:${i%9*.12}s" x="${(i*83)%720}" y="${-10-(i*37)%90}" width="7" height="12" fill="var(--${['hot','ink','hill2','bg'][i%4]})"/>`).join(''):'';
if(end){const t=sum>=7?['A strong deal','Both sides got protection against what they feared most.']:sum>=5?['A deal, with cracks','It closes, but the weak planks will cause arguments later.']:['No deal today','Too many worries went unanswered. The other side walked away politely.'];
$('talk').innerHTML=`<h2>${t[0]}: ${sum} out of 8</h2><p>${t[1]}</p>`+G.s.map((v,i)=>v<2?`<p><b>Round ${i+1}.</b> A stronger move: “${c.r[G.h][i].slice(2).find(o=>o[1]===2)[0]}”</p>`:'').join('');
$('opts').innerHTML=`<div class="row"><button id="swap" class="go">Now play the ${low(ot)}</button><button id="redo">Play this chair again</button></div>`}
else{const r=c.r[G.h][k],o=r.slice(2),m=/^Your manager says: /;$('talk').innerHTML=`<p><b>Round ${k+1} of 4</b></p>`+say(m.test(r[0])?'Your manager':ot,r[0].replace(m,''))+(open?say('You',o[G.p][0],1)+`<div class="coach"><p><b>${['Missed plank.','Shaky plank.','Solid plank.'][o[G.p][1]]}</b> ${o[G.p][2]}</p><p><b>What the other side was thinking:</b> ${r[1]}</p></div>`:'');
$('opts').innerHTML=open?`<button id="next" class="go">${n===4?'See the result':'Next round'}</button>`:o.map((x,i)=>`<button class="opt" id="opt${i}">${x[0]}</button>`).join('')}
const mine=Object.entries(P.w).filter(([k])=>k.startsWith(cur+'-'));$('medals').textContent=mine.length?`Chairs played here: ${mine.length} of ${C.length*2}. Best scores: `+mine.map(([k,v])=>{const[,a,b]=k.split('-');return`${low(C[a].who[b])} ${v}/8`}).join(', ')+'.':'Play both chairs to see how the same talk feels from the other side.'};
const reset=(c,h)=>{G={c,h,s:[],p:null};game()};
$('play').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=b.id;
if(i.startsWith('case'))reset(+i.slice(4),G.h);else if(i.startsWith('chair'))reset(G.c,+i.slice(5));else if(i==='swap')reset(G.c,1-G.h);else if(i==='redo')reset(G.c,G.h);
else if(i==='next'){G.p=null;if(G.s.length===4){const k=`${cur}-${G.c}-${G.h}`;P.w[k]=Math.max(P.w[k]||0,G.s.reduce((a,b)=>a+b,0));save()}game();($('opt0')||$('swap')).focus({preventScroll:true})}
else if(i.startsWith('opt')&&G.p===null){const j=+i.slice(3);G.p=j;G.s.push(X.games[G.c].r[G.h][G.s.length][2+j][1]);game();$('next').focus({preventScroll:true})}});

/* Workings that open and close */
const wdl=ls=>`<dl>${ls.map(([l,w,r])=>`<dt>${l}</dt><dd>${w}${r?` = <b>${r}</b>`:''}</dd>`).join('')}</dl>`,wk=(ls,t='Show the calculation')=>`<details class="wk"><summary>${t}</summary>${wdl(ls)}</details>`;
const stepBox=()=>{$('csteps').innerHTML='<h3>See how each number is calculated</h3><p>These workings follow the sliders. Open one group or all of them.</p>'+STEPS[cur](V).map(([t,l])=>wk(l,t)).join('')+'<div class="row"><button id="stopen">Open all</button><button id="stshut">Close all</button></div>'};
$('csteps').addEventListener('click',e=>{const o=e.target.id==='stopen';if(o||e.target.id==='stshut')$('csteps').querySelectorAll('details').forEach(d=>d.open=o)});
const notesIn=()=>NOTES[cur].forEach(([box,words,ls])=>{const all=[...$(box).querySelectorAll('p,li,summary,.note,.big')].filter(x=>x.textContent.includes(words));let t=all.at(-1);if(!t)return;t=t.closest('.note')||t;const g=t.closest('.big,.stats,.two')?t.parentElement.closest('.two')||t.parentElement:null;const s=document.createElement('div');s.innerHTML=wk(ls);const d=s.firstChild;t.tagName==='LI'?t.append(d):(g||t).after(d)});

/* Calculator */
const fmt=(v,s)=>s==='k'?'$'+v.toLocaleString('en-US')+'k':s==='m'?'$'+v+'m':v.toLocaleString('en-US')+s;
const calc=()=>{X.sl.forEach(([k,,,,,,s])=>$('v-'+k).textContent=fmt(V[k],s));const r=X.calc(V);if($('ev').textContent!==r.big){$('ev').textContent=r.big;$('ev').classList.remove('pop');void $('ev').offsetWidth;$('ev').classList.add('pop')}$('verdict').textContent=r.line;
const wide=p=>Math.max(0,Math.min(100,p))+'%',B=[...$('bars').children];if(B.length===r.bars.length&&B.every((b,i)=>b.dataset.k===cur+r.bars[i][0]))r.bars.forEach(([,v,p],i)=>{B[i].querySelector('b').textContent=v;B[i].querySelector('i').style.width=wide(p)});else $('bars').innerHTML=r.bars.map(([n,v,p])=>`<div class="bar" data-k="${cur+n}"><span>${n}: <b>${v}</b></span><span class="track"><i style="left:0;width:${wide(p)}"></i></span></div>`).join('');
STEPS[cur](V).forEach(([,l],i)=>{const d=$('csteps').querySelectorAll('dl')[i];if(d)d.outerHTML=wdl(l)});$('cb').innerHTML='<b>From the business chair:</b> '+r.biz;$('cv').innerHTML='<b>From the investor’s chair:</b> '+r.inv};
const sliders=()=>{$('sliders').innerHTML=X.sl.map(([k,n,a,z,st])=>`<label for="s-${k}">${n} <b id="v-${k}"></b></label><input type="range" id="s-${k}" min="${a}" max="${z}" step="${st}" value="${V[k]}">`).join('');$('presets').innerHTML=(X.presets||[]).map((p,i)=>`<button id="pre${i}">${p[0]}</button>`).join('')};
$('sliders').addEventListener('input',e=>{V[e.target.id.slice(2)]=+e.target.value;calc()});
$('presets').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;V={...X.presets[+b.id.slice(3)][1]};sliders();calc()});

/* Mind map */
const mind=()=>{const[root,M]=X.map;let y=24,svg='';notes=[];const mid=[],box=(x,y,w,t,f,k)=>`<g class="n" tabindex="0" role="button" data-k="${k}"><rect x="${x}" y="${y}" width="${w}" height="34" rx="6" fill="${f}" stroke="var(--ink)"/><text x="${x+12}" y="${y+23}">${t}</text></g>`;
M.forEach(([t,c])=>{const my=y+(c.length*42-42)/2;c.forEach(([n,d])=>{svg+=`<path d="M530 ${my+17}C580 ${my+17} 580 ${y+17} 630 ${y+17}" fill="none" stroke="var(--hill2)" stroke-width="2"/>`+box(630,y,210,n,'var(--bg)',notes.push([n,d])-1);y+=42});svg+=box(330,my,200,t,'var(--sea)',notes.push([t,'Covers '+c.map(z=>low(z[0])).join(', ')+'.'])-1);mid.push(my+17);y+=16});
const cy=y/2,ls=wrap(root,18),h=ls.length*24+30;$('mapbox').innerHTML=`<svg viewBox="0 0 860 ${y+8}">${mid.map(m=>`<path d="M210 ${cy}C270 ${cy} 270 ${m} 330 ${m}" fill="none" stroke="var(--hot)" stroke-width="4"/>`).join('')}<rect x="14" y="${cy-h/2}" width="196" height="${h}" rx="8" fill="var(--ink)"/>${ls.map((t,i)=>`<text x="112" y="${cy-h/2+35+i*24}" text-anchor="middle" style="fill:var(--bg);font-size:18px">${t}</text>`).join('')}${svg}</svg>`;show(0)};
const show=k=>{$('mapnote').textContent=notes[k][0]+': '+notes[k][1]},pick=e=>{const g=e.target.closest('.n');if(g&&(e.type==='click'||/^( |Enter)$/.test(e.key))){e.preventDefault();show(g.dataset.k)}};
$('mapbox').addEventListener('click',pick);$('mapbox').addEventListener('keydown',pick);

/* Quiz */
const quiz=()=>{const A=P.q[cur]||{},Q=X.quiz;$('qs').innerHTML=Q.map(([q,o,r,w],i)=>`<div class="q"><b>${i+1}. ${q}</b>${o.map((t,j)=>`<button id="q${i}-${j}" data-i="${i}" data-j="${j}" ${i in A?'disabled style="opacity:1"':''} class="${i in A?(j===r?'r':j===A[i]?'w':''):''}">${t}${i in A?(j===r?' (correct)':j===A[i]?' (your answer)':''):''}</button>`).join('')}${i in A?`<p>${A[i]===r?'Right.':'Not quite.'} ${w}</p>${QCALC[cur][i]?wk(QCALC[cur][i]):''}`:''}</div>`).join('');
const n=Object.keys(A).length,s=right(cur),k=need(cur);$('score').textContent=n?`${s} right out of ${n} answered.`+(n===Q.length?(s<k?` You need ${k}. Review the lesson, then try again.`:both(cur)?' You passed this stop. A flag is up on the map.':' Quiz passed. Play both chairs in one case to raise the flag.'):''):`${Q.length} questions. You need ${k} to pass.`};
$('qs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const A=P.q[cur]||={};if(b.dataset.i in A)return;A[b.dataset.i]=+b.dataset.j;save();quiz()});$('again').addEventListener('click',()=>{P.q[cur]={};save();quiz()});

/* Live scenes */
const scenes=()=>[...X.games.flatMap((c,i)=>[0,1].map(h=>({c,h,t:`Negotiate: you are the ${low(c.who[h])} (${c.n})`}))),...['Investment manager hiring an analyst','Sceptical committee member testing your proposal','Business owner asking you to explain this tool simply'].map(x=>({t:'Interview: '+x}))];
const draw=t=>{$('log').replaceChildren(...chat.concat(t?[{role:'assistant',content:t}]:[]).map(m=>{const d=document.createElement('div');d.className=m.role==='user'?'me':'';d.textContent=m.content;return d}))};
const lock=()=>{$('send').disabled=busy||!chat.length||chat.at(-1).role==='user';$('fb').disabled=busy||!chat.some(m=>m.role==='user');$('start').disabled=busy};
const ask=async extra=>{const at=cur,s=scenes().find(x=>x.t===role),c=s.c,h=s.h;busy=true;lock();draw('Thinking...');abort=new AbortController();const ab=abort;
const sys=(c?`Run a role play. The learner is the ${c.who[h]}. Their brief: "${c.brief[h]}" You play the ${c.who[1-h]}. Your brief: "${c.brief[1-h]}" Your private worry, which you keep to yourself unless the learner asks well: "${c.secret[1-h]}" Agree terms only once it is answered. Negotiate realistically and politely. All people are invented. `:`Play this role in a mock interview: ${role}. `)+`The learner is studying Lesson ${cur}, ${X.t}. Key ideas: ${X.map[1].flatMap(b=>b[1].map(z=>z.join(' = '))).join(' ')} Stay in character. Make one point or ask one question at a time, under 70 words, plain English, no markdown. Follow up on what they said, challenge vague claims, and mix technical, judgement and people-skill questions. Never answer for them. Begin by introducing yourself in one line and opening the talk.`;
const msgs=[{role:'user',content:sys},...chat];if(extra)msgs.push({role:'user',content:extra});
try{const r=await sample(msgs,{cache:false,signal:ab.signal,onText:({text})=>{if(!ab.signal.aborted)draw(text)}});if(ab.signal.aborted||at!==cur)return;chat.push({role:'assistant',content:r.text});draw()}
catch(e){if(ab.signal.aborted||at!==cur)return;draw(e?.code==='rate_limited'?'Please wait a minute, then press the button again.':'The other side could not reply. Press the button again to retry.');if(!extra&&chat.at(-1)?.role==='user')$('ans').value=chat.pop().content}
busy=false;lock()};
$('start').addEventListener('click',()=>{chat=[];role=$('role').value;ask()});
$('send').addEventListener('click',()=>{const v=$('ans').value.trim();if(!v||busy)return;chat.push({role:'user',content:v});$('ans').value='';ask()});
$('fb').addEventListener('click',()=>ask('Stop and step out of character as a mentor. In under 220 words of plain text: give a score out of 10 each for diagnosis, technical accuracy, structure and communication. Quote one strong phrase and one weak phrase from my answers. Rewrite my weakest answer in four sentences. If this was a negotiation, reveal your private worry, say whether I found it, and say how the talk looked from the other chair. Name one thing to practise next. Be honest, not flattering.'));

/* Real deals: DEALS in deals.js. Answers are kept with the other progress. */
const dnum=s=>{const m=s.replace(/[−–]/g,'-').replace(/[,\s$£€%]/g,'').match(/^-?(\d+\.?\d*|\.\d+)$/);return m?+m[0]:NaN};
const dsay=(key,a,v)=>{const o=$('do-'+key),x=dnum(v);if(!v.trim()){o.textContent='';return}o.textContent=isNaN(x)?'Type a number.':Math.abs(x-a[1])<=a[2]+1e-9?'Correct':'Not yet. Try again, or open the workings.'};
const deals=()=>{const A=P.d?.[cur]||{};$('dl').innerHTML=DEALS[cur].map((d,i)=>`<article class="deal"><span class="lv${d.s==='Hard'?' h':''}">${d.s}</span><h3>${d.t}</h3><p><small>${d.w}</small></p><p>${d.f}</p><h4>Your problem</h4><p>${d.p}</p>${d.asks.map((a,j)=>{const k=i+'-'+j;return`<div class="ask"><label for="di-${k}">${j+1}. ${a[0]}</label><div class="row">${a[3]?`<span>${a[3]}</span>`:''}<input type="text" inputmode="text" autocomplete="off" id="di-${k}" data-k="${k}">${a[4]?`<span>${a[4]}</span>`:''}<button data-c="${k}">Check</button><output id="do-${k}" for="di-${k}"></output></div></div>`}).join('')}<details class="wk"><summary>Show the workings</summary>${d.k.map(([g,r])=>`<h4>${g}</h4><dl>${r.map(([l,w,z])=>`<dt>${l}</dt><dd>${w?w+' = ':''}<b>${z}</b></dd>`).join('')}</dl>`).join('')}</details><details><summary>The business’s chair</summary><p>${d.b}</p></details><details><summary>The investor’s or funder’s chair</summary><p>${d.i}</p></details><p><small>Sources: ${d.src.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(', ')}.</small></p></article>`).join('');
for(const k in A){const e=$('di-'+k);if(e){e.value=A[k];const[i,j]=k.split('-');dsay(k,DEALS[cur][i].asks[j],A[k])}}};
const dcheck=k=>{const[i,j]=k.split('-'),v=$('di-'+k).value;((P.d||={})[cur]||={})[k]=v;save();dsay(k,DEALS[cur][i].asks[j],v)};
$('dl').addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(b)dcheck(b.dataset.c)});$('dl').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.k)dcheck(e.target.dataset.k)});

/* Animated explainer */
let fs=0,ft=0,seen=false;
const film=(k,still)=>{const A=ANIM[cur];fs=k;$('film').classList.toggle('still',!!still);const st={};A.s.slice(0,k+1).forEach(x=>Object.assign(st,x[1]));$('film').querySelectorAll('.mv').forEach(e=>{const s=st[e.dataset.n];if(s){e.style.transform=s[0];e.style.opacity=s[1]}});$('wcap').textContent=A.s[k][0];$('wback').disabled=!k;$('wnext').disabled=k===A.s.length-1;$('wdots').innerHTML=A.s.map((_,i)=>`<i class="${i===k?'on':''}"></i>`).join('');$('wdots').setAttribute('aria-label',`Step ${k+1} of ${A.s.length}`);if(!ft)$('wplay').textContent=k===A.s.length-1?'Play again':'Play'};
const filmStop=()=>{clearTimeout(ft);ft=0;if(cur)$('wplay').textContent=fs===ANIM[cur].s.length-1?'Play again':'Play'},wait=()=>Math.max(3800,ANIM[cur].s[fs][0].split(' ').length*330+1400),tick=()=>{ft=setTimeout(()=>{if(fs<ANIM[cur].s.length-1){film(fs+1);tick()}else filmStop()},wait())};
const filmPlay=()=>{if(fs===ANIM[cur].s.length-1)film(0);$('wplay').textContent='Pause';tick()};
const filmLoad=()=>{filmStop();seen=false;$('wt').textContent=ANIM[cur].t;$('film').innerHTML=ANIM[cur].d;film(0,true);void $('film').getBoundingClientRect()};
$('wplay').addEventListener('click',()=>{seen=true;ft?filmStop():filmPlay()});$('wback').addEventListener('click',()=>{seen=true;filmStop();film(fs-1)});$('wnext').addEventListener('click',()=>{seen=true;filmStop();film(fs+1)});
const calmly=matchMedia('(prefers-reduced-motion:reduce)');const eye=new IntersectionObserver(([e])=>{if(e.isIntersecting&&cur&&!seen&&!calmly.matches){seen=true;filmPlay()}else if(!e.isIntersecting&&ft)filmStop()},{threshold:.6});eye.observe($('film'));

/* The tutor: the board follows the line being spoken */
let li=-1;const pause='[think]';
const board=i=>{if(i===li)return;li=i;const t=X.audio[i],th=t===pause;$('tutor').classList.toggle('think',th);$('line').textContent=th?'Your turn. Say your answer aloud.':t||X.audio[0];[...$('script').children].forEach((p,j)=>p.classList.toggle('now',j===i))};
const talking=on=>$('tutor').classList.toggle('talking',on&&X?.audio[li]!==pause);
const follow=()=>{const t=TIMES[cur],s=$('aud').currentTime+.05;let i=0;while(i<t.length-1&&t[i+1]<=s)i++;board(i);talking(!$('aud').paused)};
$('aud').addEventListener('timeupdate',()=>{if(cur&&(!$('aud').paused||$('aud').currentTime>0))follow()});for(const e of['play','seeked'])$('aud').addEventListener(e,()=>{if(cur){if(e==='play')hush();follow()}});for(const e of['pause','ended'])$('aud').addEventListener(e,()=>talking(false));
const jump=e=>{const p=e.target.closest('p');if(!p||(e.type==='keydown'&&!/^( |Enter)$/.test(e.key)))return;e.preventDefault();hush();$('aud').currentTime=TIMES[cur][[...$('script').children].indexOf(p)];$('aud').play().catch(()=>{})};
$('script').addEventListener('click',jump);$('script').addEventListener('keydown',jump);

/* Lecture and dialogue in Claude's voice, where the viewer has it */
let tts=null,said='idle',what='';
const vbtn=()=>{$('vplay').textContent=what==='lecture'&&said==='speaking'?'Pause':what==='lecture'&&said==='paused'?'Continue':'Play lesson';$('vstop').disabled=said==='idle';if(said==='idle')$('vnow').textContent='';const d=$('dlg');if(d){d.hidden=!tts;d.textContent=what==='talk'&&said!=='idle'?'Stop':'Play it with three voices'}};
const hush=()=>{if(tts&&said!=='idle')tts.stop()};
const read=async(kind,lines)=>{hush();$('aud').pause();document.querySelectorAll('#extra audio').forEach(a=>a.pause());what=kind;$('vnow').textContent='Starting...';try{await tts.speak(lines,{rate:+$('vrate').value,language:'en'})}catch(e){if(!['aborted','stopped','replaced','viewer_stopped'].includes(e?.code)&&said==='idle'){vbtn();$('vnow').textContent=e?.code==='rate_limited'?'Please wait a minute, or use the recording below.':'The voice stopped. You can use the recording below.'}}};
$('vplay').addEventListener('click',()=>{if(what==='lecture'&&said==='speaking')tts.pause();else if(what==='lecture'&&said==='paused')tts.resume();else read('lecture',X.audio.map((text,i)=>({text,voice:'buttery',id:'p'+i,...(X.audio[i-1]===pause?{gapBeforeMs:2000}:{})})).filter(l=>l.text!==pause))});
$('vstop').addEventListener('click',hush);$('vrate').addEventListener('change',()=>{if(tts&&said!=='idle')tts.setRate(+$('vrate').value)});
$('extra').addEventListener('click',e=>{if(e.target.id!=='dlg')return;if(what==='talk'&&said!=='idle')return hush();read('talk',[...document.querySelectorAll('#extra details p')].map(p=>{const w=p.querySelector('b').textContent;return{text:p.textContent.slice(w.length).trim(),voice:{'Coach:':'buttery','Founder:':'airy','Investor:':'rounded'}[w]}}))});
window.claude?.use?.('tts').then(t=>{if(!t)return;tts=t;t.onState(({state})=>{said=state;vbtn();if(what==='lecture'&&$('aud').paused)talking(state==='speaking')});t.onLine(({id})=>{if(what==='lecture'&&/^p\d+$/.test(id||'')){$('vnow').textContent='';board(+id.slice(1));talking(true)}});$('voice').hidden=false;vbtn()}).catch(()=>{});

/* Excel practice: data/xN.js holds each lesson's workbook as cells for the page and as a file to download */
let dl=null,dlKnown=false,bk=null,tab='Questions',opened={},sel='',lastRef='',wiping=false;
const TABS=['Questions','Solved','Model','Model solved'],XH={Questions:'Type in the yellow cells, using numbers or formulas such as =D7*D6. While you type a formula, click a cell to add it. Blue inputs can be changed too.',Solved:'Press + beside an answer to open its full calculation.',Model:'Fill the yellow cells to build the table. Each row is marked as you go.','Model solved':'Press + beside the two headings at the bottom to open the calculations. Select a green cell to see its formula.'};
const xs=(()=>{try{return JSON.parse(localStorage.l1x||'{}')}catch{return{}}})(),xsave=()=>{try{localStorage.l1x=JSON.stringify(xs)}catch{}};
const grp=()=>opened[cur+tab]||=new Set(),leads=()=>{const R=XL[cur].sheets[tab].r;return R.map((r,i)=>!r[0]&&R[i+1]?.[0]?i:-1).filter(i=>i>=0)};
const xshow=()=>{bk.clear();document.querySelectorAll('#xgrid td[data-a]').forEach(td=>{const a=td.dataset.a,t=bk.show(tab,a),i=td.querySelector('input');if(i){if(i!==document.activeElement)i.value=t}else if(!td.firstElementChild){td.textContent=t;td.classList.toggle('good',t==='Correct');td.classList.toggle('miss',t==='Try again')}});
$('xt').textContent=`Practise Lesson ${cur}, ${L[cur].t}. Questions: ${bk.calc(XL[cur].score[0])}. Model: ${bk.calc(XL[cur].score[1])}.`};
const xdraw=()=>{const W=XL[cur].sheets[tab],R=W.r,o=grp();let lead=-1;sel='';$('xaddr').textContent='';$('xf').value='';$('xf').readOnly=true;$('xhelp').textContent=XH[tab];
$('xtabs').innerHTML=TABS.map((t,i)=>`<button id="xtab${i}" aria-pressed="${t===tab}" class="${t===tab?'go':''}">${t}</button>`).join('');$('xopen').hidden=$('xshut').hidden=!leads().length;
const tb=document.createElement('table');tb.innerHTML=`<colgroup><col style="width:44px">${W.w.map(w=>`<col style="width:${Math.round(w*6.9)}px">`).join('')}</colgroup><thead><tr><th></th>${W.w.map((_,i)=>`<th scope="col">${Sheet.name(i+1)}</th>`).join('')}</tr></thead><tbody></tbody>`;tb.style.width=44+W.w.reduce((a,w)=>a+Math.round(w*6.9),0)+'px';
R.forEach(([lvl,cs],i)=>{const tr=document.createElement('tr'),th=document.createElement('th');if(!lvl)lead=i;else{tr.dataset.g=lead;tr.hidden=!o.has(lead)}
if(!lvl&&R[i+1]?.[0]){const b=document.createElement('button');b.id='xg'+i;b.dataset.l=i;b.textContent=o.has(i)?'−':'+';b.setAttribute('aria-expanded',o.has(i));b.setAttribute('aria-label','Calculation for row '+(i+1));th.append(b)}else th.textContent=i+1;tr.append(th);
let c=1;for(const d of cs){while(c<d.c){tr.append(document.createElement('td'));c++}const td=document.createElement('td'),a=Sheet.name(d.c)+(i+1),k=tab+'!'+a,edit=d.k==='y'||d.e;td.dataset.a=a;td.className=[d.k||'',d.x?'x':'',d.f?'n':'',d.e?'e':'',i===0?'t':''].join(' ').trim();if(d.b)td.style.fontWeight=700;let s=d.s||1;if(i<2)s=W.w.length-d.c+1;if(s>1)td.colSpan=s;
if(edit){let el;if(d.o){el=document.createElement('select');el.replaceChildren(new Option('Choose...',''),...d.o.map(x=>new Option(x)));el.value=bk.e[k]||''}else if(d.s>1){d.t=1;el=document.createElement('textarea');el.value=bk.e[k]||''}else{el=document.createElement('input');el.type='text';el.autocomplete='off';el.spellcheck=false}el.id='xc-'+a;el.setAttribute('aria-label',`${tab} ${a}`);td.append(el)}
tr.append(td);c+=s}while(c<=W.w.length){tr.append(document.createElement('td'));c++}tb.tBodies[0].append(tr)});$('xgrid').replaceChildren(tb);xshow()};
const xset=(a,v)=>{const k=tab+'!'+a,e=bk.e;v=v.trim();if(v===''||(bk.c[k].v!==undefined&&v===String(bk.c[k].v)))delete e[k];else e[k]=v;xsave();xshow()};
const rawOf=a=>{const k=tab+'!'+a,d=bk.c[k],e=bk.e[k];if(e!==undefined)return e;const v=d?.v;return v===undefined?'':typeof v==='number'&&d.f?.includes('%')?+(v*100).toPrecision(10)+'%':String(v)};
const pickCell=a=>{document.querySelector('#xgrid .sel')?.classList.remove('sel');const td=document.querySelector(`#xgrid td[data-a="${a}"]`);if(!td)return;td.classList.add('sel');sel=a;$('xaddr').textContent=a;$('xf').value=rawOf(a);$('xf').readOnly=!td.querySelector('input,textarea')};
const typing=()=>{const x=document.activeElement;return x&&(x.id==='xf'||x.closest?.('#xgrid td')&&x.tagName==='INPUT')&&x.value.trim()[0]==='='&&!x.readOnly?x:null};
/* While a formula is being typed, a click on another cell adds its address */
$('xgrid').addEventListener('pointerdown',e=>{const td=e.target.closest('td[data-a]'),x=typing();if(!td||!x||td.dataset.a===sel)return;e.preventDefault();const p=x.selectionStart,before=x.value.slice(0,p),r=td.dataset.a,b=lastRef&&before.endsWith(lastRef)?before.slice(0,-lastRef.length):before;if(b===before&&/[\w)%.]$/.test(before))return;x.value=b+r+x.value.slice(x.selectionEnd);lastRef=r;if(x.id!=='xf')$('xf').value=x.value;else{const t=$('xc-'+sel);if(t)t.value=x.value}x.setSelectionRange((b+r).length,(b+r).length)});
$('xgrid').addEventListener('click',e=>{const b=e.target.closest('th button');if(b){const l=+b.dataset.l,o=grp(),on=!o.has(l);on?o.add(l):o.delete(l);document.querySelectorAll(`#xgrid tr[data-g="${l}"]`).forEach(r=>r.hidden=!on);b.textContent=on?'−':'+';b.setAttribute('aria-expanded',on);return}const td=e.target.closest('td[data-a]');if(td&&!typing()&&!td.firstElementChild)pickCell(td.dataset.a)});
$('xgrid').addEventListener('focusin',e=>{const td=e.target.closest('td[data-a]');if(!td)return;lastRef='';pickCell(td.dataset.a);if(e.target.tagName==='INPUT'){e.target.value=rawOf(sel);e.target.select()}});
$('xgrid').addEventListener('input',e=>{lastRef='';$('xf').value=e.target.value;if(e.target.tagName!=='INPUT'){const td=e.target.closest('td[data-a]');td&&xset(td.dataset.a,e.target.value)}});
$('xgrid').addEventListener('focusout',e=>{const td=e.target.closest('td[data-a]');if(td&&e.target.tagName==='INPUT'){const v=e.target.value,a=td.dataset.a;if(v.trim()!==String(rawOf(a)).trim())xset(a,v);e.target.value=bk.show(tab,a)}});
$('xgrid').addEventListener('keydown',e=>{if(e.target.tagName!=='INPUT')return;if(e.key==='Escape'){e.target.value=rawOf(sel);e.target.blur()}else if(e.key==='Enter'){e.preventDefault();const c=sel.replace(/\d/g,''),r=+sel.replace(/\D/g,''),n=[...document.querySelectorAll('#xgrid td input,#xgrid td select')].find(x=>{const a=x.id.slice(3);return a.replace(/\d/g,'')===c&&+a.replace(/\D/g,'')>r});n?n.focus():e.target.blur()}});
$('xf').addEventListener('keydown',e=>{if(e.key==='Enter'&&sel&&!$('xf').readOnly){e.preventDefault();xset(sel,$('xf').value);const t=$('xc-'+sel);if(t?.tagName==='TEXTAREA')t.value=$('xf').value;$('xf').value=rawOf(sel)}});
$('xf').addEventListener('change',()=>{if(sel&&!$('xf').readOnly&&$('xf').value.trim()!==String(rawOf(sel)).trim()){xset(sel,$('xf').value);const t=$('xc-'+sel);if(t?.tagName==='TEXTAREA')t.value=$('xf').value}});
$('xtabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){tab=TABS[+b.id.slice(4)];xdraw();$('xgrid').scrollTo(0,0);$(b.id).focus({preventScroll:true})}});
for(const[i,on]of[['xopen',true],['xshut',false]])$(i).addEventListener('click',()=>{const o=grp();o.clear();if(on)leads().forEach(l=>o.add(l));xdraw()});
const calm=()=>{wiping=false;$('xclear').textContent='Clear my entries in this lesson'};
$('xclear').addEventListener('click',()=>{if(!bk)return;if(!wiping){wiping=true;$('xclear').textContent='Press again to clear them';return}calm();for(const k in bk.e)delete bk.e[k];xsave();xdraw()});
const xl=()=>{if(!cur)return;const f=XL[cur],ok=!!(f&&dl);$('xget').disabled=!ok;$('xnote').textContent=ok?'The page keeps your entries in this browser. The download is a blank copy for Excel.':f===null?'The sheet did not load. Reload the page to try again.':f&&dlKnown?'The page keeps your entries in this browser. Downloads aren’t available in this view, but the files are also in the project chat.':'Loading...'};
const xmake=n=>{if(n===cur&&XL[n]){bk=new Sheet.Book(XL[n].sheets,xs[n]||={});xdraw()}xl()};
const xload=n=>{bk=null;tab='Questions';calm();$('xgrid').replaceChildren();$('xtabs').replaceChildren();$('xt').textContent='';if(XL[n])xmake(n);else if(XL[n]===undefined&&!$('xl'+n)){const s=document.createElement('script');s.id='xl'+n;s.src=`data/x${n}.js`;s.onload=()=>xmake(n);s.onerror=()=>{XL[n]=null;xl()};document.body.append(s);xl()}else xl()};
$('xget').addEventListener('click',async()=>{const n=cur,f=XL[n];if(!f||!dl)return;$('xget').disabled=true;let t='';try{await dl.save({filename:f.name,data:Uint8Array.from(atob(f.b64),c=>c.charCodeAt(0))});t='Saved. Open it and start with the Questions sheet.'}catch(e){t=e?.code==='declined'?'Not saved. Press the button when you want it.':e?.code==='rate_limited'?'Please wait a moment, then press the button again.':'The file could not be saved here. It is also in the project chat.'}
if(n===cur){$('xget').disabled=false;$('xnote').textContent=t}});
const dlReady=d=>{dl=d;dlKnown=true;xl()};

/* Lesson view */
const SEC=[['play','Role play'],['watch','Watch'],['listen','Tutor'],['learn','Lesson'],['views','Both chairs'],['calc','Calculator'],['excel','Excel'],['map','Mind map'],['cases','Case study'],['deals','Real deals'],['quiz','Quiz'],['interview','Live practice']];
$('secs').innerHTML=SEC.map(([i,t])=>`<button id="to-${i}">${t}</button>`).join('');$('secs').addEventListener('click',e=>{const b=e.target.closest('button');b&&$(b.id.slice(3)).scrollIntoView()});
const STAGES=[['SAFE',0,37],['Convertible note',0,37],['Matching fund',0,37],['Revenue share',5,80],['Impact incentives',5,80],['Impact-linked loan',5,95],['Guarantee, sub loan',35,100]];
const open=(n,keep)=>{abort?.abort();busy=false;hush();cur=n;$('aud').pause();document.querySelectorAll('#extra audio').forEach(a=>a.pause());$('home').hidden=!!n;$('lesson').hidden=!n;if(!n){filmStop();home();return}
X=L[n];P.last=n;save();if(!keep){G={c:0,h:0,s:[],p:null};chat=[];role='';$('ans').value='';V=Object.fromEntries(X.sl.map(s=>[s[0],s[5]]))}
$('lt').textContent=`${n}. ${X.t}`;$('li0').textContent=`${X.intro} From pages ${X.pages} of the toolkit.`;$('prev').disabled=n===1;$('nextl').disabled=n===N;$('onward').textContent=n<N?`Next stop: ${L[n+1].t}`:'Back to the course map';
$('aud').src=`talk-${n}.mp3`;$('script').replaceChildren(...X.audio.map(t=>{const p=document.createElement('p');p.tabIndex=0;p.setAttribute('role','button');p.textContent=t===pause?'(Pause. Say your answer aloud.)':t;return p}));li=-1;$('tutor').classList.remove('think','talking');$('line').textContent=X.audio[0];filmLoad();
$('body').innerHTML=X.body;if($('stages'))$('stages').innerHTML=STAGES.map(([n,a,z])=>`<div class="bar"><span>${n}</span><span class="track"><i style="left:${a}%;width:${z-a}%"></i></span></div>`).join('');
$('vt').tBodies[0].innerHTML=X.views.map(r=>`<tr><th>${r[0]}</th>${r.slice(1).map((t,i)=>`<td data-l="${['Business','Investor or funder','Where they can meet'][i]}">${t}</td>`).join('')}</tr>`).join('');$('extra').innerHTML=X.extra||'';vbtn();
$('ct').textContent=X.calcT;$('ci').textContent=X.calcI;$('cbody').innerHTML=X.cases;deals();$('bank').innerHTML=X.bank.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('');
$('role').replaceChildren(...scenes().map(s=>new Option(s.t)));if(role)$('role').value=role;sliders();stepBox();calc();notesIn();mind();quiz();game();draw();lock();xload(n)};
const go=n=>{const h=n?'lesson-'+n:'home';if(location.hash.slice(1)===h){open(n);scrollTo(0,0)}else location.hash=h};
const at=()=>{const m=/^#lesson-([1-9])$/.exec(location.hash);return m?+m[1]:0};
addEventListener('hashchange',()=>{const n=at();if(n!==cur){open(n);scrollTo(0,0)}});
$('back').addEventListener('click',()=>go(0));$('prev').addEventListener('click',()=>go(cur-1));$('nextl').addEventListener('click',()=>go(cur+1));$('onward').addEventListener('click',()=>go(cur<N?cur+1:0));
const hot=window.claude?.hot;hot?.snapshot?.(()=>({cur,G,V,chat,role,ans:$('ans').value}));
const boot=d=>{const n=at();if(d?.cur&&d.cur===n){G=d.G;V=d.V;chat=d.chat||[];role=d.role||'';$('ans').value=d.ans||'';open(n,true)}else open(n)};
hot?.ready?hot.ready(boot):boot(hot?.data);
if(window.claude?.use)window.claude.use('downloads').then(dlReady).catch(()=>dlReady(null));else dlReady({save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}});
window.claude?.use?.('sample').then(s=>{if(s){sample=s;$('live').hidden=false;$('nolive').hidden=true}}).catch(()=>{});
}
