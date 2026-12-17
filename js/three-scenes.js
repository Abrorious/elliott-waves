/* WebGL scenes (three.js r128). Decorative: every scene has an SVG fallback. */
(function(){
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function css(v){return getComputedStyle(document.body).getPropertyValue(v).trim()||'#1d2bd8'}
function col(c){try{return new THREE.Color(c)}catch(e){return new THREE.Color('#1d2bd8')}}
function resolve(v){const d=document.createElement('i');d.style.color=`var(${v})`;document.body.appendChild(d);const c=getComputedStyle(d).color;d.remove();return c}
function rgb(s){const m=s.match(/[\d.]+/g)||[29,43,216];return new THREE.Color(m[0]/255,m[1]/255,m[2]/255)}

function wavePts(depth,w,h){
  const lv=Schema.build('cycle',depth);const P=lv[depth];
  return P.map(p=>new THREE.Vector3((p[0]-.5)*w,(p[1]-.5)*h,0));
}
function textSprite(t,color,size){
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  x.font=`700 ${size||74}px Inter, sans-serif`;x.textAlign='center';x.textBaseline='middle';
  x.lineWidth=14;x.strokeStyle='rgba(255,255,255,.92)';x.strokeText(t,64,66);x.fillStyle=color;x.fillText(t,64,66);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));s.scale.set(1.1,1.1,1);return s;
}
function fallback(el){
  el.insertAdjacentHTML('beforeend',`<svg class="fallback" viewBox="0 0 600 400" aria-hidden="true">${(()=>{const P=Schema.build('cycle',2)[2];return `<path d="${P.map((p,i)=>(i?'L':'M')+(40+p[0]*520).toFixed(1)+','+(360-p[1]*320).toFixed(1)).join('')}" fill="none" stroke="var(--blue)" stroke-width="2"/>`})()}</svg>`);
}

