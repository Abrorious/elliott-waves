{
const C=window.COURSE, view=document.getElementById('view');
C.modules.sort((a,b)=>a.n-b.n);
const N=C.modules.length;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- storage ---------- */
const KEY='ew-progress-v1', LAST='ew-last-v1', PREF='ew-prefs-v1';
const load=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')}catch(e){return{}}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let prog=load(KEY), last=load(LAST), pref=load(PREF);
const save=()=>store(KEY,prog);
const P=id=>prog[id]||(prog[id]={});
const done=id=>!!(prog[id]&&prog[id].done);
const readOf=id=>done(id)?1:((prog[id]&&prog[id].read)||0);
if(pref.fs)document.body.dataset.fs=pref.fs;

function progUI(){
  const n=C.modules.filter(m=>done(m.id)).length;
  $('#progring').style.strokeDashoffset=100-n/N*100;
  $('#progtxt').textContent=`${n} из ${N}`;
}

/* ---------- small UI services ---------- */
let toastT,resumeT;
function toast(html,action,label){
  const t=$('#toast');clearTimeout(toastT);
  t.innerHTML=`<span>${html}</span>${action?`<button type="button" class="go">${label}</button>`:''}<button type="button" class="x" aria-label="Закрыть">✕</button>`;
  requestAnimationFrame(()=>t.classList.add('on'));
  const hide=()=>t.classList.remove('on');
  if(action)t.querySelector('.go').onclick=()=>{hide();action()};
  t.querySelector('.x').onclick=hide;
  toastT=setTimeout(hide,7000);
}
const hideToast=()=>{clearTimeout(toastT);$('#toast').classList.remove('on')};

/* celebration: confetti made of tiny waves and pivots */
function burst(x,y,n=42){
  if(reduce||!Element.prototype.animate)return;
  const box=document.createElement('div');box.className='burst';document.body.appendChild(box);
  const cols=['#2a36d9','#e0561a','#0e8a8c','#0f8a52','#6b5bd6'];
  for(let i=0;i<n;i++){
    const p=document.createElement('i');if(i%3===0)p.className='w';
    p.style.setProperty('--c',cols[i%cols.length]);p.style.setProperty('--s',(5+Math.random()*6)+'px');box.appendChild(p);
    const a=-Math.PI/2+(Math.random()-.5)*Math.PI*1.4, d=90+Math.random()*170, dx=Math.cos(a)*d, dy=Math.sin(a)*d, r=(Math.random()-.5)*720;
    p.animate([
      {transform:`translate(${x}px,${y}px) rotate(0)`,opacity:1},
      {transform:`translate(${x+dx}px,${y+dy}px) rotate(${r/2}deg)`,opacity:1,offset:.55},
      {transform:`translate(${x+dx*1.15}px,${y+dy+160}px) rotate(${r}deg)`,opacity:0}
    ],{duration:1200+Math.random()*500,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'});
  }
  setTimeout(()=>box.remove(),1900);
}
function burstFrom(el,n){const b=el.getBoundingClientRect();burst(b.left+b.width/2,b.top+b.height/2,n)}

/* reveal on scroll */
function reveal(root,sel){
  if(reduce||!('IntersectionObserver' in window))return;
  const els=$$(sel,root);
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
  els.forEach((el,i)=>{el.classList.add('rv');el.style.setProperty('--i',i%6);io.observe(el)});
}

/* count-up numbers */
function countUp(root){
  $$('[data-count-to]',root).forEach(el=>{
    const to=+el.dataset.countTo;if(reduce){el.textContent=to;return}
    const t0=performance.now(),dur=1300;
    (function f(t){const k=clamp((t-t0)/dur,0,1),e=1-Math.pow(1-k,3);el.textContent=Math.round(to*e);if(k<1)requestAnimationFrame(f)})(t0);
  });
}

/* pointer spotlight on cards and buttons */
document.addEventListener('pointermove',e=>{
  const t=e.target.closest&&e.target.closest('.mod,.btn');if(!t)return;
  const r=t.getBoundingClientRect();t.style.setProperty('--mx',(e.clientX-r.left)+'px');t.style.setProperty('--my',(e.clientY-r.top)+'px');
},{passive:true});

/* nav pill */
function movePill(){
  const nav=$('#topnav');let pill=$('.pill',nav);
  if(!pill){pill=document.createElement('span');pill.className='pill';nav.prepend(pill)}
  const on=$('a.on',nav);
  if(!on){pill.style.opacity=0;return}
  pill.style.opacity=1;pill.style.left=on.offsetLeft+'px';pill.style.width=on.offsetWidth+'px';
}
addEventListener('resize',movePill);

/* ---------- scroll: one listener, page-specific hook ---------- */
let onScroll=null, ticking=false;
const rbar=$('#rbar'), totop=$('#totop');
addEventListener('scroll',()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{ticking=false;
  const max=document.documentElement.scrollHeight-innerHeight, rp=max>0?scrollY/max:0;
  totop.style.setProperty('--rp',rp.toFixed(3));totop.classList.toggle('on',scrollY>innerHeight*.8);
  onScroll&&onScroll();
})},{passive:true});
totop.addEventListener('click',()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'}));

/* ---------- enhance dynamic content ---------- */
function enhance(root){
  $$('[data-schema]',root).forEach(el=>Schema.render(el));
  $$('[data-fractal]',root).forEach(el=>Scenes.fractal(el));
  $$('[data-lab]',root).forEach(el=>Lab.mount(el));
  // charts mount when they approach the viewport, so their wave count draws in front of the reader
  const charts=$$('[data-ex]',root);
  if(!('IntersectionObserver' in window)){charts.forEach(el=>Charts.mount(el));return}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.remove('figload');e.target.textContent='';Charts.mount(e.target)}),{rootMargin:'120px 0px'});
  charts.forEach(el=>{el.classList.add('figload');el.textContent='Загружаю график…';io.observe(el)});
}

