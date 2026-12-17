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
 barrier:{n:'Барьерный треугольник',p:[[0,0],[.22,1,'a','3'],[.42,.2,'b','3'],[.6,.98,'c','3'],[.76,.4,'d','3'],[.9,.98,'e','3']],c:1,g:'tri'},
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

function render(el){
  const name=el.dataset.schema, t=T[name]; if(!t) return;
  const maxD=+(el.dataset.depth||1);
  el.classList.add('fig','sch');
  el.innerHTML=`<div class="fh"><div><b>${esc(el.dataset.title||t.n)}</b><small>${esc(el.dataset.sub||'Схема. Толстая линия — сама фигура, тонкие — её внутренние волны.')}</small></div></div>
  <div class="ctl"><label><input type="checkbox" class="d1" ${maxD>=1?'checked':''}> внутренние волны</label><label><input type="checkbox" class="d2"> ещё на степень глубже</label><button class="btn ghost sm rep" type="button">Проиграть заново</button></div><svg role="img" aria-label="${esc(t.n)}"></svg>`;
  const svg=el.querySelector('svg');
  const draw=()=>{
    const W=svg.clientWidth||640,H=svg.clientHeight||300,pad=40;
    const show1=el.querySelector('.d1').checked, show2=el.querySelector('.d2').checked;
    const depth=show2?2:show1?1:0;
    const lv=build(name,depth);
    const all=lv.flat();
    let ymin=Math.min(...all.map(p=>p[1])),ymax=Math.max(...all.map(p=>p[1]));
    const X=x=>pad+x*(W-2*pad), Y=y=>H-pad-(y-ymin)/(ymax-ymin||1)*(H-2*pad);
    const path=pts=>pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join('');
    let g='';
    const P=lv[0];
    if(t.g==='wedge'&&P.length===6){
      g+=line(P[0],P[2])+line(P[1],P[3]);
    }
    if(t.g==='tri'){g+=line(P[1],P[3],1.15)+line(P[2],P[4],1.15);}
    if(t.g==='flat'){g+=`<line class="s-guide" x1="${X(0)}" x2="${X(1)}" y1="${Y(P[1][1])}" y2="${Y(P[1][1])}"/><line class="s-guide" x1="${X(0)}" x2="${X(1)}" y1="${Y(0)}" y2="${Y(0)}"/>`;}
    if(t.g==='zzch'){const dx=P[2][0]-P[0][0],dy=P[2][1]-P[0][1];g+=line(P[0],P[2],1.8)+`<line class="s-guide" x1="${X(P[1][0])}" y1="${Y(P[1][1])}" x2="${X(P[1][0]+dx*1.8)}" y2="${Y(P[1][1]+dy*1.8)}"/>`;}
    function line(a,b,k){k=k||1.6;const dx=b[0]-a[0],dy=b[1]-a[1];return `<line class="s-guide" x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(a[0]+dx*k)}" y2="${Y(a[1]+dy*k)}"/>`}
    if(depth>=2) g+=`<path class="s-l2" d="${path(lv[2])}"/>`;
    if(depth>=1) g+=`<path class="s-l1" d="${path(lv[1])}"/>`;
    g+=`<path class="s-halo" d="${path(P)}"/>`;
    const corrLeg=(i)=>{const lb=P[i][2]||'';return /^(2|4|B|X|b|d)$/.test(lb)};
    for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];const c=t.c?'corr':'imp';
      g+=`<line class="s-seg ${c} ${corrLeg(i)?'thin':''} draw" x1="${X(a[0]).toFixed(1)}" y1="${Y(a[1]).toFixed(1)}" x2="${X(b[0]).toFixed(1)}" y2="${Y(b[1]).toFixed(1)}" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1;animation-duration:.4s;animation-delay:${((i-1)*.3).toFixed(2)}s"/>`}
    P.forEach((p,i)=>{g+=`<circle class="s-dot ${t.c?'corr':'imp'}" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3.5"/>`});
    if(depth>=1) lv[1].forEach((p,i)=>{if(!p[2]||i===0)return;const up=p[1]>=lv[1][i-1][1];
      const isMain=P.some(q=>Math.abs(q[0]-p[0])<1e-6&&Math.abs(q[1]-p[1])<1e-6);
      if(isMain)return;
      g+=`<text class="s-lbl1" x="${X(p[0])}" y="${Y(p[1])+(up?-8:18)}" text-anchor="middle">${esc(p[2])}</text>`});
    P.forEach((p,i)=>{if(!p[2])return;const up=i===0?false:p[1]>=P[i-1][1];
      const cx=X(p[0]),cy=Y(p[1])+(up?-21:21),w=Math.max(24,p[2].length*9+12);
      g+=`<g class="s-badge ${t.c?'corr':'imp'} pop" style="animation-delay:${(.1+Math.max(0,i-1)*.3+.3).toFixed(2)}s"><rect x="${cx-w/2}" y="${cy-12}" width="${w}" height="24" rx="12"/><text x="${cx}" y="${cy+5}" text-anchor="middle">${esc(p[2])}</text></g>`});
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
    svg.innerHTML=g;
  };
  el.querySelectorAll('input').forEach(i=>i.addEventListener('change',draw));
  el.querySelector('.rep').addEventListener('click',()=>{svg.innerHTML='';requestAnimationFrame(draw)});
  const ro=new ResizeObserver(draw);ro.observe(svg);
}
function mini(name,w,h,cls){
  const t=T[name];if(!t)return'';const P=t.p,ys=P.map(p=>p[1]);const a=Math.min(...ys),b=Math.max(...ys);
  const d=P.map((p,i)=>(i?'L':'M')+(4+p[0]*(w-8)).toFixed(1)+','+(h-4-(p[1]-a)/(b-a||1)*(h-8)).toFixed(1)).join('');
  return `<svg class="${cls||''}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
}
window.Schema={T,build,render,mini};
})();