function hero(el){
  if(!window.THREE){fallback(el);return}
  let r;try{r=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){fallback(el);return}
  r.setPixelRatio(Math.min(2,devicePixelRatio));r.domElement.className='gl';el.appendChild(r.domElement);
  const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(38,1,.1,100);cam.position.set(0,0.4,15.5);
  const blue=rgb(resolve('--blue')), red=rgb(resolve('--red')), ink=rgb(resolve('--ink'));
  scene.add(new THREE.AmbientLight(0xffffff,.75));const dl=new THREE.DirectionalLight(0xffffff,.8);dl.position.set(4,6,8);scene.add(dl);
  const root=new THREE.Group();scene.add(root);
  // three degrees as layered ribbons
  const layers=[{d:2,z:-3.2,r:.025,c:ink,o:.22},{d:0,z:-1.4,r:.05,c:red,o:.5},{d:1,z:0.4,r:.085,c:blue,o:1}];
  const tubes=[];
  layers.forEach(L=>{
    const pts=wavePts(L.d,12,6.4);
    const curve=new THREE.CatmullRomCurve3(pts.map(p=>p.add(new THREE.Vector3(0,0,L.z))),false,'catmullrom',.02);
    const seg=L.d===2?900:300;
    const geo=new THREE.TubeGeometry(curve,seg,L.r,8,false);
    const mat=new THREE.MeshStandardMaterial({color:L.c,roughness:.35,metalness:.1,transparent:L.o<1,opacity:L.o});
    const m=new THREE.Mesh(geo,mat);root.add(m);tubes.push({m,count:geo.index.count});
    if(!reduce) geo.setDrawRange(0,0);
  });
  // labels on the main degree
  const P=Schema.T.cycle.p;
  const sprites=P.slice(1).map(p=>{const s=textSprite(p[2],/[ABC]/.test(p[2])?'#d9480f':'#1d2bd8');s.position.set((p[0]-.5)*12,(p[1]-.5)*6.4+.55,.6);s.material.opacity=reduce?1:0;root.add(s);return s});
  // floor grid of points
  const gp=[];for(let i=-20;i<=20;i++)for(let j=-10;j<=10;j++)gp.push(i*.6,-4.2,j*.6);
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(gp,3));
  root.add(new THREE.Points(pg,new THREE.PointsMaterial({color:blue,size:.035,transparent:true,opacity:.35})));
  // drifting particles
  const N=500,pp=new Float32Array(N*3);for(let i=0;i<N;i++){pp[i*3]=(Math.random()-.5)*22;pp[i*3+1]=(Math.random()-.5)*12;pp[i*3+2]=(Math.random()-.5)*10}
  const prt=new THREE.BufferGeometry();prt.setAttribute('position',new THREE.BufferAttribute(pp,3));
  const pts=new THREE.Points(prt,new THREE.PointsMaterial({color:blue,size:.05,transparent:true,opacity:.5}));scene.add(pts);
  let mx=0,my=0;el.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect();mx=(e.clientX-b.left)/b.width-.5;my=(e.clientY-b.top)/b.height-.5});
  function size(){const w=el.clientWidth,h=el.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.position.z=w<600?20:15.5;cam.updateProjectionMatrix()}
  const ro=new ResizeObserver(size);ro.observe(el);size();
  const t0=performance.now();let alive=true;
  function frame(now){
    if(!alive)return;if(!document.body.contains(el)){alive=false;r.dispose();return}
    const t=(now-t0)/1000;
    if(!reduce){
      tubes.forEach((T,k)=>{const p=Math.min(1,Math.max(0,(t-k*.5)/2.6));T.m.geometry.setDrawRange(0,Math.floor(T.count*p/3)*3)});
      sprites.forEach((s,i)=>{s.material.opacity=Math.min(1,Math.max(0,(t-2.2-i*.18)*2))});
      root.rotation.y=Math.sin(t*.18)*.32+mx*.5;root.rotation.x=Math.sin(t*.13)*.06+my*.25;
      pts.rotation.y=t*.02;
    }
    r.render(scene,cam);requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* fractal tower: one cycle drawn at three degrees stacked in depth; drag to rotate */
function fractal(el){
  el.classList.add('fractal3d');
  if(!window.THREE){fallback(el);return}
  let r;try{r=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){fallback(el);return}
  r.setPixelRatio(Math.min(2,devicePixelRatio));el.appendChild(r.domElement);
  el.insertAdjacentHTML('beforeend','<div class="cap">Потяните, чтобы повернуть. Сзади — волна старшей степени, впереди — та же волна, разложенная на две степени глубже.</div>');
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,100);cam.position.set(7,3,12);cam.lookAt(0,0,0);
  const blue=rgb(resolve('--blue')),red=rgb(resolve('--red')),ink=rgb(resolve('--ink'));
  const g=new THREE.Group();scene.add(g);
  [[0,-2.5,ink],[1,0,red],[2,2.5,blue]].forEach(([d,z,c])=>{
    const p=wavePts(d,10,5).map(v=>v.add(new THREE.Vector3(0,0,z)));
    const geo=new THREE.BufferGeometry().setFromPoints(p);
    g.add(new THREE.Line(geo,new THREE.LineBasicMaterial({color:c})));
    // vertical drop lines from main pivots
    if(d===0) p.forEach(v=>{const l=new THREE.BufferGeometry().setFromPoints([v,new THREE.Vector3(v.x,v.y,2.5)]);const ln=new THREE.Line(l,new THREE.LineDashedMaterial({color:ink,dashSize:.12,gapSize:.12,transparent:true,opacity:.35}));ln.computeLineDistances();g.add(ln)});
  });
  Schema.T.cycle.p.slice(1).forEach(p=>{const s=textSprite(p[2],/[ABC]/.test(p[2])?'#d9480f':'#14110f',64);s.position.set((p[0]-.5)*10,(p[1]-.5)*5+.5,-2.5);s.scale.set(.8,.8,1);g.add(s)});
  let rx=0,ry=0,drag=null;
  el.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,ry,rx];el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(!drag)return;ry=drag[2]+(e.clientX-drag[0])*.01;rx=Math.max(-.8,Math.min(.8,drag[3]+(e.clientY-drag[1])*.01))});
  el.addEventListener('pointerup',()=>drag=null);
  function size(){const w=el.clientWidth,h=el.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  new ResizeObserver(size).observe(el);size();
  let alive=true;(function f(t){if(!alive)return;if(!document.body.contains(el)){alive=false;r.dispose();return}
    if(!drag&&!reduce)ry+=.003;g.rotation.y=ry;g.rotation.x=rx;r.render(scene,cam);requestAnimationFrame(f)})();
}
window.Scenes={hero,fractal};
})();