/* ---------- quiz ---------- */
const L='АБВГДЕ';
const qHTML=(q,i,extra='',after='')=>`<div class="q" data-a="${q.a}"><p>${i}. ${q.q}${extra}</p><div class="opts">${q.o.map((o,j)=>`<button type="button" class="o" data-j="${j}" data-l="${L[j]}">${o}</button>`).join('')}</div><div class="ex"><div>${q.e}${after}</div></div></div>`;
function quizHTML(qs,id){
  return `<section class="quiz" id="quiz"><div class="qhead"><h2>Проверьте себя</h2><div class="qdots">${qs.map(()=>'<i></i>').join('')}</div></div>${qs.map((q,i)=>qHTML(q,i+1)).join('')}
  <div class="donebar"><span class="score">Ответьте на вопросы — разбор появится под каждым.</span><button type="button" class="btn ${done(id)?'ok':''}" id="markdone">${done(id)?'Урок пройден ✓':'Отметить урок пройденным'}</button></div></section>`;
}
function bindQuiz(root,onScore){
  const qs=$$('.q',root), sc=$('.score',root), dots=$$('.qdots i',root);
  const upd=()=>{const a=qs.filter(q=>q.classList.contains('answered'));const r=a.filter(q=>q.dataset.ok==='1').length;
    if(sc&&a.length)sc.textContent=`Верно ${r} из ${qs.length}`+(a.length<qs.length?` · осталось ${qs.length-a.length}`:'');
    onScore&&onScore(r,a.length,qs.length)};
  qs.forEach((q,qi)=>$$('.o',q).forEach(b=>b.addEventListener('click',()=>{
    if(q.classList.contains('answered'))return;q.classList.add('answered');
    const ok=+b.dataset.j===+q.dataset.a;q.dataset.ok=ok?'1':'0';b.classList.add(ok?'right':'wrong','picked');
    $(`.o[data-j="${q.dataset.a}"]`,q).classList.add('right');
    if(dots[qi])dots[qi].className=ok?'r':'w';
    upd();
  })));
}

/* ---------- home ---------- */
function lastLesson(){const m=last.id&&C.modules.find(x=>x.id===last.id);if(m&&!done(m.id))return m;return C.modules.find(m=>!done(m.id))||C.modules[0]}

