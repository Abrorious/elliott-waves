/* Idealised Elliott patterns. Each template is a list of pivots in normalised
   coordinates: x from 0 to 1 (time), y from 0 to 1 (net move of the whole pattern).
   s = structure of the leg that ENDS at this pivot: '5' motive, '3' corrective,
   'd' diagonal (subdivided as 3-3-3-3-3), 'L' leading diagonal (5-3-5-3-5). */
(function(){
const T={
 impulse:{n:'Импульс 5-3-5-3-5',p:[[0,0],[.16,.3,'1','5'],[.25,.16,'2','3'],[.58,.82,'3','5'],[.70,.62,'4','3'],[1,1,'5','5']]},
 ext1:{n:'Растянутая первая',p:[[0,0],[.5,.72,'1','5'],[.62,.5,'2','3'],[.8,.86,'3','5'],[.88,.74,'4','3'],[1,1,'5','5']]},
 ext3:{n:'Растянутая третья',p:[[0,0],[.12,.18,'1','5'],[.2,.09,'2','3'],[.68,.85,'3','5'],[.8,.7,'4','3'],[1,1,'5','5']]},
 ext5:{n:'Растянутая пятая',p:[[0,0],[.12,.2,'1','5'],[.2,.11,'2','3'],[.38,.42,'3','5'],[.48,.32,'4','3'],[1,1,'5','5']]},
 trunc:{n:'Усечённая пятая',p:[[0,0],[.15,.3,'1','5'],[.25,.15,'2','3'],[.6,1,'3','5'],[.78,.68,'4','3'],[1,.93,'5','5']]},
 ending:{n:'Завершающая диагональ',p:[[0,0],[.26,.52,'1','3'],[.38,.27,'2','3'],[.6,.8,'3','3'],[.72,.6,'4','3'],[1,1,'5','3']],g:'wedge'},
 leading:{n:'Ведущая диагональ',p:[[0,0],[.26,.52,'1','5'],[.38,.27,'2','3'],[.6,.8,'3','5'],[.72,.6,'4','3'],[1,1,'5','5']],g:'wedge'},
 expdiag:{n:'Расширяющаяся диагональ',p:[[0,0],[.14,.3,'1','3'],[.24,.16,'2','3'],[.46,.6,'3','3'],[.6,.32,'4','3'],[1,1,'5','3']],g:'wedge'},
 zigzag:{n:'Зигзаг 5-3-5',p:[[0,0],[.4,.62,'A','5'],[.6,.32,'B','3'],[1,1,'C','5']],c:1,g:'zzch'},
 dzigzag:{n:'Двойной зигзаг',p:[[0,0],[.36,.55,'W','z'],[.5,.34,'X','3'],[1,1,'Y','z']],c:1},
 tzigzag:{n:'Тройной зигзаг',p:[[0,0],[.25,.42,'W','z'],[.35,.26,'X','3'],[.62,.72,'Y','z'],[.72,.56,'X','3'],[1,1,'Z','z']],c:1},
 flat:{n:'Правильная плоская 3-3-5',p:[[0,0],[.33,.98,'A','3'],[.62,.05,'B','3'],[1,1,'C','5']],c:1,g:'flat'},
 expflat:{n:'Расширенная плоская',p:[[0,0],[.3,.72,'A','3'],[.55,-.2,'B','3'],[1,1,'C','5']],c:1,g:'flat'},
 runflat:{n:'Бегущая плоская',p:[[0,0],[.32,1.6,'A','3'],[.6,-.25,'B','3'],[1,1,'C','5']],c:1,g:'flat'},
 triangle:{n:'Сужающийся треугольник',p:[[0,0],[.22,1,'a','3'],[.42,.18,'b','3'],[.6,.86,'c','3'],[.76,.34,'d','3'],[.9,.72,'e','3']],c:1,g:'tri'},
 barrier:{n:'Барьерный треугольник',p:[[0,0],[.22,1,'a','3'],[.42,.16,'b','3'],[.6,.82,'c','3'],[.76,.16,'d','3'],[.9,.66,'e','3']],c:1,g:'tri'},
 exptri:{n:'Расширяющийся треугольник',p:[[0,0],[.12,.42,'a','3'],[.26,.12,'b','3'],[.44,.66,'c','3'],[.64,-.1,'d','3'],[.9,.92,'e','3']],c:1,g:'tri'},
 runtri:{n:'Бегущий треугольник',p:[[0,0],[.2,1.12,'a','3'],[.4,.22,'b','3'],[.58,.98,'c','3'],[.74,.4,'d','3'],[.9,.86,'e','3']],c:1,g:'tri'},
 wxy:{n:'Двойная тройка W-X-Y',p:[[0,0],[.34,.8,'W','z'],[.5,.36,'X','3'],[1,1,'Y','f']],c:1},
 wxytri:{n:'Плоская + треугольник',p:[[0,0],[.36,.95,'W','f'],[.48,.45,'X','3'],[1,.85,'Y','t']],c:1},
 wxyxz:{n:'Тройная тройка W-X-Y-X-Z',p:[[0,0],[.22,.62,'W','z'],[.32,.3,'X','3'],[.56,.95,'Y','f'],[.66,.5,'X','3'],[1,1,'Z','t']],c:1},
 cycle:{n:'Полный цикл 5-3',p:[[0,0],[.1,.34,'1','5'],[.16,.2,'2','3'],[.4,.86,'3','5'],[.48,.68,'4','3'],[.62,1,'5','5'],[.74,.62,'A','5'],[.82,.84,'B','3'],[1,.38,'C','5']]}
};
// sub-template used to subdivide a leg of a given structure code
const SUB={'5':'impulse','3':'zigzag','z':'zigzag','f':'flat','t':'triangle','d':'ending','L':'leading'};
const SUBL1={'5':['1','2','3','4','5'],'3':['a','b','c'],'z':['a','b','c'],'f':['a','b','c'],'t':['a','b','c','d','e'],'d':['1','2','3','4','5'],'L':['1','2','3','4','5']};

function scale(tpl,x0,y0,x1,y1){
  return T[tpl].p.map(q=>[x0+(x1-x0)*q[0],y0+(y1-y0)*q[1],q[2],q[3]]);
}
// returns array of levels; level k = array of [x,y,label] polyline
function build(name,depth){
  const lv=[T[name].p.map(q=>[q[0],q[1],q[2],q[3]])];
  for(let d=1;d<=depth;d++){
    const prev=lv[d-1],out=[[prev[0][0],prev[0][1]]];
    for(let i=1;i<prev.length;i++){
      const a=prev[i-1],b=prev[i],code=b[3]||'3';
      let tp=SUB[code]||'zigzag';
      if(code==='3'&&d>=2) tp='zigzag';
      const pts=scale(tp,a[0],a[1],b[0],b[1]);
      const names=SUBL1[code]||['a','b','c'];
      pts.slice(1).forEach((q,k)=>out.push([q[0],q[1],d===1?names[k]:'',q[3]]));
    }
    lv.push(out);
  }
  return lv;
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

/* ---- teaching layer: context, structure tags, rules on the drawing ----
   ctx: 'corr' — the pattern is a correction inside an up-trend: a muted prior wave
        runs into it, the pattern is flipped to run against it, a dashed leg shows
        the trend resuming. 'tri' — same, with the post-triangle thrust.
        'end' — ending diagonal as wave (5) after (1)-(4). 'lead' — leading diagonal
        as wave (1), followed by (2) and (3).
   notes (pattern pivot indices, 0 = start of the pattern):
     band  {a,b,at,r:[r1,r2],lbl}  retracement zone of leg a→b, drawn around pivot at
     hl    {i,lbl}                 level of pivot i carried to the right
     zone  {i,j,from,lbl}          shaded price band between pivots i and j, from pivot `from`
     line  {a,b,k}                 guide through two pivots, extended k times
     cmp   {legs:[[a,b],...],lbl:[...]}  leg lengths compared on the right rail */
const M={
 impulse:{notes:[{t:'zone',i:0,j:1,from:1,lbl:'территория волны 1: волне 4 сюда нельзя'},{t:'hl',i:0,lbl:'волна 2 не уходит ниже начала 1'},{t:'cmp',legs:[[0,1],[2,3],[4,5]],lbl:['1','3','5']}],
  keys:['Пять волн по тренду: 1, 3 и 5 — пятёрки (синие), 2 и 4 — тройки (оранжевые).','Волна 2 никогда не уходит за начало волны 1.','Волна 3 не бывает самой короткой из 1, 3 и 5 (сравните столбики справа).','Волна 4 не заходит на территорию волны 1 (красная зона).']},
 ext1:{notes:[{t:'cmp',legs:[[0,1],[2,3],[4,5]],lbl:['1','3','5']}],keys:['Самая длинная — первая волна, дальше рынок выдыхается: 3 и 5 заметно короче.','Встречается реже других растяжений, чаще на сырьевых рынках и в начале новых трендов.','После такой пятёрки коррекция обычно глубокая: до уровня волны 2 или 4.']},
 ext3:{notes:[{t:'cmp',legs:[[0,1],[2,3],[4,5]],lbl:['1','3','5']}],keys:['Самый частый вариант: волна 3 длиннее 1 и 5 вместе взятых, часто 1,618–2,618 × волна 1.','Волны 1 и 5 при этом стремятся к равенству.','Внутри растянутой волны 3 хорошо видны её собственные пять волн.']},
 ext5:{notes:[{t:'cmp',legs:[[0,1],[2,3],[4,5]],lbl:['1','3','5']}],keys:['Пятая волна длиннее третьей: типично для сырья и финальных стадий трендов.','Вслед за ней обычно идёт резкий возврат как минимум к волне 2 растяжения.','Цель пятой часто равна 1,618 × путь от начала 1 до конца 3.']},
 trunc:{notes:[{t:'hl',i:3,lbl:'5 не дошла до конца 3: усечение'}],keys:['Пятая волна не обновляет экстремум третьей — признак слабости тренда.','Внутри неё всё равно должны быть пять волн, иначе это не усечение.','Чаще всего бывает после очень сильной, растянутой третьей волны.']},
 ending:{ctx:'end',notes:[{t:'line',a:0,b:2,k:1.6},{t:'line',a:1,b:3,k:1.55},{t:'zone',i:0,j:1,from:1,lbl:'4 заходит в зону 1 — для диагонали норма'}],role:'(5) — завершающая диагональ',
  keys:['Стоит на месте волны 5 или C, в конце движения.','Все пять волн — тройки: 3-3-3-3-3 (поэтому всё оранжевое).','Линии сходятся, волна 4 заходит на территорию волны 1.','После неё рынок быстро возвращается к началу диагонали (пунктир).']},
 leading:{ctx:'lead',notes:[{t:'line',a:0,b:2,k:1.6},{t:'line',a:1,b:3,k:1.55}],role:'(1) — ведущая диагональ',
  keys:['Стоит на месте волны 1 или A, в начале движения.','Строение 5-3-5-3-5: волны 1, 3, 5 — пятёрки.','Как и в завершающей, 4 перекрывает 1 и линии сходятся.','После неё часто идёт глубокая волна (2), а затем сильная (3).']},
 expdiag:{ctx:'end',notes:[{t:'line',a:0,b:2,k:1.5},{t:'line',a:1,b:3,k:1.5}],role:'(5) — расширяющаяся диагональ',keys:['Линии расходятся: каждая следующая волна длиннее.','Встречается реже сходящейся.']},
 zigzag:{ctx:'corr',k:.62,role:'(2) — зигзаг A-B-C',notes:[{t:'band',a:0,b:1,at:2,r:[.382,.786],lbl:'B: 38–79% от A'},{t:'hl',i:1,lbl:'C уходит за конец A'},{t:'cmp',legs:[[0,1],[2,3]],lbl:['A','C']}],
  keys:['Резкая коррекция против тренда: обвал (A), короткий отскок (B), второй обвал (C).','A и C — пятёрки (синие), B — тройка (оранжевая). Отсюда формула 5-3-5.','B возвращает обычно 38–79% волны A и никогда не 100%.','C почти всегда уходит за конец A. Чаще всего C ≈ A, реже 0,618 или 1,618 × A.']},
 dzigzag:{ctx:'corr',k:.75,role:'(2) — двойной зигзаг W-X-Y',notes:[{t:'hl',i:1,lbl:'Y уходит за конец W'},{t:'cmp',legs:[[0,1],[2,3]],lbl:['W','Y']}],
  keys:['Два зигзага (W и Y), соединённые тройкой X.','Нужен, когда одного зигзага не хватило по глубине: Y добирает.','X обычно короткая и не возвращает весь W.','Каждая часть внутри — свой 5-3-5, поэтому всё вместе выглядит как семь волн.']},
 tzigzag:{ctx:'corr',k:.8,role:'(2) — тройной зигзаг',notes:[{t:'hl',i:3,lbl:'Z за концом Y'}],keys:['Три зигзага W, Y, Z и две связки X.','Очень редкая фигура: чаще это ошибка разметки, чем реальность.','Если видите «одиннадцать волн» против тренда — проверьте вариант импульса.']},
 flat:{ctx:'corr',k:.42,role:'(2) — плоская A-B-C',notes:[{t:'band',a:0,b:1,at:2,r:[.9,1.05],lbl:'B ≈ 90–105% A'},{t:'hl',i:1,lbl:'C доходит до конца A'},{t:'cmp',legs:[[0,1],[2,3]],lbl:['A','C']}],
  keys:['Боковая коррекция: цена ходит в диапазоне, а не обваливается.','Строение 3-3-5: A и B — тройки (оранжевые), только C — пятёрка (синяя).','B возвращает почти всю волну A (90% и больше).','C заканчивается около конца A. Ключевое отличие от зигзага — тройка в A.']},
 expflat:{ctx:'corr',k:.5,role:'(2) — расширенная плоская',notes:[{t:'hl',i:0,lbl:'B за началом A'},{t:'hl',i:1,lbl:'C за концом A'},{t:'cmp',legs:[[0,1],[1,2],[2,3]],lbl:['A','B','C']}],
  keys:['Самая частая плоская на реальных графиках.','B обновляет экстремум перед коррекцией: ловушка для тех, кто ждёт продолжения тренда.','C уходит дальше конца A, обычно 1,236–1,618 × A.','Строение по-прежнему 3-3-5.']},
 runflat:{ctx:'corr',k:.32,role:'(2) — бегущая плоская',notes:[{t:'hl',i:0,lbl:'B за началом A'},{t:'hl',i:1,lbl:'C не доходит до конца A'}],
  keys:['Признак очень сильного тренда: коррекция даже не может вернуться к концу A.','B уходит за начало A, C короче A.','Редкая фигура: не ставьте её первой гипотезой.']},
 triangle:{ctx:'tri',k:.42,role:'(4) — треугольник a-b-c-d-e',notes:[{t:'line',a:1,b:3,k:1.5},{t:'line',a:2,b:4,k:1.6}],
  keys:['Пять волн a-b-c-d-e, каждая — тройка (всё оранжевое).','Каждая следующая волна короче предыдущей, линии сходятся.','Стоит перед последней волной: в волне 4, B или X.','После e — выброс по тренду (пунктир), часто примерно на ширину треугольника.']},
 barrier:{ctx:'tri',k:.42,role:'(4) — барьерный треугольник',notes:[{t:'hl',i:2,lbl:'барьер: b и d на одном уровне'},{t:'line',a:1,b:3,k:1.6}],keys:['Линия b-d горизонтальна — это барьер. Линия a-c-e наклонная, треугольник сжимается к барьеру.','В восходящем тренде это «восходящий треугольник» классического теханализа.','Пробой барьера после e обычно резкий: рынок долго упирался в уровень.']},
 exptri:{ctx:'tri',k:.42,role:'(4) — расширяющийся треугольник',notes:[{t:'line',a:2,b:4,k:1.4},{t:'line',a:1,b:3,k:1.6}],keys:['Каждая волна длиннее предыдущей, линии расходятся.','Выглядит как хаос: рынок обновляет то максимумы, то минимумы.','Выброс после e обычно слабее, чем у сужающегося треугольника.']},
 runtri:{ctx:'tri',k:.42,role:'(4) — бегущий треугольник',notes:[{t:'hl',i:0,lbl:'b за началом a'},{t:'line',a:2,b:4,k:1.6}],keys:['Волна b уходит за начало a — фигура «бежит» по тренду.','Признак сильного рынка; выброс после e бывает очень мощным.']},
 wxy:{ctx:'corr',k:.5,role:'(2) — двойная тройка W-X-Y',notes:[{t:'hl',i:1,lbl:'Y заканчивается около W'}],keys:['Две разные коррекции (здесь зигзаг и плоская), связанные тройкой X.','В отличие от двойного зигзага, задача не глубина, а время: рынок тянет коррекцию вбок.','Подписи на ногах показывают, из чего собрана фигура.']},
 wxytri:{ctx:'corr',k:.42,role:'(2) — плоская + треугольник',notes:[],keys:['Комбинация: первая часть — плоская, вторая — треугольник.','Треугольник почти всегда последний элемент комбинации.']},
 wxyxz:{ctx:'corr',k:.5,role:'(2) — тройная тройка',notes:[],keys:['Три коррекции W, Y, Z и две связки X.','Самая длинная по времени боковая коррекция.','Последняя часть часто треугольник.']},
 cycle:{notes:[],keys:['Пять волн по тренду (1–5) и три против (A-B-C) — полный цикл.','Синие ноги — пятёрки, оранжевые — тройки.','Включите «ещё на степень глубже»: каждая волна раскладывается на те же фигуры меньшего масштаба.']}
};
const TAG={'5':'5','L':'5','3':'3','d':'3','z':'зигзаг','f':'плоская','t':'треуг.'};
const isFive=c=>c==='5'||c==='L';

// subdivide one leg a→b of structure `code` to `depth`; returns points after a
function subLeg(a,b,code,depth){
  let lv=[[a[0],a[1]],[b[0],b[1],'',code]];let lab=[];
  for(let d=1;d<=depth;d++){
    const out=[lv[0]];
    for(let i=1;i<lv.length;i++){
      const p=lv[i-1],q=lv[i],c=q[3]||'3';
      let tp=SUB[c]||'zigzag'; if(c==='3'&&d>=2) tp='zigzag';
      const pts=scale(tp,p[0],p[1],q[0],q[1]),names=SUBL1[c]||['a','b','c'];
      pts.slice(1).forEach((r,k)=>out.push([r[0],r[1],d===1?names[k]:'',r[3]]));
    }
    lv=out; if(d===1) lab=out.slice(1,-1);
  }
  return {pts:lv.slice(1),lab};
}
function rnd(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)/4294967296)}}

