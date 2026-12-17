{
const C=window.COURSE, view=document.getElementById('view');
C.modules.sort((a,b)=>a.n-b.n);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='ew-progress-v1';
let prog={};try{prog=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(prog))}catch(e){}};
const done=id=>!!(prog[id]&&prog[id].done);
function progUI(){const n=C.modules.filter(m=>done(m.id)).length;document.getElementById('progbar').style.width=(n/C.modules.length*100)+'%';document.getElementById('progtxt').textContent=`${n} из ${C.modules.length}`}

function enhance(root){
  root.querySelectorAll('[data-schema]').forEach(el=>Schema.render(el));
  root.querySelectorAll('[data-ex]').forEach(el=>Charts.mount(el));
  root.querySelectorAll('[data-fractal]').forEach(el=>Scenes.fractal(el));
  root.querySelectorAll('[data-lab]').forEach(el=>Lab.mount(el));
}
function quizHTML(qs,id){
  return `<section class="quiz" id="quiz"><h2>Проверьте себя</h2>${qs.map((q,i)=>`<div class="q" data-a="${q.a}"><p>${i+1}. ${q.q}</p><div class="opts">${q.o.map((o,j)=>`<button type="button" class="o" data-j="${j}">${o}</button>`).join('')}</div><div class="ex">${q.e}</div></div>`).join('')}
  <div class="donebar"><span class="score"></span><button type="button" class="btn" id="markdone">${done(id)?'Урок пройден — повторить':'Отметить урок пройденным'}</button></div></section>`;
}
function bindQuiz(root,onScore){
  const qs=[...root.querySelectorAll('.q')];const sc=root.querySelector('.score');
  const upd=()=>{const a=qs.filter(q=>q.classList.contains('answered'));const r=a.filter(q=>q.dataset.ok==='1').length;if(sc)sc.textContent=a.length?`Верно ${r} из ${qs.length}`:'';onScore&&onScore(r,a.length,qs.length)};
  qs.forEach(q=>q.querySelectorAll('.o').forEach(b=>b.addEventListener('click',()=>{
    if(q.classList.contains('answered'))return;q.classList.add('answered');
    const ok=+b.dataset.j===+q.dataset.a;q.dataset.ok=ok?'1':'0';b.classList.add(ok?'right':'wrong');
    q.querySelector(`.o[data-j="${q.dataset.a}"]`).classList.add('right');upd()})));
}

function home(){
  const parts=C.parts.map((p,pi)=>`<div class="part"><h2>${p.t}</h2><span>${p.s}</span></div><div class="mods">${C.modules.filter(m=>m.part===pi).map(m=>`
   <a class="mod ${done(m.id)?'done':''} ${m.core?'core':''}" href="#${m.id}">${Schema.mini(m.mini||'impulse',84,40,'mini')}<div class="n">${m.n}</div><h3>${esc(m.title)}</h3><p>${esc(m.short)}</p><div class="meta"><span>${m.minutes} мин чтения</span>${done(m.id)?'<b>пройден</b>':''}</div></a>`).join('')}</div>`).join('');
  const qn=C.modules.reduce((s,m)=>s+m.quiz.length,0);
  view.innerHTML=`<section class="hero"><div class="txt"><h1>Волны Эллиотта: от правил до сделки</h1>
  <p class="lead">Курс для тех, кто уже торгует. Все виды коррекций разобраны до уровня NEoWave, каждая фигура проверена на реальных графиках золота, индексов, нефти, биткоина и валют.</p>
  <div class="cta"><a class="btn" href="#${firstOpen()}">${Object.keys(prog).length?'Продолжить':'Начать с первого урока'}</a><a class="btn ghost" href="#m05">Сразу к коррекциям</a></div>
  <div class="figs"><div><b>${C.modules.length}</b><span>уроков</span></div><div><b>18</b><span>разборов реальных графиков</span></div><div><b>${qn+C.chartQuiz.length}</b><span>вопросов с разбором</span></div></div></div>
  <div class="stage" id="herostage"></div></section>
  <section class="band"><div class="wrap">${parts}
  <div class="part"><h2>На чём основан курс</h2><span>Десять книг, из которых взято то, что выдерживает проверку графиком</span></div>
  <div class="books">${C.books.map(b=>`<div class="book"><b>${b.t}</b><i>${b.a}</i><p>${b.w}</p></div>`).join('')}</div></div></section>`;
  Scenes.hero(document.getElementById('herostage'));
}
function firstOpen(){const m=C.modules.find(m=>!done(m.id));return m?m.id:C.modules[0].id}