/* the course itself drawn as one Elliott cycle: 8 legs, 2 lessons per leg */
function routeSVG(){
  const W=1200,H=300,px=40,top=46,bot=38;
  const piv=[.04,.38,.2,.8,.56,.97,.6,.78,.34], lab=['','1','2','3','4','5','A','B','C'];
  const ys=[piv[0]];for(let k=1;k<=8;k++){const a=piv[k-1],b=piv[k];ys.push((a+b)/2+(b>a?-.045:.045));ys.push(b)}
  const X=i=>px+i*(W-2*px)/16, Y=v=>H-bot-v*(H-top-bot);
  const pts=ys.map((v,i)=>[X(i),Y(v)]);
  const path=arr=>arr.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join('');
  const lastDone=C.modules.reduce((s,m,i)=>done(m.id)?i+1:s,0);
  const cur=lastLesson();
  let g=`<defs><linearGradient id="rgrad" x1="0" x2="1"><stop offset="0" stop-color="#0f8a52"/><stop offset="1" stop-color="#2a36d9"/></linearGradient><linearGradient id="rarea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2a36d9" stop-opacity=".12"/><stop offset="1" stop-color="#2a36d9" stop-opacity="0"/></linearGradient></defs>`;
  for(let i=0;i<5;i++){const y=top+i*(H-top-bot)/4;g+=`<line class="r-grid" x1="0" x2="${W}" y1="${y}" y2="${y}"/>`}
  C.parts.forEach((p,pi)=>{const ms=C.modules.filter(m=>m.part===pi);if(!ms.length)return;const i0=C.modules.indexOf(ms[0])+1,i1=C.modules.indexOf(ms[ms.length-1])+1;
    const x0=(X(i0-1)+X(i0))/2;if(pi)g+=`<line class="r-sep" x1="${x0}" x2="${x0}" y1="14" y2="${H-8}"/>`;
    g+=`<text class="r-part" x="${(X(i0)+X(i1))/2}" y="20" text-anchor="middle">${esc(p.t)}</text>`});
  g+=`<path class="r-base ${reduce?'':'r-anim'}" pathLength="1" d="${path(pts)}"/>`;
  if(lastDone){const dd=path(pts.slice(0,lastDone+1));g+=`<path class="r-area" d="${dd}L${pts[lastDone][0]},${H-bot+20}L${pts[0][0]},${H-bot+20}Z"/><path class="r-done ${reduce?'':'r-anim'}" pathLength="1" d="${dd}" style="animation-delay:.6s"/>`}
  g+=`<circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="5" fill="#8a8fa3"/>`;
  C.modules.forEach((m,i)=>{const [x,y]=pts[i+1],k=(i+1)/2,wl=Number.isInteger(k)?lab[k]:'',isUp=wl&&piv[k]>piv[k-1];
    const cls=done(m.id)?'done':(m===cur?'cur':'');
    g+=`<a href="#${m.id}" class="${cls}" data-i="${i}" aria-label="Урок ${m.n}: ${esc(m.title)}"><g class="${reduce?'':'r-pop'}" style="animation-delay:${(.25+i*.12).toFixed(2)}s">`+
      (wl?`<text x="${x}" y="${isUp?y-30:y+41}" text-anchor="middle" style="font:700 14px var(--sans);fill:${/[ABC]/.test(wl)?'var(--red)':'var(--blue)'};opacity:.6">${wl}</text>`:'')+
      (cls==='cur'?`<circle class="r-pulse" cx="${x}" cy="${y}" r="15"/>`:'')+
      `<circle class="r-node" cx="${x}" cy="${y}" r="15"/><text class="r-num" x="${x}" y="${y+4.5}" text-anchor="middle">${done(m.id)?'✓':m.n}</text></g></a>`});
  return `<div class="route"><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Карта курса">${g}</svg><div class="rtip"></div></div>`;
}
function bindRoute(root){
  const box=$('.route',root);if(!box)return;const tip=$('.rtip',box);
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){box.classList.add('go');io.disconnect()}},{threshold:.35});io.observe(box)}else box.classList.add('go');
  const show=a=>{const m=C.modules[+a.dataset.i],c=$('.r-node',a).getBoundingClientRect(),b=box.getBoundingClientRect();
    tip.innerHTML=`<small>Урок ${m.n} · ${m.minutes} мин${done(m.id)?' · пройден':readOf(m.id)>0?` · прочитано ${Math.round(readOf(m.id)*100)}%`:''}</small>${esc(m.title)}`;
    tip.style.left=(c.left+c.width/2-b.left)+'px';tip.style.top=(c.top-b.top)+'px';tip.classList.add('on')};
  $$('a',box).forEach(a=>{a.addEventListener('mouseenter',()=>show(a));a.addEventListener('focus',()=>show(a));a.addEventListener('mouseleave',()=>tip.classList.remove('on'));a.addEventListener('blur',()=>tip.classList.remove('on'))});
}

