/* Real-market charts with wave counts. Data: data/examples.json (built and
   rule-checked by tools/gen_examples.py). */
(function(){
let DATA=null, wait=null;
function load(){
  if(DATA) return Promise.resolve(DATA);
  if(!wait) wait=fetch('data/examples.json?v=6').then(r=>r.json()).then(d=>{DATA={};d.forEach(e=>DATA[e.id]=e);return DATA});
  return wait;
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MON=['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];
const SYM={gold:'XAU/USD',spx:'S&P 500',ndx:'NASDAQ 100',oil:'WTI',btc:'BTC/USD',eurusd:'EUR/USD',tsla:'TSLA',aapl:'AAPL',nvda:'NVDA',silver:'XAG/USD',amzn:'AMZN',gbpusd:'GBP/USD'};
function fdate(d,long){const [y,m,dd]=d.split('-');return long?`${+dd} ${MON[m-1]} ${y}`:`${MON[m-1]} ${y}`}
function fp(v){return v<10?v.toFixed(4):v<100?v.toFixed(2):v<10000?v.toFixed(1):Math.round(v).toLocaleString('ru-RU')}
function fpS(v){return v<10?v.toFixed(4):v<100?v.toFixed(2):Math.round(v).toLocaleString('ru-RU')}
function isCorr(t){return /^(A|B|C|W|X|Y|Z|a|b|c|d|e)(\b|$| |\?)/.test(t)||t==='A–C'||t.startsWith('C')}
const THIN=/^(2|4|B|X|b|d|ii|iv)$/;

function mount(el,opts){
  opts=opts||{};
  const id=el.dataset.ex;
  el.classList.add('fig','wide');
  el.innerHTML='<div class="fh"><div><b>Загружаю график…</b></div></div><div class="chart"></div>';
  load().then(D=>{
    const e=D[id]; if(!e){el.innerHTML='<p>Нет данных '+esc(id)+'</p>';return}
    build(el,e,opts);
  }).catch(()=>{el.innerHTML='<div class="fb">Не удалось загрузить котировки. Откройте страницу через веб-сервер.</div>'});
}

function build(el,e,opts){
  const bare=opts.bare||el.dataset.bare==='1';
  let ci=+(el.dataset.count||0), log=!!e.log, fib=true, subOn=true;
  const sym=SYM[e.src.split('_')[0]]||'';
  const tabs=bare?'':`<div class="tabs">${e.counts.map((c,i)=>`<button type="button" data-i="${i}" class="${c.ok===false?'badc':''}">${c.ok===false?'✕ ':''}${esc(c.name)}</button>`).join('')}</div>`;
  el.innerHTML=`<div class="fh"><div><b>${esc(bare?'Что это за фигура?':e.title)}</b><small>${bare?'':esc(sym)+' · '}${esc(e.tf)} график · ${fdate(e.bars[0][0])} — ${fdate(e.bars[e.bars.length-1][0])}${e.live?' · последние бары ещё формируются':''}</small></div></div>
  ${tabs}
  <div class="ctl"><label><input type="checkbox" class="lg" ${log?'checked':''}> лог. шкала</label>${bare?'':'<label><input type="checkbox" class="fb2" checked> Фибоначчи</label><label><input type="checkbox" class="sb2" checked> подволны</label><button type="button" class="btn ghost sm rep">Проиграть заново</button>'}
  ${bare?'':'<span class="lgd"><i class="l-imp"></i>импульсные <i class="l-cor"></i>коррекционные <i class="l-fib"></i>Фибоначчи</span>'}</div>
  <div class="ohlc"></div><div class="chart"><svg role="img" aria-label="${esc(e.title)}"></svg></div>
  <div class="fb"></div>`;
  const svg=el.querySelector('svg'),oh=el.querySelector('.ohlc'),fb=el.querySelector('.fb');
  el.querySelectorAll('.tabs button').forEach(b=>b.addEventListener('click',()=>{ci=+b.dataset.i;draw(true)}));
  el.querySelector('.lg').addEventListener('change',ev=>{log=ev.target.checked;draw(false)});
  const on=(s,f)=>{const x=el.querySelector(s);if(x)x.addEventListener('change',f)};
  on('.fb2',ev=>{fib=ev.target.checked;draw(false)});
  on('.sb2',ev=>{subOn=ev.target.checked;draw(false)});
  const rep=el.querySelector('.rep');if(rep)rep.addEventListener('click',()=>draw(true));
  const B=e.bars,n=B.length,last=B[n-1];
  const setOH=b=>{const ch=(b[4]/b[1]-1)*100;oh.innerHTML=`<b>${fdate(b[0],e.tf==='дневной')}</b> O <span>${fp(b[1])}</span> H <span>${fp(b[2])}</span> L <span>${fp(b[3])}</span> C <span>${fp(b[4])}</span> <em class="${ch>=0?'u':'d'}">${ch>=0?'+':''}${ch.toFixed(2)}%</em>`};
  let geo=null;
  function draw(anim){
    const c=e.counts[ci];
    el.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',+b.dataset.i===ci));
    const W=svg.clientWidth||700,H=svg.clientHeight||420,narrow=W<520;
    const padL=8,padR=narrow?58:74,padT=10,padB=26,inT=30,inB=30;
    const x1=W-padR;
    let lo=Math.min(...B.map(b=>b[3])),hi=Math.max(...B.map(b=>b[2]));
    const fibs=[],groups=[];
    if(!bare&&fib&&c.fib) c.fib.forEach((f,gi)=>{
      const L=t=>c.labels.find(x=>x.t===t);const grp=[];
      if(f[0]==='ret'){const a=L(f[1]),b=L(f[2]);if(!a||!b)return;f[3].forEach(k=>grp.push({v:b.p+(a.p-b.p)*k,s:`${(k*100).toFixed(1).replace('.0','')}%`,t:`${(k*100).toFixed(1).replace('.0','')}% отката ${f[1]}→${f[2]}`,x0:b.i}))}
      if(f[0]==='ext'){const a=L(f[1]),b=L(f[2]),s=L(f[3]);if(!a||!b||!s)return;f[4].forEach(k=>grp.push({v:s.p+(b.p-a.p)*k,s:`${k} × ${f[1]}→${f[2]}`,t:`${k} × ${f[1]}→${f[2]} от ${f[3]}`,x0:s.i}))}
      grp.forEach(x=>fibs.push(x));if(grp.length>1)groups.push(grp);
    });
    fibs.forEach(f=>{lo=Math.min(lo,f.v);hi=Math.max(hi,f.v)});
    if(lo<=0)lo=Math.min(...B.map(b=>b[3]));
    const ly=v=>log?Math.log(v):v;
    const L0=ly(lo),L1=ly(hi);
    const Y=v=>padT+inT+(1-(ly(v)-L0)/(L1-L0))*(H-padT-padB-inT-inB);
    const yv=y=>{const t=1-(y-padT-inT)/(H-padT-padB-inT-inB);const r=L0+t*(L1-L0);return log?Math.exp(r):r};
    const cw=(x1-padL)/n, X=i=>padL+cw*(i+.5);
    geo={X,Y,yv,cw,padL,padR,W,H,padT,padB,x1};
    let g=`<defs><linearGradient id="pg-${e.id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f6f7fb"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs>`;
    g+=`<rect x="${padL}" y="${padT}" width="${x1-padL}" height="${H-padT-padB}" fill="url(#pg-${e.id})" rx="6"/>`;
    if(sym&&!bare) g+=`<text class="c-wm" x="${(padL+x1)/2}" y="${(padT+H-padB)/2+14}" text-anchor="middle">${esc(sym)}</text>`;
    // time grid
    const yrs=(Date.parse(last[0])-Date.parse(B[0][0]))/3.15e10;
    const marks=[];
    for(let i=1;i<n;i++){const a=B[i-1][0],b=B[i][0];
      if(yrs>2.5){if(a.slice(0,4)!==b.slice(0,4))marks.push([i,b.slice(0,4)])}
      else if(a.slice(5,7)!==b.slice(5,7))marks.push([i,MON[+b.slice(5,7)-1]+(b.slice(5,7)==='01'||!marks.length?' '+b.slice(0,4):'')]);}
    const minGap=narrow?54:68;let lx=-1e9;
    marks.forEach(([i,t])=>{const x=X(i)-cw/2;if(x-lx<minGap||x<padL+20||x>x1-24)return;lx=x;
      g+=`<line class="c-vg" x1="${x}" x2="${x}" y1="${padT}" y2="${H-padB}"/><text class="c-ax" x="${x}" y="${H-8}" text-anchor="middle">${t}</text>`});
    // price grid (hidden where a fib tag sits)
    const ticks=nice(lo,hi,narrow?4:6,log);
    const tags=[];
    if(fibs.length){fibs.slice().sort((a,b)=>Y(a.v)-Y(b.v)).forEach(f=>{let y=Y(f.v);const p=tags[tags.length-1];if(p&&y-p.y<17)y=p.y+17;tags.push({y,f})})}
    const lastY=Y(last[4]);
    ticks.forEach(v=>{const y=Y(v);if(y<padT+4||y>H-padB-4)return;g+=`<line class="c-grid" x1="${padL}" x2="${x1}" y1="${y}" y2="${y}"/>`;
      if(!tags.some(t=>Math.abs(t.y-y)<12)&&Math.abs(lastY-y)>12) g+=`<text class="c-ax" x="${x1+8}" y="${y+4}">${fpS(v)}</text>`});
    // fib zones + lines
    groups.forEach(gr=>{const ys=gr.map(f=>Y(f.v));const x0=X(Math.min(...gr.map(f=>f.x0)));g+=`<rect class="c-zone" x="${x0}" width="${x1-x0}" y="${Math.min(...ys)}" height="${Math.max(...ys)-Math.min(...ys)}"/>`});
    fibs.forEach(f=>{const y=Y(f.v);g+=`<line class="c-fib" x1="${X(f.x0)}" x2="${x1}" y1="${y}" y2="${y}"/>`});
    // candles
    const bw=Math.max(1,Math.min(11,cw*.64));
    let cs='';
    for(let i=0;i<n;i++){const [,o,h,l,cl]=B[i];const up=cl>=o,x=X(i).toFixed(1);
      cs+=`<line class="${up?'c-up':'c-dn'}" x1="${x}" x2="${x}" y1="${Y(h).toFixed(1)}" y2="${Y(l).toFixed(1)}"/>`;
      const y1=Y(Math.max(o,cl)),y2=Y(Math.min(o,cl));
      if(bw>2.4) cs+=`<rect class="${up?'c-up':'c-dn'}" x="${(X(i)-bw/2).toFixed(1)}" y="${y1.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1,y2-y1).toFixed(1)}" rx="${bw>6?1:0}"/>`;}
    g+=`<g class="${bare?'':'cnd'}">${cs}</g>`;
    // last price
    g+=`<line class="c-last" x1="${padL}" x2="${x1}" y1="${lastY}" y2="${lastY}"/><rect class="c-lastp" x="${x1+2}" y="${lastY-9}" width="${padR-4}" height="18" rx="4"/><text class="c-lastt" x="${x1+8}" y="${lastY+4}">${fpS(last[4])}</text>`;
    // fib tags on axis
    tags.forEach(({y,f})=>{g+=`<rect class="c-ftag" x="${x1+2}" y="${y-8.5}" width="${padR-4}" height="17" rx="4"/><text class="c-ftagt" x="${x1+7}" y="${y+4}">${fpS(f.v)}</text>`});
    fibs.forEach(f=>{const y=Y(f.v);g+=`<text class="c-fibt" x="${x1-6}" y="${y-4}" text-anchor="end">${esc(f.s)}</text>`});
    if(!bare){
      const labs=c.labels;
      const main=labs.filter(x=>x.lvl===0), sub=labs.filter(x=>x.lvl===1);
      const corr=!/impulse|diagonal/.test(c.kind)||c.kind==='none';
      const bad=c.ok===false;
      const col=bad?'bad':corr?'corr':'imp';
      const P=x=>[X(x.i),Y(x.p)];
      // sub-wave path through all pivots in time order
      if(sub.length&&subOn){const seq=labs.slice().sort((a,b)=>a.i-b.i);
        for(let k=1;k<seq.length;k++){const a=P(seq[k-1]),b=P(seq[k]);const sc=bad?'bad':isCorr(seq[k].t)?'corr':'imp';
          g+=`<line class="c-sub ${sc}" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/>`}}
      // halo then segments, drawn one after another
      if(main.length>1){
        g+=`<polyline class="c-halo" points="${main.map(x=>P(x).map(v=>v.toFixed(1)).join(',')).join(' ')}"/>`;
        for(let k=1;k<main.length;k++){const a=P(main[k-1]),b=P(main[k]);const thin=THIN.test(main[k].t);
          g+=`<line class="c-seg ${col} ${thin?'thin':''} ${anim?'draw':''}" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" ${anim?`pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1;animation-duration:.42s;animation-delay:${((k-1)*.32).toFixed(2)}s"`:''}/>`}
      }
      // channel from data-chan="a,b,c": line a-b, parallel through c (in screen space)
    if(el.dataset.chan){const [ta,tb,tc]=el.dataset.chan.split(',');const Lb=t=>labs.find(x=>x.t===t&&x.lvl===0);const A=Lb(ta),Bb=Lb(tb),C=Lb(tc);
      if(A&&Bb&&C){const [ax,ay]=P(A),[bx,by]=P(Bb),[cx,cy]=P(C);const k=(by-ay)/(bx-ax);const xe=X(n-1);
        g+=`<line class="c-chan" x1="${ax}" y1="${ay}" x2="${xe}" y2="${ay+k*(xe-ax)}"/><line class="c-chan" x1="${cx}" y1="${cy}" x2="${xe}" y2="${cy+k*(xe-cx)}"/>`;}}
    // pivot dots
      labs.forEach(x=>{if(x.lvl===1&&!subOn)return;const [px,py]=P(x);g+=`<circle class="c-dot ${bad?'bad':isCorr(x.t)?'corr':'imp'} ${x.lvl?'s':''}" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${x.lvl?2.6:3.6}"/>`});
      // labels: main = filled badges, sub = coloured text
      const placed=[];
      const ord=labs.slice().sort((a,b)=>a.lvl-b.lvl);
      ord.forEach(x=>{
        if(x.lvl===1&&!subOn)return;
        const k=main.indexOf(x);
        const up=x.hl==='H',s=x.lvl===1;const cc=bad?'bad':isCorr(x.t)?'corr':'imp';
        let [px,py]=P(x);
        const off=s?14:20;let cy=py+(up?-off:off);
        const wdt=s?Math.max(12,x.t.length*7+6):Math.max(22,x.t.length*8.5+12);
        cy=Math.max(padT+11,Math.min(H-padB-11,cy));
        let cx=Math.max(padL+wdt/2+2,Math.min(x1-wdt/2-2,px));
        // nudge away from already placed labels
        for(let t=0;t<4;t++){const hit=placed.find(q=>Math.abs(q[0]-cx)<(q[2]+wdt)/2&&Math.abs(q[1]-cy)<(s?14:20));if(!hit)break;cy+=up?-14:14}
        placed.push([cx,cy,wdt]);
        const delay=anim?(s?.25+k*.05:.15+Math.max(0,k)*.32).toFixed(2):0;
        if(s){g+=`<text class="c-sl ${cc} ${anim?'pop':''}" style="animation-delay:${delay}s" x="${cx.toFixed(1)}" y="${(cy+4).toFixed(1)}" text-anchor="middle">${esc(x.t)}</text>`}
        else{g+=`<g class="c-badge ${cc} ${anim?'pop':''}" style="animation-delay:${delay}s"><line x1="${px.toFixed(1)}" y1="${(py+(up?-4:4)).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(cy+(up?10:-10)).toFixed(1)}"/><rect x="${(cx-wdt/2).toFixed(1)}" y="${(cy-11).toFixed(1)}" width="${wdt.toFixed(1)}" height="22" rx="11"/><text x="${cx.toFixed(1)}" y="${(cy+4.5).toFixed(1)}" text-anchor="middle">${esc(x.t)}</text></g>`}
      });
    }
    g+=`<g class="c-cross" style="opacity:0"><line class="cx" y1="${padT}" y2="${H-padB}"/><line class="cy" x1="${padL}" x2="${x1}"/><rect class="cyp" x="${x1+2}" width="${padR-4}" height="18" rx="4"/><text class="cyt" x="${x1+8}"></text></g>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=g;
    setOH(last);
    if(!bare){
      fb.innerHTML=`<p class="note">${esc(c.note||'')}</p>`+
      (fibs.length?`<div class="chips fibchips">${fibs.map(f=>`<span class="chip f">${esc(f.t)}: <b>${fp(f.v)}</b></span>`).join('')}</div>`:'')+
      (c.ratios&&c.ratios.length?`<div class="chips">${c.ratios.map(r=>`<span class="chip">${esc(r[0])}: <b>${esc(typeof r[1]==='number'?r[1].toFixed(3).replace(/0+$/,'').replace(/\.$/,''):r[1])}</b></span>`).join('')}</div>`:'')+
      (c.rules&&c.rules.length?`<ul class="checks">${c.rules.map(r=>`<li class="${r[1]?'':'x'}">${esc(r[0])}</li>`).join('')}</ul>`:'')+
      `<div class="chips">${c.labels.filter(x=>x.lvl===0).map(x=>`<span class="chip p ${isCorr(x.t)?'corr':''}"><i>${esc(x.t)}</i>${fdate(x.d,e.tf==='дневной')} · <b>${fp(x.p)}</b></span>`).join('')}</div>`;
    } else fb.innerHTML='';
  }
  function nice(a,b,k,lg){
    if(lg&&b/a>3){const out=[];let p=Math.pow(10,Math.floor(Math.log10(a)));for(;p<=b*1.01;p*=10)[1,2,5].forEach(m=>{const v=p*m;if(v>=a&&v<=b)out.push(v)});return out}
    const r=(b-a)/k,p=Math.pow(10,Math.floor(Math.log10(r))),m=r/p,st=(m<1.5?1:m<3?2:m<7?5:10)*p;const out=[];for(let v=Math.ceil(a/st)*st;v<=b;v+=st)out.push(v);return out}
  svg.addEventListener('pointermove',ev=>{if(!geo)return;const r=svg.getBoundingClientRect();const k=geo.W/r.width;const x=(ev.clientX-r.left)*k,y=(ev.clientY-r.top)*k;
    const i=Math.round((x-geo.padL)/geo.cw-.5);const cr=svg.querySelector('.c-cross');if(!cr)return;
    if(i<0||i>=n||y<geo.padT||y>geo.H-geo.padB){cr.style.opacity=0;setOH(last);return}
    cr.style.opacity=1;const cx=geo.X(i);
    cr.querySelector('.cx').setAttribute('x1',cx);cr.querySelector('.cx').setAttribute('x2',cx);
    cr.querySelector('.cy').setAttribute('y1',y);cr.querySelector('.cy').setAttribute('y2',y);
    cr.querySelector('.cyp').setAttribute('y',y-9);const t=cr.querySelector('.cyt');t.setAttribute('y',y+4);t.textContent=fpS(geo.yv(y));
    setOH(B[i])});
  svg.addEventListener('pointerleave',()=>{const cr=svg.querySelector('.c-cross');if(cr)cr.style.opacity=0;setOH(last)});
  let first=true;const ro=new ResizeObserver(()=>{draw(first);first=false});ro.observe(svg);
}
function thumb(e){ // small chart for case cards
  const B=e.bars,n=B.length,w=300,h=110;const lo=Math.min(...B.map(b=>b[3])),hi=Math.max(...B.map(b=>b[2]));
  const X=i=>(i/(n-1)*w).toFixed(1),Yp=v=>(h-10-(v-lo)/(hi-lo)*(h-20)).toFixed(1);
  const d=B.map((b,i)=>(i?'L':'M')+X(i)+','+Yp(b[4])).join('');
  const c=e.counts[0];const main=c.labels.filter(x=>x.lvl===0);
  const corr=!/impulse|diagonal/.test(c.kind);const col=corr?'var(--red)':'var(--blue)';
  const m=main.map((x,i)=>(i?'L':'M')+X(x.i)+','+Yp(x.p)).join('');
  const gid='tg-'+e.id;
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8a90a3" stop-opacity=".22"/><stop offset="1" stop-color="#8a90a3" stop-opacity="0"/></linearGradient></defs><path d="${d}L${w},${h}L0,${h}Z" fill="url(#${gid})"/><path d="${d}" fill="none" stroke="#9aa0b2" stroke-width="1.2" vector-effect="non-scaling-stroke"/><path d="${m}" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="${m}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
window.Charts={mount,load,thumb};
})();
