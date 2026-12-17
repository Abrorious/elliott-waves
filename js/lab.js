/* Лаборатория: перетаскиваемые точки и живая проверка правил. */
(function(){
const PRE={
 impulse:{n:'Импульс',lab:['0','1','2','3','4','5'],p:[[.05,.88],[.22,.62],[.32,.74],[.62,.22],[.74,.4],[.95,.12]]},
 diagonal:{n:'Диагональ',lab:['0','1','2','3','4','5'],p:[[.05,.9],[.3,.42],[.42,.66],[.64,.26],[.76,.46],[.95,.14]]},
 zigzag:{n:'Зигзаг / плоская',lab:['0','A','B','C'],p:[[.06,.15],[.38,.6],[.6,.38],[.94,.82]]},
 triangle:{n:'Треугольник',lab:['0','a','b','c','d','e'],p:[[.05,.12],[.24,.86],[.42,.24],[.6,.74],[.76,.36],[.92,.62]]}
};
const f2=x=>(Math.round(x*1000)/1000).toString();
function analyse(kind,P){ // P: y values in price terms (bigger = higher)
  const L=[];for(let i=1;i<P.length;i++)L.push(Math.abs(P[i]-P[i-1]));
  const up=P[1]>P[0],s=up?1:-1,q=P.map(v=>v*s);
  const R=[],Q=[];let verdict='',ok=true;
  const alt=[];for(let i=1;i<P.length;i++){const d=P[i]-P[i-1];if((i%2===1)!==(d*s>0))alt.push(i)}
  if(alt.length){return{R:[['Точки должны чередоваться: вершина, впадина, вершина…',false]],Q:[],verdict:'Это не волновая фигура: точки идут без чередования',ok:false}}
  if(kind==='impulse'||kind==='diagonal'){
    const r2=q[2]>q[0], r3=!(L[2]<L[0]&&L[2]<L[4]), r4=q[4]>q[1];
    R.push(['Волна 2 не заходит за начало волны 1',r2],['Волна 3 не самая короткая',r3]);
    if(kind==='impulse'){R.push(['Волна 4 не заходит на территорию волны 1',r4]);ok=r2&&r3&&r4;
      const ext=L[0]>=Math.max(L[2],L[4])?1:L[2]>=Math.max(L[0],L[4])?3:5;
      if(ok) verdict=`Валидный импульс. Растянута волна ${ext}.`;
      else if(r2&&r3&&!r4) verdict='Не импульс: четвёртая перекрыла первую. Проверьте, не диагональ ли это.';
      else verdict='Нарушено абсолютное правило — такой импульс невозможен.';
      const alt2=L[1]/L[0],alt4=L[3]/L[2];
      Q.push(['2 / 1',alt2],['3 / 1',L[2]/L[0]],['4 / 3',alt4],['5 / 1',L[4]/L[0]]);
    } else {
      const c=L[2]<L[0]&&L[4]<L[2]&&L[3]<L[1], e=L[2]>L[0]&&L[4]>L[2]&&L[3]>L[1];
      R.push(['Волна 4 заходит на территорию волны 1',!r4],['Волны сужаются (3<1, 5<3, 4<2) или расширяются',c||e]);
      ok=r2&&r3&&(c||e);verdict=ok?(c?'Сужающаяся диагональ.':'Расширяющаяся диагональ.')+(r4?' Но без перекрытия 4 и 1 это скорее импульс.':''):'Не диагональ: проверьте сужение линий и длину волны 3.';
      if(ok&&r4) ok=true;
      Q.push(['3 / 1',L[2]/L[0]],['5 / 3',L[4]/L[2]],['4 / 2',L[3]/L[1]]);
    }
  } else if(kind==='zigzag'){
    const b=L[1]/L[0],c=L[2]/L[0],beyondStart=q[2]<q[0],cBeyond=q[3]>q[1];
    Q.push(['B / A',b],['C / A',c]);
    if(b>=1.0&&!beyondStart){}
    if(b<0.9){R.push(['B вернула меньше 90% A — это зигзаг',true],['C уходит за конец A',cBeyond]);
      ok=cBeyond;verdict=ok?`Зигзаг 5-3-5. ${b>0.618?'Глубокая B — встречается реже.':'B в обычной зоне 38–62%.'} C = ${f2(c)} × A.`:'Зигзаг с усечённой C — редкость. Обычно это знак, что B была не B.';
      if(b>=0.8) verdict+=' По Нили, B от 61,8 до 80% — серая зона: проверяйте структуру A.';}
    else {R.push(['B вернула 90% A или больше — это плоская',true]);
      if(beyondStart&&cBeyond){verdict=`Расширенная плоская: B = ${f2(b)} × A, C = ${f2(c)} × A.`;R.push(['C уходит за конец A',true])}
      else if(beyondStart&&!cBeyond){verdict='Бегущая плоская: B за началом A, C не дошла до конца A. Сильный тренд в старшую сторону.';R.push(['C не дошла до конца A (бегущая)',true])}
      else{verdict=c>=0.98?'Правильная плоская: B около 100% A, C около конца A.':'Плоская с недошедшей C (по Нили — «C-failure»).';R.push(['C доходит до конца A',c>=0.98])}
      ok=true;}
  } else if(kind==='triangle'){
    const con=L.slice(1).every((v,i)=>v<L[i]), exp=L.slice(1).every((v,i)=>v>L[i]);
    const runB=q[2]<q[0]; // b beyond start of a
    R.push(['Пять волн a-b-c-d-e',true],['Каждая волна короче предыдущей (сужение) или длиннее (расширение)',con||exp]);
    ok=con||exp;
    verdict=!ok?'Длины волн не подчиняются ни сужению, ни расширению — это не треугольник.':exp?'Расширяющийся треугольник.':runB?'Бегущий треугольник: b вышла за начало a.':'Сужающийся треугольник.';
    if(ok&&con&&Math.abs(P[1]-P[3])/L[0]<.05) verdict+=' Вершины a и c почти на одной линии — барьерный вариант.';
    Q.push(['b / a',L[1]/L[0]],['c / b',L[2]/L[1]],['d / c',L[3]/L[2]],['e / d',L[4]/L[3]]);
  }
  return{R,Q,verdict,ok};
}
function mount(el){
  let kind='impulse',pts=PRE[kind].p.map(p=>p.slice());
  el.innerHTML=`<div class="labw"><svg id="labsvg" role="img" aria-label="Редактор волновой фигуры"></svg><div class="pane">
  <div class="seg">${Object.entries(PRE).map(([k,v])=>`<button type="button" data-k="${k}">${v.n}</button>`).join('')}</div>
  <p style="font-size:15px;margin:0">Тяните точки мышью или пальцем. Правила проверяются сразу, соотношения пересчитываются на лету.</p>
  <div class="verdict"></div><ul class="checks"></ul><div class="chips"></div>
  <button type="button" class="btn ghost sm" id="labreset">Сбросить фигуру</button></div></div>`;
  const svg=el.querySelector('svg'),vd=el.querySelector('.verdict'),ck=el.querySelector('.checks'),ch=el.querySelector('.chips');
  let W=600,H=400,dragI=-1;
  function draw(){
    W=svg.clientWidth||600;H=svg.clientHeight||400;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
    const P=pts.map(p=>[p[0]*W,p[1]*H]);const lab=PRE[kind].lab;
    const prices=pts.map(p=>1-p[1]);const a=analyse(kind,prices);
    let g='';for(let i=1;i<10;i++)g+=`<line class="c-grid" x1="0" x2="${W}" y1="${i*H/10}" y2="${i*H/10}"/>`;
    if(kind==='impulse'){const upm=P[1][1]<P[0][1];g+=`<rect class="c-zone" x="${P[1][0]}" width="${W-P[1][0]}" y="${upm?P[1][1]:0}" height="${upm?H-P[1][1]:P[1][1]}"/><text class="c-fibt" x="${W-8}" y="${upm?H-10:16}" text-anchor="end">территория волны 1 — сюда волне 4 нельзя</text>`}
    if(kind==='diagonal'||kind==='triangle'){const ln=(i,j)=>{const[x1,y1]=P[i],[x2,y2]=P[j];const k=(W-x1)/(x2-x1||1);return`<line class="c-fib" x1="${x1}" y1="${y1}" x2="${W}" y2="${y1+(y2-y1)*k}"/>`};
      g+=kind==='diagonal'?ln(0,2)+ln(1,3):ln(1,3)+ln(2,4)}
    if(kind==='zigzag'){g+=`<line class="c-fib" x1="0" x2="${W}" y1="${P[0][1]}" y2="${P[0][1]}"/><line class="c-fib" x1="0" x2="${W}" y1="${P[1][1]}" y2="${P[1][1]}"/>`}
    const col=!a.ok?'bad':kind==='impulse'||kind==='diagonal'?'imp':'corr';
    g+=`<polyline class="c-halo" points="${P.map(p=>p.join(',')).join(' ')}"/>`;
    for(let i=1;i<P.length;i++)g+=`<line class="c-seg ${col} ${/^(2|4|B|b|d)$/.test(lab[i])?'thin':''}" x1="${P[i-1][0]}" y1="${P[i-1][1]}" x2="${P[i][0]}" y2="${P[i][1]}"/>`;
    P.forEach((p,i)=>{const up=i>0?p[1]<P[i-1][1]:p[1]<P[1][1];const cy=p[1]+(up?-28:28);
      g+=`<g class="h ${col}" data-i="${i}"><circle cx="${p[0]}" cy="${p[1]}" r="24" style="opacity:0"/><circle class="hk" cx="${p[0]}" cy="${p[1]}" r="9"/><g class="c-badge ${col}"><rect x="${p[0]-13}" y="${cy-12}" width="26" height="24" rx="12"/><text x="${p[0]}" y="${cy+4.5}" text-anchor="middle">${lab[i]}</text></g></g>`});
    svg.innerHTML=g;
    vd.textContent=a.verdict;vd.className='verdict '+(a.ok?'ok':'no');
    ck.innerHTML=a.R.map(r=>`<li class="${r[1]?'':'x'}">${r[0]}</li>`).join('');
    ch.innerHTML=a.Q.map(q=>`<span class="chip">${q[0]}: <b>${f2(q[1])}</b></span>`).join('');
    el.querySelectorAll('.seg button').forEach(b=>b.classList.toggle('on',b.dataset.k===kind));
  }
  function pos(e){const r=svg.getBoundingClientRect();return[Math.min(.98,Math.max(.02,(e.clientX-r.left)/r.width)),Math.min(.97,Math.max(.03,(e.clientY-r.top)/r.height))]}
  svg.addEventListener('pointerdown',e=>{const h=e.target.closest('.h');if(!h)return;dragI=+h.dataset.i;svg.setPointerCapture(e.pointerId);e.preventDefault()});
  svg.addEventListener('pointermove',e=>{if(dragI<0)return;const p=pos(e);
    const lo=dragI>0?pts[dragI-1][0]+.02:.02,hi=dragI<pts.length-1?pts[dragI+1][0]-.02:.98;p[0]=Math.min(hi,Math.max(lo,p[0]));pts[dragI]=p;draw()});
  svg.addEventListener('pointerup',()=>{dragI=-1});
  el.querySelectorAll('.seg button').forEach(b=>b.addEventListener('click',()=>{kind=b.dataset.k;pts=PRE[kind].p.map(p=>p.slice());draw()}));
  el.querySelector('#labreset').addEventListener('click',()=>{pts=PRE[kind].p.map(p=>p.slice());draw()});
  new ResizeObserver(draw).observe(svg);
}
window.Lab={mount,analyse};
})();