function home(){
  const nDone=C.modules.filter(m=>done(m.id)).length;
  const started=nDone>0||!!last.id||C.modules.some(m=>readOf(m.id)>0);
  const cur=lastLesson();
  const pct=Math.round(C.modules.reduce((s,m)=>s+readOf(m.id),0)/N*100);
  const qn=C.modules.reduce((s,m)=>s+m.quiz.length,0)+C.chartQuiz.length;
  const card=m=>{const r=readOf(m.id),p=prog[m.id]||{};
    const tags=[`<span class="tag">${m.minutes} мин</span>`];
    if(done(m.id))tags.push('<span class="tag dn">пройден</span>');else if(r>0)tags.push(`<span class="tag rd">прочитано ${Math.round(r*100)}%</span>`);
    if(p.of)tags.push(`<span class="tag sc">тест ${p.score||0}/${p.of}</span>`);
    return `<a class="mod ${done(m.id)?'done':''} ${m.core?'core':''}" href="#${m.id}" style="--p:${Math.round(r*100)}%">${Schema.mini(m.mini||'impulse',84,40,'mini')}<span class="n">${done(m.id)?'✓':m.n}</span><h3>${esc(m.title)}</h3><p>${esc(m.short)}</p><div class="meta">${tags.join('')}</div><i class="bar"></i></a>`};
  const parts=C.parts.map((p,pi)=>{const ms=C.modules.filter(m=>m.part===pi),k=ms.filter(m=>done(m.id)).length;
    return `<div class="part"><h2>${p.t}</h2><span>${p.s}</span><b class="pc ${k===ms.length?'full':''}">${k} из ${ms.length}</b></div><div class="mods">${ms.map(card).join('')}</div>`}).join('');
  view.innerHTML=`<section class="hero"><div class="txt"><h1><span class="ln"><span>Волны Эллиотта:</span></span><span class="ln"><span>от правил до сделки</span></span></h1>
  <p class="lead">Курс для тех, кто уже торгует. Все виды коррекций разобраны до уровня NEoWave, каждая фигура проверена на реальных графиках золота, индексов, нефти, биткоина и валют.</p>
  ${started?`<a class="resume" href="#${cur.id}"><span class="ring"><svg viewBox="0 0 36 36"><circle class="tr" cx="18" cy="18" r="15.9"/><circle class="fl" cx="18" cy="18" r="15.9" pathLength="100" style="stroke-dashoffset:100" data-to="${100-pct}"/></svg><b>${pct}%</b></span><span><small>Продолжить · урок ${cur.n} из ${N}</small><strong>${esc(cur.title)}</strong></span><span class="go"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>`:
  `<div class="cta"><a class="btn" href="#${cur.id}">Начать с первого урока</a><a class="btn ghost" href="#m05">Сразу к коррекциям</a></div>`}
  <div class="figs"><div><b data-count-to="${N}">${N}</b><span>уроков</span></div><div><b data-count-to="18">18</b><span>разборов графиков</span></div><div><b data-count-to="${qn}">${qn}</b><span>вопросов с разбором</span></div></div></div>
  <div class="stage" id="herostage"></div></section>
  <section class="band tint"><div class="wrap"><div class="part" style="margin-top:0"><h2>Маршрут курса</h2><span>Шестнадцать уроков, выложенных как один волновой цикл: пять волн вверх и коррекция A-B-C. Зелёные точки — пройдено, синяя — где вы сейчас.</span></div>${routeSVG()}
  <div class="route-lg"><span><i class="d"></i>пройден</span><span><i class="c"></i>следующий</span><span><i></i>впереди</span></div></div></section>
  <section class="band"><div class="wrap">${parts}
  <div class="part"><h2>На чём основан курс</h2><span>Десять книг, из которых взято то, что выдерживает проверку графиком</span></div>
  <div class="books">${C.books.map(b=>`<div class="book"><b>${b.t}</b><i>${b.a}</i><p>${b.w}</p></div>`).join('')}</div></div></section>`;
  Scenes.hero($('#herostage'));
  countUp(view);bindRoute(view);
  const fl=$('.resume .fl',view);if(fl)setTimeout(()=>fl.style.strokeDashoffset=fl.dataset.to,300);
  reveal(view,'.mod,.book');
}