function lesson(m){
  const i=C.modules.indexOf(m),prev=C.modules[i-1],next=C.modules[i+1];
  const side=C.parts.map((p,pi)=>`<div class="lbl">${p.t}</div>${C.modules.filter(x=>x.part===pi).map(x=>`<a href="#${x.id}" class="${x===m?'on':''} ${done(x.id)?'done':''}"><span class="k">${done(x.id)?'✓':x.n}</span>${esc(x.title)}</a>`).join('')}`).join('');
  view.innerHTML=`<div class="lesson"><nav class="side">${side}</nav><article class="art">
   <details class="mnav"><summary>Урок ${m.n} из ${C.modules.length} · все уроки</summary><nav>${side}</nav></details>
   <div class="kick">Урок ${m.n} · ${m.minutes} минут</div><h1>${esc(m.title)}</h1><p class="lead">${m.lead}</p>
   <ul class="toc">${m.sections.map((s,k)=>`<li><a href="#${m.id}" data-go="s${k}">${s.h}</a></li>`).join('')}<li><a href="#${m.id}" data-go="quiz">Тест</a></li></ul>
   ${m.sections.map((s,k)=>`<section id="s${k}"><h2>${s.h}</h2>${s.html}</section>`).join('')}
   ${quizHTML(m.quiz,m.id)}
   <div class="pager">${prev?`<a href="#${prev.id}"><small>← Предыдущий</small>${esc(prev.title)}</a>`:'<span></span>'}${next?`<a class="next" href="#${next.id}"><small>Следующий →</small>${esc(next.title)}</a>`:`<a class="next" href="#exam"><small>Финал →</small>Экзамен</a>`}</div>
  </article></div>`;
  view.querySelectorAll('[data-go]').forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();document.getElementById(a.dataset.go).scrollIntoView({behavior:'smooth'})}));
  enhance(view);
  bindQuiz(view,(r,a,t)=>{prog[m.id]=Object.assign(prog[m.id]||{},{score:r,of:t});save()});
  view.querySelector('#markdone').addEventListener('click',ev=>{prog[m.id]=Object.assign(prog[m.id]||{},{done:true,at:Date.now()});save();progUI();ev.target.textContent='Урок пройден ✓';
    const side=view.querySelector(`.side a[href="#${m.id}"]`);if(side){side.classList.add('done');side.querySelector('.k').textContent='✓'}});
}
function cases(){
  Charts.load().then(D=>{
    const ids=Object.keys(D);
    view.innerHTML=`<section class="band"><div class="wrap"><h1>Разборы реальных графиков</h1><p class="lead" style="max-width:760px;color:var(--ink2)">Двенадцать структур с рынков золота, акций, нефти, биткоина и валют. Каждый завершённый счёт прошёл автоматическую проверку правил Эллиотта, все соотношения посчитаны по реальным ценам. Исключение — живой разбор золота 2026 года: там сценарии, а не завершённые фигуры. Переключайте основной и альтернативный счёт и смотрите, что меняется.</p>
    <div class="cases">${ids.map(id=>`<a class="case" href="#case-${id}">${Charts.thumb(D[id])}<b>${esc(D[id].title)}</b><small>${esc(D[id].tf)} график · ${D[id].counts.length>1?D[id].counts.length+' варианта счёта':'один счёт'}</small></a>`).join('')}</div></div></section>`;
  });
}
function oneCase(id){
  Charts.load().then(D=>{const e=D[id];if(!e){cases();return}
    const txt=C.caseText[id]||'';
    view.innerHTML=`<div class="lesson"><nav class="side"><div class="lbl">Разборы</div>${Object.keys(D).map(k=>`<a href="#case-${k}" class="${k===id?'on':''}">${esc(D[k].title)}</a>`).join('')}</nav><article class="art"><div class="kick"><a href="#cases">← Все разборы</a></div><h1>${esc(e.title)}</h1><div data-ex="${id}"></div>${txt}</article></div>`;
    enhance(view);});
}
function lab(){
  view.innerHTML=`<section class="band"><div class="wrap"><h1>Лаборатория фигур</h1><p class="lead" style="max-width:760px;color:var(--ink2)">Здесь правила перестают быть текстом. Двигайте точки — и смотрите, в какой момент импульс превращается в диагональ, зигзаг в плоскую, а сужающийся треугольник в расширяющийся.</p><div data-lab></div>
  <h2>Что попробовать</h2><div class="books">${C.labTasks.map(t=>`<div class="book"><b>${t.t}</b><p>${t.d}</p></div>`).join('')}</div></div></section>`;
  enhance(view);
}
function cheat(){
  view.innerHTML=`<section class="band"><div class="wrap"><h1>Шпаргалка по фигурам</h1><p class="lead" style="max-width:760px;color:var(--ink2)">Правила — то, что нарушать нельзя. Ориентиры — то, что бывает чаще всего. Держите эту страницу открытой рядом с графиком.</p>
  <div class="cheat-lg"><span><i style="background:var(--blue)"></i>пятёрка</span><span><i style="background:#e8590c"></i>тройка</span><span><i style="background:repeating-linear-gradient(90deg,#a3a8b8 0 5px,transparent 5px 9px)"></i>тренд до и после фигуры</span><span><i style="background:#e6e0fb;height:10px"></i>сама фигура</span></div>
  <div class="cheat">${C.cheat.map(c=>`<div class="card">${Schema.card(c.s,360,170)}<h3>${c.t}</h3><ul>${c.r.map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>
  <h2>Соотношения Фибоначчи</h2><div class="tbl">${C.fibTable}</div></div></section>`;
}
function exam(){
  const pool=C.modules.flatMap(m=>m.quiz.map(q=>Object.assign({m:m.n},q)));
  const pick=pool.sort(()=>Math.random()-.5).slice(0,20);
  const ch=C.chartQuiz.slice().sort(()=>Math.random()-.5).slice(0,5);
  view.innerHTML=`<section class="band"><div class="wrap" style="max-width:860px"><h1>Итоговый экзамен</h1><p class="lead" style="color:var(--ink2)">Двадцать случайных вопросов из всех уроков и пять реальных графиков без разметки. Порог — 80%. Каждый раз набор новый.</p>
  <h2>Узнайте фигуру на графике</h2>${ch.map((q,i)=>`<div data-ex="${q.ex}" data-bare="1" data-count="${q.count||0}"></div><div class="q" data-a="${q.a}"><p>${i+1}. ${q.q}</p><div class="opts">${q.o.map((o,j)=>`<button type="button" class="o" data-j="${j}">${o}</button>`).join('')}</div><div class="ex">${q.e} <a href="#case-${q.ex}">Открыть разбор</a></div></div>`).join('')}
  <h2>Теория и практика</h2>${pick.map((q,i)=>`<div class="q" data-a="${q.a}"><p>${i+6}. ${q.q} <small style="color:var(--ink2);font-weight:400">(урок ${q.m})</small></p><div class="opts">${q.o.map((o,j)=>`<button type="button" class="o" data-j="${j}">${o}</button>`).join('')}</div><div class="ex">${q.e}</div></div>`).join('')}
  <div class="quiz"><p class="score" id="examscore">Отвечайте на вопросы — счёт появится здесь.</p><button class="btn" type="button" id="examnew">Новый набор вопросов</button></div></div></section>`;
  enhance(view);
  document.getElementById('examnew').addEventListener('click',()=>{exam();scrollTo(0,0)});
  bindQuiz(view,(r,a,t)=>{const el=document.getElementById('examscore');el.textContent=`Отвечено ${a} из ${t}, верно ${r}.`+(a===t?(r/t>=.8?' Экзамен сдан — вы готовы размечать рынок самостоятельно.':' Пока ниже 80%. Вернитесь к урокам, где ошиблись, и попробуйте снова.'):'')});
}
function route(){
  const h=(location.hash||'#home').slice(1);
  document.querySelectorAll('.topnav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+h||(h.startsWith('case-')&&a.getAttribute('href')==='#cases')||(/^m\d\d$/.test(h)&&a.getAttribute('href')==='#home')));
  const m=C.modules.find(x=>x.id===h);
  if(m) lesson(m); else if(h==='cases') cases(); else if(h.startsWith('case-')) oneCase(h.slice(5)); else if(h==='lab') lab(); else if(h==='cheat') cheat(); else if(h==='exam') exam(); else home();
  scrollTo(0,0);
}
addEventListener('hashchange',route);
progUI();route();
addEventListener('claude:export',e=>{try{e.detail.setRows('#view',C.modules.map(m=>({'Урок':m.n+'. '+m.title,'Пройден':done(m.id)?'да':'нет'})))}catch(_){}});
}