function scene(t,ctx,m){
  let mp,pre=[],post=[],preLbl=[],postLbl=null,zone=null;
  const P0=t.p;
  if(ctx==='corr'||ctx==='tri'){
    const xa=.26,xb=ctx==='tri'?.86:.82,k=m.k||.5,ex=Math.max(...P0.map(q=>q[0]));
    mp=(x,y)=>[xa+x/ex*(xb-xa),1-k*y];
    pre={from:[0,0],to:[xa,1],code:'5'};
    preLbl=[[xa,1,ctx==='tri'?'(3)':'(1)']];
    const last=P0[P0.length-1],E=mp(last[0],last[1]);
    if(ctx==='tri'){const w=Math.abs(P0[1][1]-P0[0][1])*k;post=[E,[1,E[1]+w*1.05]];postLbl='(5)';}
    else{const top=Math.max(1,...P0.map(q=>1-k*q[1]));post=[E,[1,top+.22]];postLbl='(3)';}
    zone=[xa,mp(last[0],last[1])[0]];
  }else if(ctx==='end'){
    mp=(x,y)=>[.34+x*.5,.5+y*.55];
    pre=[[0,0,''],[.07,.26,'(1)'],[.12,.14,'(2)'],[.27,.66,'(3)'],[.34,.5,'(4)']];
    preLbl=pre.slice(1).map(q=>[q[0],q[1],q[2]]);
    const E=mp(1,1);post=[E,[1,.5]];postLbl='возврат к началу';zone=[.34,.84];
  }else if(ctx==='lead'){
    mp=(x,y)=>[.02+x*.52,y*.6];
    const E=mp(1,1);post=[E,[.7,.15],[1,1.1]];postLbl='(3)';preLbl=[];zone=[.02,.54];
    post.lbl2=[.7,.15,'(2)'];
  }else{mp=(x,y)=>[x,y];}
  return {mp,pre,post,preLbl,postLbl,zone};
}
function render(el){
  const name=el.dataset.schema, t=T[name]; if(!t) return;
  let m=M[name]||{notes:[],keys:[]};
  if(el.dataset.chan) m={...m,notes:[{t:'line',a:2,b:4,k:1.7},{t:'par',a:2,b:4,c:3,k:1.7}],keys:['Линия через концы волн 2 и 4 — нижняя граница канала.','Параллель через вершину волны 3 — ориентир для конца волны 5.','Если пятая пробивает верхнюю линию с ускорением — возможно растяжение пятой.']};
  const ctx=el.dataset.ctx==='0'?null:m.ctx;
  const maxD=+(el.dataset.depth||1);
  el.classList.add('fig','sch');
  const sub=el.dataset.sub||(ctx?'Схема в контексте: серым — тренд до и после, цветом — сама фигура.':'Схема.');
  el.innerHTML=`<div class="fh"><div><b>${esc(el.dataset.title||t.n)}</b><small>${esc(sub)}</small></div></div>
  <div class="ctl"><label><input type="checkbox" class="d1" ${maxD>=1?'checked':''}> внутренние волны</label><label><input type="checkbox" class="d2"> ещё на степень глубже</label><label><input type="checkbox" class="cd"> как на графике</label><button class="btn ghost sm rep" type="button">Проиграть заново</button></div>
  <svg role="img" aria-label="${esc(t.n)}"></svg>
  <div class="s-leg"><span><i class="p5"></i>пятёрка (импульсное движение)</span><span><i class="p3"></i>тройка (коррекционное)</span>${ctx?'<span><i class="cx"></i>тренд вокруг фигуры</span>':''}</div>
  ${m.keys.length?`<ol class="s-keys">${m.keys.map(k=>`<li>${k}</li>`).join('')}</ol>`:''}`;
  const svg=el.querySelector('svg');

  // ---- scene in global coordinates (y up) ----
  const P0=t.p;let {mp,pre,post,preLbl,postLbl,zone}=scene(t,ctx,m);

  const draw=(anim)=>{
    const W=svg.clientWidth||640,H=svg.clientHeight||320,narrow=W<560;
    const show1=el.querySelector('.d1').checked, show2=el.querySelector('.d2').checked, cdl=el.querySelector('.cd').checked;
    const depth=show2?2:show1?1:0;
    const P=P0.map(q=>{const g=mp(q[0],q[1]);return [g[0],g[1],q[2],q[3]]});
    // pattern legs
    const legs=[];for(let i=1;i<P.length;i++){const r=subLeg(P[i-1],P[i],P[i][3]||'3',depth);legs.push({a:P[i-1],b:P[i],code:P[i][3]||'3',pts:[[P[i-1][0],P[i-1][1]],...r.pts],lab:r.lab})}
    // context polylines
    let prePts=[];
    if(Array.isArray(pre)&&pre.length) prePts=pre.map(q=>[q[0],q[1]]);
    else if(pre.from){prePts=[pre.from,...subLeg([...pre.from],[...pre.to],'5',Math.min(depth,1)).pts.map(q=>[q[0],q[1]])];}
    // y range
    const ys=[...P.map(p=>p[1]),...prePts.map(p=>p[1]),...post.map(p=>p[1]),...legs.flatMap(l=>l.pts.map(p=>p[1]))];
    const hasCmp=m.notes.some(n=>n.t==='cmp');
    const ymin=Math.min(...ys),ymax=Math.max(...ys);
    const padL=narrow?18:28,padR=hasCmp?(narrow?64:84):(narrow?18:28),padT=40,padB=36;
    const X=x=>padL+x*(W-padL-padR),Y=y=>H-padB-(y-ymin)/(ymax-ymin||1)*(H-padT-padB);
    const pl=pts=>pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join('');
    const xEnd=X(P[P.length-1][0]);
    let g='';
    // pattern zone
    if(zone){const x0=X(zone[0]),x1=X(zone[1])+10;g+=`<rect class="s-zbg" x="${x0}" y="6" width="${x1-x0}" height="${H-12}" rx="10"/>`;
      if(m.role) g+=`<text class="s-zt" x="${x0+10}" y="24">${esc(narrow?m.role.split(' — ')[0]+' '+(m.role.split(' — ')[1]||'').split(' ')[0]:m.role)}</text>`;}
    // notes underneath
    let rail='';const LB=[],BX=[];
    m.notes.forEach(n=>{
      if(n.t==='zone'){const y0=Y(P[n.i][1]),y1=Y(P[n.j][1]),x0=X(P[n.from][0]);const x1=Math.min(W-padR+10,xEnd+30);
        g+=`<rect class="s-zone" x="${x0}" y="${Math.min(y0,y1)}" width="${x1-x0}" height="${Math.abs(y1-y0)}"/>`;
        if(!narrow){const yb=Math.max(y0,y1),yt=Math.min(y0,y1);LB.push({t:n.lbl,c:'s-zl',k:[[x1-6,yb-6,'end'],[x1-6,yt+15,'end'],[x0+6,yt+15,'start'],[x0+6,yb-6,'start'],[x1-6,yb+15,'end']]})}}
      if(n.t==='band'){const a=P[n.a][1],b=P[n.b][1];const lv=n.r.map(r=>b+(a-b)*r);const xa=X(P[n.b][0])+6,xb=X(P[n.at][0])+(narrow?24:46);
        const y1=Y(lv[0]),y2=Y(lv[1]);g+=`<rect class="s-band" x="${xa}" y="${Math.min(y1,y2)}" width="${xb-xa}" height="${Math.abs(y2-y1)}"/>`;
        n.r.forEach((r,ix)=>{const y=Y(lv[ix]);g+=`<line class="s-bl" x1="${xa}" x2="${xb}" y1="${y}" y2="${y}"/>`+(narrow?'':`<text class="s-bt" x="${xb+4}" y="${y+4}">${Math.round(r*100)}%</text>`)});
        const yt=Math.min(y1,y2),yb=Math.max(y1,y2);LB.push({t:n.lbl,c:'s-nl',k:[[(xa+xb)/2,yt-7,'middle'],[(xa+xb)/2,yb+15,'middle'],[xb+34,(yt+yb)/2+4,'start'],[xa-6,(yt+yb)/2+4,'end'],[(xa+xb)/2,yt-24,'middle'],[(xa+xb)/2,yb+32,'middle']]});}
      if(n.t==='hl'){const y=Y(P[n.i][1]),x0=X(P[n.i][0]),x1=W-padR-(hasCmp?8:0);
        g+=`<line class="s-hl" x1="${x0}" x2="${x1}" y1="${y}" y2="${y}"/>`;
        const below=P[n.i][1]<=Math.min(...P.map(p=>p[1]))+1e-9;
        const xm=(x0+x1)/2;LB.push({t:n.lbl,c:'s-nl',k:below?[[x1,y+15,'end'],[x1,y-6,'end'],[x0+8,y+15,'start'],[xm,y+15,'middle'],[x0+8,y-6,'start']]:[[x1,y-6,'end'],[x1,y+15,'end'],[x0+8,y-6,'start'],[xm,y-6,'middle'],[x0+8,y+15,'start'],[x1,y-22,'end']]});}
      if(n.t==='line'){const a=P[n.a],b=P[n.b],k=n.k||1.5;g+=`<line class="s-guide" x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(a[0]+(b[0]-a[0])*k)}" y2="${Y(a[1]+(b[1]-a[1])*k)}"/>`;}
      if(n.t==='par'){const a=P[n.a],b=P[n.b],c=P[n.c],k=n.k||1.5,dx=b[0]-a[0],dy=b[1]-a[1],s0=(c[0]-a[0])/dx;const sx=a[0]+(-0.15)*dx,ex=a[0]+k*dx;
        const yl=x=>c[1]+(x-c[0])*dy/dx;g+=`<line class="s-guide" x1="${X(Math.max(c[0]-.15,0))}" y1="${Y(yl(Math.max(c[0]-.15,0)))}" x2="${X(ex)}" y2="${Y(yl(ex))}"/>`;}
      if(n.t==='cmp'){const bw=narrow?9:12,gap=narrow?4:6,tot=n.legs.length*(bw+gap),x0=W-padR+(padR-tot)/2+4;
        rail+=`<line class="s-rail" x1="${W-padR+6}" x2="${W-padR+6}" y1="${padT-10}" y2="${H-padB+6}"/><text class="s-bt" x="${W-padR/2+4}" y="${padT-16}" text-anchor="middle" style="fill:#6b7185">длина</text>`;
        n.legs.forEach((lg,ix)=>{const a=P[lg[0]],b=P[lg[1]],ya=Y(a[1]),yb=Y(b[1]),x=x0+ix*(bw+gap);const c=isFive(b[3])?'p5':'p3';
          rail+=`<line class="s-tick" x1="${X(b[0])}" x2="${x}" y1="${yb}" y2="${yb}"/><rect class="s-bar ${c}" x="${x}" y="${Math.min(ya,yb)}" width="${bw}" height="${Math.max(2,Math.abs(yb-ya))}" rx="3"/><text class="s-bart" x="${x+bw/2}" y="${Math.max(ya,yb)+15}" text-anchor="middle">${esc(n.lbl[ix])}</text>`});}
    });
    // context
    if(prePts.length) g+=`<path class="s-ctx" d="${pl(prePts)}"/>`;
    if(post.length){g+=`<path class="s-ctxd" d="${pl(post)}" marker-end="url(#ah-${name})"/>`;}
    // candles mode
    if(cdl){
      const L2=[];for(let i=1;i<P.length;i++){const r=subLeg(P[i-1],P[i],P[i][3]||'3',2);L2.push([[P[i-1][0],P[i-1][1]],...r.pts.map(q=>[q[0],q[1]])])}
      const pre2=pre.from?[pre.from,...subLeg([...pre.from],[...pre.to],'5',2).pts.map(q=>[q[0],q[1]])]:prePts;
      const post2=post.length?post.slice(1).reduce((a,q,i)=>{const from=i?post[i]:post[0];return a.concat(subLeg([from[0],from[1]],[q[0],q[1]],'5',1).pts.map(r=>[r[0],r[1]]))},[]):[];
      const poly=[...pre2,...L2.flatMap((l,i)=>l.slice(i||pre2.length?1:0)),...post2].filter((p,i,a)=>!i||p[0]>a[i-1][0]-1e-9);
      const x0=poly[0][0],x1=poly[poly.length-1][0],N=Math.max(40,Math.min(150,Math.round(W/7))),R=rnd(name.length*7919+name.charCodeAt(0));
      const at=x=>{for(let i=1;i<poly.length;i++){if(x<=poly[i][0]){const a=poly[i-1],b=poly[i],u=(x-a[0])/((b[0]-a[0])||1);return a[1]+(b[1]-a[1])*u}}return poly[poly.length-1][1]};
      const amp=(ymax-ymin)*.018,step=(X(x1)-X(x0))/N;let prev=at(x0);
      for(let i=0;i<N;i++){const xx=x0+(x1-x0)*(i+.5)/N;const o=prev,c=at(xx)+(R()-.5)*amp*1.2;const h=Math.max(o,c)+R()*amp,l=Math.min(o,c)-R()*amp;prev=c;
        const cx=X(xx),up=c>=o;g+=`<line class="s-wick" x1="${cx}" x2="${cx}" y1="${Y(h)}" y2="${Y(l)}"/><rect class="s-cdl ${up?'up':'dn'}" x="${cx-step*.32}" y="${Y(Math.max(o,c))}" width="${step*.64}" height="${Math.max(1,Math.abs(Y(o)-Y(c)))}"/>`;}
    }
    // pattern itself
    const allPts=legs.reduce((a,l,i)=>a.concat(i?l.pts.slice(1):l.pts),[]);
    if(!cdl) g+=`<path class="s-halo" d="${pl(allPts)}"/>`;
    let delay=0;
    legs.forEach((l,i)=>{const c=isFive(l.code)?'p5':'p3';const len=l.pts.length;
      g+=`<path class="s-fig ${c} ${cdl?'ghost':''} ${anim?'draw':''}" d="${pl(l.pts)}" pathLength="1" style="${anim?`stroke-dasharray:1;stroke-dashoffset:1;animation-duration:.45s;animation-delay:${delay.toFixed(2)}s`:''}"/>`;delay+=.35;});
    // structure tags at leg midpoints
    if(!cdl){const cxm=P.reduce((s,p)=>s+p[0],0)/P.length,cym=P.reduce((s,p)=>s+p[1],0)/P.length;
      legs.forEach(l=>{const tg=TAG[l.code]||'3';const ax=X(l.a[0]),ay=Y(l.a[1]),bx=X(l.b[0]),by=Y(l.b[1]);let nx=-(by-ay),ny=bx-ax;const nl=Math.hypot(nx,ny)||1;nx/=nl;ny/=nl;
        const mx=ax+(bx-ax)*.42,my=ay+(by-ay)*.42;if((mx+nx-X(cxm))**2+(my+ny-Y(cym))**2<(mx-X(cxm))**2+(my-Y(cym))**2){nx=-nx;ny=-ny}
        const off=depth?26:16,tx=mx+nx*off,ty=my+ny*off,w=tg.length*7.2+14;BX.push([tx-w/2,ty-10,tx+w/2,ty+10]);
        g+=`<g class="s-tag ${isFive(l.code)?'p5':'p3'}"><rect x="${tx-w/2}" y="${ty-10}" width="${w}" height="20" rx="10"/><text x="${tx}" y="${ty+4}" text-anchor="middle">${esc(tg)}</text></g>`;});}
    // sub labels
    if(depth>=1&&!cdl) legs.forEach(l=>l.lab.forEach((p,k)=>{const prevY=k?l.lab[k-1][1]:l.a[1];const up=p[1]>=prevY;
      const lx=X(p[0]),ly=Y(p[1])+(up?-8:17);if(BX.some(q=>lx>q[0]-4&&lx<q[2]+4&&ly-6>q[1]-6&&ly-6<q[3]+6))return;
      g+=`<text class="s-lbl1" x="${X(p[0])}" y="${Y(p[1])+(up?-8:17)}" text-anchor="middle">${esc(p[2])}</text>`}));
    g+=rail;
    // context labels
    const pill=(x,y,txt,cls,up)=>{const w=Math.max(26,txt.length*7.6+14),cy=y+(up?-20:20);BX.push([x-w/2,cy-11,x+w/2,cy+11]);return `<g class="s-badge ${cls}"><rect x="${x-w/2}" y="${cy-11}" width="${w}" height="22" rx="11"/><text x="${x}" y="${cy+4.5}" text-anchor="middle">${esc(txt)}</text></g>`};
    preLbl.forEach((q,i)=>{const prevY=i?preLbl[i-1][1]:0;g+=pill(X(q[0]),Y(q[1]),q[2],'cx',q[1]>=prevY)});
    if(post.lbl2) g+=pill(X(post.lbl2[0]),Y(post.lbl2[1]),post.lbl2[2],'cx',false);
    if(postLbl&&post.length){const e=post[post.length-1],s=post[post.length-2];const up=e[1]>=s[1];
      const txt=narrow&&postLbl.length>5?'':postLbl;if(txt){const w=txt.length*7.6+14;const x=Math.min(X(e[0])-w/2+4,W-padR-w/2);g+=pill(x,Y(e[1]),txt,'cx',up)}}
    // main pivots and badges
    P.forEach((p,i)=>{g+=`<circle class="s-dot" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3.5"/>`});
    P.forEach((p,i)=>{if(!p[2])return;const up=i===0?false:p[1]>=P[i-1][1];
      const cx=X(p[0]),cy=Y(p[1])+(up?-21:21),w=Math.max(24,p[2].length*9+12);BX.push([cx-w/2,cy-12,cx+w/2,cy+12]);
      g+=`<g class="s-badge ${anim?'pop':''}" style="${anim?`animation-delay:${(.2+Math.max(0,i-1)*.35+.3).toFixed(2)}s`:''}"><rect x="${cx-w/2}" y="${cy-12}" width="${w}" height="24" rx="12"/><text x="${cx}" y="${cy+5}" text-anchor="middle">${esc(p[2])}</text></g>`});
    // place note labels where they hit neither badges nor lines
    const samp=[];const addS=pts=>{for(let i=1;i<pts.length;i++){const ax=X(pts[i-1][0]),ay=Y(pts[i-1][1]),bx=X(pts[i][0]),by=Y(pts[i][1]);const n=Math.ceil(Math.hypot(bx-ax,by-ay)/4)||1;for(let k=0;k<=n;k++)samp.push([ax+(bx-ax)*k/n,ay+(by-ay)*k/n])}};
    addS(allPts);if(prePts.length)addS(prePts);if(post.length)addS(post);
    if(depth>=1) legs.forEach(l=>l.lab.forEach(p=>BX.push([X(p[0])-6,Y(p[1])-22,X(p[0])+6,Y(p[1])+22])));
    LB.forEach(L=>{const w=L.t.length*6.6;let best=null,bs=1e9;
      L.k.forEach(([x,y,a],ci)=>{const x0=a==='end'?x-w:a==='middle'?x-w/2:x,b=[x0-2,y-12,x0+w+2,y+3];
        if(b[0]<2||b[2]>W-2||b[1]<2||b[3]>H-2) return;
        let sc=ci*.5,hit=0;BX.forEach(q=>{if(b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1])sc+=25});samp.forEach(q=>{if(q[0]>b[0]&&q[0]<b[2]&&q[1]>b[1]&&q[1]<b[3])hit++});sc+=Math.min(hit,5)*2.5;
        if(sc<bs){bs=sc;best=[x,y,a,b]}});
      if(!best){const [x,y,a]=L.k[0];best=[x,y,a,[0,0,0,0]]}
      if(narrow&&bs>=25) return;
      BX.push(best[3]);g+=`<text class="${L.c}" x="${best[0]}" y="${best[1]}" text-anchor="${best[2]}">${esc(L.t)}</text>`});
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
    svg.innerHTML=`<defs><marker id="ah-${name}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="#9aa0b2"/></marker></defs>`+g;
  };
  el.querySelectorAll('input').forEach(i=>i.addEventListener('change',()=>draw(false)));
  el.querySelector('.rep').addEventListener('click',()=>{svg.innerHTML='';requestAnimationFrame(()=>draw(true))});
  let seen=false;const ro=new ResizeObserver(()=>draw(false));ro.observe(svg);
  const io=new IntersectionObserver(es=>{if(!seen&&es.some(e=>e.isIntersecting)){seen=true;io.disconnect();svg.innerHTML='';requestAnimationFrame(()=>draw(true))}},{threshold:.35});io.observe(svg);
}