/* ---------- lesson ---------- */
const sideHTML=(cur,secs)=>C.parts.map((p,pi)=>`<div class="lbl">${p.t}</div>${C.modules.filter(x=>x.part===pi).map(x=>`<a href="#${x.id}" class="${x===cur?'on':''} ${done(x.id)?'done':''}"><span class="k">${done(x.id)?'✓':x.n}</span>${esc(x.title)}</a>${x===cur&&secs?secs:''}`).join('')}`).join('');
const ICON_FOCUS='<svg viewBox="0 0 24 24"><path d="M4 9V5a1 1 0 0 1 1-1h4M20 9V5a1 1 0 0 0-1-1h-4M4 15v4a1 1 0 0 0 1 1h4M20 15v4a1 1 0 0 1-1 1h-4"/></svg>';

function lesson(m){
  const i=C.modules.indexOf(m),prev=C.modules[i-1],next=C.modules[i+1];
  const ids=[...m.sections.map((s,k)=>'s'+k),'quiz'], names=[...m.sections.map(s=>s.h),'Тест'];
  const secs=`<div class="secs"><i class="mark"></i>${ids.map((id,k)=>`<a href="#${m.id}" data-go="${id}">${names[k]}</a>`).join('')}</div>`;
  const foc=document.body.classList.contains('focus');
  view.innerHTML=`<div class="lesson"><nav class="side" aria-label="Уроки">${sideHTML(m,secs)}</nav><article class="art">
   <details class="mnav"><summary>Урок ${m.n} из ${N} · все уроки</summary><nav>${sideHTML(m)}</nav></details>
   <div class="kick"><span class="tag ${m.core?'core':''}">Урок ${m.n} из ${N}</span><span id="left">${m.minutes} мин</span>
     <span class="tools"><button type="button" class="iconbtn" data-fs="-" title="Мельче текст" aria-label="Уменьшить текст">A−</button><button type="button" class="iconbtn" data-fs="+" title="Крупнее текст" aria-label="Увеличить текст">A+</button><button type="button" class="iconbtn ${foc?'on':''}" id="focusbtn" title="Режим чтения (F)" aria-label="Режим чтения" aria-pressed="${foc}">${ICON_FOCUS}</button></span></div>
   <h1>${esc(m.title)}</h1><p class="lead">${m.lead}</p>
   <ul class="toc">${ids.map((id,k)=>`<li><a href="#${m.id}" data-go="${id}">${names[k]}</a></li>`).join('')}</ul>
   ${m.sections.map((s,k)=>`<section id="s${k}"><h2>${s.h}</h2>${s.html}</section>`).join('')}
   ${quizHTML(m.quiz,m.id)}
   <nav class="pager">${prev?`<a href="#${prev.id}"><small><span>← Предыдущий урок</span><kbd>←</kbd></small>${esc(prev.title)}</a>`:'<span></span>'}${next?`<a class="next" href="#${next.id}"><small><span>Следующий урок →</span><kbd>→</kbd></small>${esc(next.title)}</a>`:`<a class="next" href="#exam"><small><span>Финал →</span></small>Итоговый экзамен</a>`}</nav>
  </article></div>`;
  document.body.classList.add('reading');
  $$('[data-go]',view).forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();const t=document.getElementById(a.dataset.go);t&&t.scrollIntoView({behavior:reduce?'auto':'smooth'});const d=$('.mnav',view);if(d)d.open=false}));
  enhance(view);
  reveal(view,'.art section .rule,.art section .tip,.art section .warn,.art section .neely,.art section .tbl,.q');

  $$('[data-fs]',view).forEach(b=>b.addEventListener('click',()=>{const o=['s','m','l'];let k=o.indexOf(document.body.dataset.fs||'m');k=clamp(k+(b.dataset.fs==='+'?1:-1),0,2);document.body.dataset.fs=o[k];pref.fs=o[k];store(PREF,pref)}));
  $('#focusbtn',view).addEventListener('click',toggleFocus);

  // scroll spy, reading progress, section checkmarks
  const st=P(m.id);const seen=new Set(st.seen||[]);const startSec=st.sec||0;
  const secEls=ids.map(id=>document.getElementById(id));
  const sideLinks=$$('.side .secs a',view), tocLinks=$$('.toc a',view), mark=$('.side .mark',view), art=$('.art',view), left=$('#left',view);
  const paint=()=>{ids.forEach((id,k)=>{const r=seen.has(k);sideLinks[k]&&sideLinks[k].classList.toggle('read',r);tocLinks[k]&&tocLinks[k].classList.toggle('read',r)})};
  paint();
  let lastSave=0,curK=-1,user=false;const arm=()=>{user=true};addEventListener('wheel',arm,{once:true,passive:true});addEventListener('touchmove',arm,{once:true,passive:true});addEventListener('keydown',arm,{once:true});addEventListener('pointerdown',arm,{once:true});
  onScroll=()=>{
    const a=art.getBoundingClientRect(), total=a.height-innerHeight*.6;
    const rp=clamp((-a.top+innerHeight*.15)/total,0,1);
    rbar.style.setProperty('--rp',rp.toFixed(4));
    const line=innerHeight*.3;let k=0;secEls.forEach((el,j)=>{if(el&&el.getBoundingClientRect().top<line)k=j});
    if(k!==curK){curK=k;
      secEls.forEach((el,j)=>el&&el.classList.toggle('cur',j===k));
      sideLinks.forEach((l,j)=>l.classList.toggle('on',j===k));
      if(mark&&sideLinks[k]){mark.style.top=sideLinks[k].offsetTop+'px';mark.style.height=sideLinks[k].offsetHeight+'px'}
    }
    let changed=false;
    secEls.forEach((el,j)=>{if(!el||seen.has(j)||j===ids.length-1)return;if(el.getBoundingClientRect().bottom<innerHeight*.85){seen.add(j);changed=true}});
    if(changed)paint();
    if(!done(m.id))left.textContent=rp>.97?'дочитано':`осталось ~${Math.max(1,Math.ceil(m.minutes*(1-rp)))} мин`;
    const now=Date.now();
    if(user&&now-lastSave>800){lastSave=now;st.read=Math.max(st.read||0,+rp.toFixed(3));st.seen=[...seen];st.sec=k;save();last={id:m.id,sec:k,t:now};store(LAST,last)}
  };
  if(done(m.id))left.textContent=`${m.minutes} мин · пройден`;
  last={id:m.id,sec:startSec,t:Date.now()};store(LAST,last);

  // resume where the reader stopped
  if(startSec>0&&!done(m.id)&&secEls[startSec])resumeT=setTimeout(()=>toast(`Вы остановились на разделе «${esc(names[startSec])}»`,()=>secEls[startSec].scrollIntoView({behavior:reduce?'auto':'smooth'}),'Продолжить'),500);
  else hideToast();

  bindQuiz(view,(r,a,t)=>{Object.assign(P(m.id),{score:r,of:t});save();
    if(a===t&&r===t)burstFrom($('.qhead',view),30);
    if(a===t&&!done(m.id)&&!reduce){const b=$('#markdone',view);b.animate&&b.animate([{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:600,iterations:2})}
  });
  $('#markdone',view).addEventListener('click',ev=>{
    const b=ev.currentTarget, was=done(m.id);
    Object.assign(P(m.id),{done:true,at:Date.now(),read:1});save();progUI();
    b.textContent='Урок пройден ✓';b.classList.add('ok');
    const s=$(`.side a[href="#${m.id}"]:not([data-go])`,view);if(s){s.classList.add('done');$('.k',s).textContent='✓'}
    left.textContent=`${m.minutes} мин · пройден`;
    if(!was){burstFrom(b);const n=C.modules.filter(x=>done(x.id)).length;
      toast(next?`Урок ${m.n} пройден — это ${n} из ${N}. Дальше: «${esc(next.title)}»`:`Все уроки пройдены. Осталось сдать экзамен.`,()=>{location.hash=next?next.id:'exam'},next?'Открыть':'К экзамену')}
  });
}
function toggleFocus(){const on=document.body.classList.toggle('focus');pref.focus=on;store(PREF,pref);const b=$('#focusbtn');if(b){b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
  toast(on?'Режим чтения: меню скрыто. Нажмите F, чтобы вернуть.':'Меню уроков снова на месте.')}

/* keyboard: ← → between lessons, F for focus */
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  const ae=document.activeElement;if(ae&&(/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)||ae.isContentEditable))return;
  const h=(location.hash||'#home').slice(1),i=C.modules.findIndex(x=>x.id===h);if(i<0)return;
  if(e.key==='ArrowRight'&&C.modules[i+1]){location.hash=C.modules[i+1].id}
  else if(e.key==='ArrowLeft'&&C.modules[i-1]){location.hash=C.modules[i-1].id}
  else if(e.key==='f'||e.key==='F'||e.key==='а'){toggleFocus()}
});

/* ---------- other pages ---------- */
const head=(t,s)=>`<div class="pagehead"><h1>${t}</h1><p class="sub">${s}</p></div>`;
function cases(){
  return Charts.load().then(D=>{
    const ids=Object.keys(D);
    view.innerHTML=`<section class="band"><div class="wrap">${head('Разборы реальных графиков','Двенадцать структур с рынков золота, акций, нефти, биткоина и валют. Каждый завершённый счёт прошёл автоматическую проверку правил Эллиотта, все соотношения посчитаны по реальным ценам. Исключение — живой разбор золота 2026 года: там сценарии, а не завершённые фигуры. Переключайте основной и альтернативный счёт и смотрите, что меняется.')}
    <div class="cases">${ids.map(id=>`<a class="case" href="#case-${id}">${Charts.thumb(D[id])}<b>${esc(D[id].title)}</b><small>${esc(D[id].tf)} график · ${D[id].counts.length>1?D[id].counts.length+' варианта счёта':'один счёт'}</small></a>`).join('')}</div></div></section>`;
    reveal(view,'.case');
  });
}
function oneCase(id){
  return Charts.load().then(D=>{const e=D[id];if(!e)return cases();
    const txt=C.caseText[id]||'';
    view.innerHTML=`<div class="lesson"><nav class="side"><div class="lbl">Разборы</div>${Object.keys(D).map(k=>`<a href="#case-${k}" class="${k===id?'on':''}">${esc(D[k].title)}</a>`).join('')}</nav><article class="art"><div class="kick"><a href="#cases">← Все разборы</a></div><h1>${esc(e.title)}</h1><div data-ex="${id}"></div><section>${txt}</section></article></div>`;
    document.body.classList.add('reading');
    const art=$('.art',view);
    onScroll=()=>{const a=art.getBoundingClientRect();rbar.style.setProperty('--rp',clamp((-a.top+innerHeight*.15)/Math.max(1,a.height-innerHeight*.6),0,1).toFixed(4))};
    enhance(view);});
}
function lab(){
  view.innerHTML=`<section class="band"><div class="wrap">${head('Лаборатория фигур','Здесь правила перестают быть текстом. Двигайте точки — и смотрите, в какой момент импульс превращается в диагональ, зигзаг в плоскую, а сужающийся треугольник в расширяющийся.')}<div data-lab></div>
  <h2>Что попробовать</h2><div class="books">${C.labTasks.map(t=>`<div class="book"><b>${t.t}</b><p>${t.d}</p></div>`).join('')}</div></div></section>`;
  enhance(view);reveal(view,'.book');
}
function cheat(){
  view.innerHTML=`<section class="band"><div class="wrap">${head('Шпаргалка по фигурам','Правила — то, что нарушать нельзя. Ориентиры — то, что бывает чаще всего. Держите эту страницу открытой рядом с графиком.')}
  <div class="cheat-lg"><span><i style="background:var(--blue)"></i>пятёрка</span><span><i style="background:var(--red)"></i>тройка</span><span><i style="background:repeating-linear-gradient(90deg,#a3a8b8 0 5px,transparent 5px 9px)"></i>тренд до и после фигуры</span><span><i style="background:#e6e0fb;height:10px"></i>сама фигура</span></div>
  <div class="cheat">${C.cheat.map(c=>`<div class="card">${Schema.card(c.s,360,170)}<h3>${c.t}</h3><ul>${c.r.map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>
  <h2>Соотношения Фибоначчи</h2><div class="tbl">${C.fibTable}</div></div></section>`;
  reveal(view,'.card');
}
function exam(){
  const pool=C.modules.flatMap(m=>m.quiz.map(q=>Object.assign({m:m.n},q)));
  const pick=pool.sort(()=>Math.random()-.5).slice(0,20);
  const ch=C.chartQuiz.slice().sort(()=>Math.random()-.5).slice(0,5);
  view.innerHTML=`<section class="band"><div class="wrap" style="max-width:860px">${head('Итоговый экзамен','Двадцать случайных вопросов из всех уроков и пять реальных графиков без разметки. Порог — 80%. Каждый раз набор новый.')}
  <div class="quiz" style="margin-top:0"><div class="qhead"><h2>Узнайте фигуру на графике</h2></div>${ch.map((q,i)=>`<div data-ex="${q.ex}" data-bare="1" data-count="${q.count||0}"></div>${qHTML(q,i+1,'',` <a href="#case-${q.ex}">Открыть разбор</a>`)}`).join('')}</div>
  <div class="quiz"><div class="qhead"><h2>Теория и практика</h2></div>${pick.map((q,i)=>qHTML(q,i+1+ch.length,` <small style="color:var(--ink2);font-weight:400">(урок ${q.m})</small>`)).join('')}
  <div class="donebar"><span class="score" id="examscore">Отвечайте на вопросы — счёт появится здесь.</span><button class="btn ghost" type="button" id="examnew">Новый набор вопросов</button></div></div></div></section>`;
  enhance(view);
  $('#examnew').addEventListener('click',()=>{exam();scrollTo({top:0,behavior:'auto'})});
  bindQuiz(view,(r,a,t)=>{const el=$('#examscore');el.textContent=`Отвечено ${a} из ${t}, верно ${r}.`+(a===t?(r/t>=.8?' Экзамен сдан — вы готовы размечать рынок самостоятельно.':' Пока ниже 80%. Вернитесь к урокам, где ошиблись, и попробуйте снова.'):'');
    if(a===t&&r/t>=.8)burstFrom(el,70)});
}

/* ---------- router with page transitions ---------- */
let first=true;
function render(){
  const h=(location.hash||'#home').slice(1);
  onScroll=null;clearTimeout(resumeT);hideToast();document.body.classList.remove('reading');
  document.body.classList.toggle('focus',!!pref.focus&&/^m\d\d$/.test(h));rbar.style.setProperty('--rp',0);
  $$('.topnav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+h||(h.startsWith('case-')&&a.getAttribute('href')==='#cases')||(/^m\d\d$/.test(h)&&a.getAttribute('href')==='#home')));
  movePill();
  const m=C.modules.find(x=>x.id===h);
  let r;
  if(m) lesson(m); else if(h==='cases') r=cases(); else if(h.startsWith('case-')) r=oneCase(h.slice(5)); else if(h==='lab') lab(); else if(h==='cheat') cheat(); else if(h==='exam') exam(); else home();
  scrollTo({top:0,behavior:'instant'});
  if(onScroll)requestAnimationFrame(()=>onScroll&&onScroll());
  return r;
}
function route(){
  if(first||reduce||!document.startViewTransition){first=false;render();return}
  document.startViewTransition(()=>render());
}
addEventListener('hashchange',route);
progUI();route();
addEventListener('claude:export',e=>{try{e.detail.setRows('#view',C.modules.map(m=>({'Урок':m.n+'. '+m.title,'Пройден':done(m.id)?'да':'нет'})))}catch(_){}});
}