// compact static version for cards (cheat sheet, lesson tiles)
function card(name,W,H){
  const t=T[name];if(!t)return'';const m=M[name]||{notes:[]};const ctx=m.ctx;
  const {mp,pre,post,preLbl,postLbl,zone}=scene(t,ctx,m);
  const P=t.p.map(q=>{const g=mp(q[0],q[1]);return [g[0],g[1],q[2],q[3]]});
  const legs=[];for(let i=1;i<P.length;i++){const r=subLeg(P[i-1],P[i],P[i][3]||'3',1);legs.push({code:P[i][3]||'3',pts:[[P[i-1][0],P[i-1][1]],...r.pts]})}
  let prePts=Array.isArray(pre)&&pre.length?pre.map(q=>[q[0],q[1]]):pre.from?[pre.from,...subLeg([...pre.from],[...pre.to],'5',1).pts.map(q=>[q[0],q[1]])]:[];
  const ys=[...legs.flatMap(l=>l.pts.map(p=>p[1])),...prePts.map(p=>p[1]),...post.map(p=>p[1])];
  const y0=Math.min(...ys),y1=Math.max(...ys),pl=14,pt=24,pb=22;
  const X=x=>pl+x*(W-2*pl),Y=y=>H-pb-(y-y0)/(y1-y0||1)*(H-pt-pb);
  const path=pts=>pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join('');
  let g='';
  if(zone) g+=`<rect class="k-zone" x="${X(zone[0])}" y="4" width="${X(zone[1])-X(zone[0])+6}" height="${H-8}" rx="8"/>`;
  if(prePts.length) g+=`<path class="k-ctx" d="${path(prePts)}"/>`;
  if(post.length) g+=`<path class="k-ctxd" d="${path(post)}"/>`;
  g+=`<path class="k-halo" d="${path(legs.reduce((a,l,i)=>a.concat(i?l.pts.slice(1):l.pts),[]))}"/>`;
  legs.forEach(l=>{g+=`<path class="k-leg ${isFive(l.code)?'p5':'p3'}" d="${path(l.pts)}"/>`});
  const badge=(x,y,txt,up,cls)=>{const w=Math.max(17,txt.length*6.4+9),cy=y+(up?-13:13);return `<g class="k-b ${cls||''}"><rect x="${x-w/2}" y="${cy-8.5}" width="${w}" height="17" rx="8.5"/><text x="${x}" y="${cy+3.8}" text-anchor="middle">${esc(txt)}</text></g>`};
  preLbl.forEach((q,i)=>{const pv=i?preLbl[i-1][1]:0;g+=badge(X(q[0]),Y(q[1]),q[2],q[1]>=pv,'cx')});
  if(postLbl&&post.length&&postLbl.length<5){const e=post[post.length-1],s0=post[post.length-2];g+=badge(Math.min(X(e[0]),W-20),Y(e[1]),postLbl,e[1]>=s0[1],'cx')}
  P.forEach((p,i)=>{if(!p[2])return;const up=i===0?false:p[1]>=P[i-1][1];g+=badge(X(p[0]),Y(p[1]),p[2],up)});
  return `<svg class="kcard" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t.n)}">${g}</svg>`;
}
function mini(name,w,h,cls){
  const t=T[name];if(!t)return'';const P=t.p,ys=P.map(p=>p[1]);const a=Math.min(...ys),b=Math.max(...ys);
  const d=P.map((p,i)=>(i?'L':'M')+(4+p[0]*(w-8)).toFixed(1)+','+(h-4-(p[1]-a)/(b-a||1)*(h-8)).toFixed(1)).join('');
  return `<svg class="${cls||''}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
}
window.Schema={T,M,build,render,mini,card};
})();
