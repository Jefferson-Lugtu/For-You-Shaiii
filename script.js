const $=s=>document.querySelector(s), body=document.body;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd=(a,b)=>a+Math.random()*(b-a);

/* Music: original instrumental, generated live, so there is no file or ad to load */
let ac, out, playing=false, step=0, at=0;
const CHORDS=[[48,55,64,71,74],[45,52,60,67,71],[41,48,57,64,67],[43,50,59,62,69]];
const label=()=>$('#toggle').textContent=(playing?'❚❚':'▶')+' A little melody for you ♡';
function note(m,t,dur,vol,type,attack){
  const o=ac.createOscillator(), g=ac.createGain();
  o.type=type; o.frequency.value=440*Math.pow(2,(m-69)/12);
  g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+attack);
  g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t+dur+.1);
}
function schedule(){
  while(at<ac.currentTime+2){
    const ch=CHORDS[(step>>3)%4], i=step%8;
    if(i===0){ ch.slice(0,4).forEach(m=>note(m,at,5.4,.035,'sine',1.6)); note(ch[0]-12,at,4.5,.08,'sine',.3); }
    const m=ch[[1,2,3,4,3,2,3,2][i]]+12;                          // soft piano-like arpeggio
    note(m,at,2.4,.09,'triangle',.015); note(m+12,at,1.2,.015,'sine',.01);
    if(i===4&&(step>>3)%2) note(ch[4]+24,at,3,.03,'sine',.05);    // small bell
    at+=.58; step++;
  }
}
function startMusic(){
  const A=window.AudioContext||window.webkitAudioContext;
  if(!A){ $('#music').remove(); return; }
  try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch(e){}
  ac=new A(); out=ac.createGain(); out.gain.value=.8;
  const echo=ac.createDelay(), back=ac.createGain(); echo.delayTime.value=.43; back.gain.value=.3;
  out.connect(ac.destination); out.connect(echo); echo.connect(back); back.connect(echo); back.connect(ac.destination);
  ac.onstatechange=()=>{playing=ac.state==='running';label()};
  ac.resume(); at=ac.currentTime+.1; schedule(); setInterval(schedule,500); playing=true; label();
}
$('#toggle').onclick=()=>{ if(!ac)return; playing?ac.suspend():ac.resume() };

/* Garden */
const NS='http://www.w3.org/2000/svg', garden=$('#garden');
function el(tag,attrs,parent){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);parent.append(e);return e}
const defs=el('defs',{},garden);
function grad(id,a,b){const g=el('radialGradient',{id,cx:'50%',cy:'90%',r:'95%'},defs);el('stop',{offset:'0','stop-color':a},g);el('stop',{offset:'1','stop-color':b},g)}
grad('rose','#a9506a','#F2D5D8'); grad('tulip','#c06a84','#f4cdd8'); grad('daisy','#EDE2CE','#fffdf9'); grad('lilac','#a98bb0','#eee0ee');
const P={ // petal shape, rings of [count, spread in degrees, size]
  rose:['M0 0C-13-4-16-22-7-26Q0-22 7-26C16-22 13-4 0 0Z',[[7,360,1.15],[6,360,.85],[5,360,.6],[3,360,.36]]],
  tulip:['M0 0C-14-6-13-28-2-38C8-30 15-10 0 0Z',[[3,60,1],[2,30,.9]]],
  daisy:['M0 0C-5-9-4-24 0-25C4-24 5-9 0 0Z',[[15,360,1],[11,360,.75]]],
  lilac:['M0 0C-12-7-13-20-4-20L0-17L4-20C13-20 12-7 0 0Z',[[5,360,.9]]]
};
const kinds=['daisy','rose','tulip','lilac','rose','daisy','tulip','rose','lilac','tulip','daisy','rose','lilac'];
const later=[];
garden.setAttribute('preserveAspectRatio','xMidYMax meet');
kinds.forEach((k,i)=>{
  const x=8+i*32+rnd(-8,8), h=k==='rose'&&i%3?rnd(120,185):rnd(75,215), y=300-h, bend=rnd(-22,22), d=rnd(0,3);
  const g=el('g',{class:'sway'},garden); g.style.setProperty('--x',x+'px'); g.style.setProperty('--t',rnd(2.8,4.6)+'s');
  el('path',{class:'stem',pathLength:1,d:`M${x} 305Q${x+bend} ${300-h/2} ${x} ${y}`},g).style.setProperty('--d',d+'s');
  [.22,.42,.6].forEach((f,j)=>{
    const lx=x+bend*2*f*(1-f), at=el('g',{transform:`translate(${lx} ${300-h*f}) rotate(${j%2?55:-55})`},g);
    const leaf=el('g',{class:'leaf'},at); leaf.style.setProperty('--d',d+1+j+'s');
    el('path',{d:'M0 0C-11-9-10-27 0-35C10-27 11-9 0 0Z',fill:j%2?'#73866B':'#5f7358'},leaf);
    el('path',{d:'M0 0V-30',stroke:'#a9b89f','stroke-width':.6},leaf);
  });
  const head=el('g',{transform:`translate(${x} ${y}) scale(${rnd(.8,1.05)})`},g);
  el('circle',{r:28,fill:'transparent'},head);   // easier to tap
  const [shape,rings]=P[k]; let n=0;
  rings.forEach(([count,spread,size],r)=>{
    for(let j=0;j<count;j++){
      const a=spread===360? j*360/count+r*23 : -spread/2+j*spread/(count-1);
      const at=el('g',{transform:`scale(${size})`},head);
      const p=el('path',{class:'petal',d:shape,fill:`url(#${k})`,stroke:'#642d3b33','stroke-width':.5},at);
      p.style.setProperty('--a',a+'deg'); p.style.setProperty('--d',(d+r*.7+n++*.07)+'s');
    }
  });
  if(k==='daisy'||k==='lilac'){const c=el('circle',{class:'core',r:k==='daisy'?6:3.5,fill:'#D6B879',stroke:'#a8853f','stroke-dasharray':'1 2','stroke-width':2},head);c.style.setProperty('--d',d+2+'s')}
});
function growGarden(){
  garden.classList.add('grow');                      // sprouts, stems, leaves
  later.push(setTimeout(()=>garden.classList.add('bud'),still?0:5000));
  later.push(setTimeout(()=>garden.classList.add('bloom'),still?0:9000));
  later.push(setTimeout(()=>garden.classList.add('dance'),still?0:16000));
}

/* Falling petals */
function petals(n){ if(still)return; for(let i=0;i<n;i++){const p=document.createElement('i');p.style.cssText=`left:${rnd(0,95)}%;animation-duration:${rnd(9,16)}s;animation-delay:${rnd(-4,9)}s`;$('#petals').append(p)} }
petals(6);

/* Fireworks: soft, spaced out, no flashes */
const cv=$('#sky'), c=cv.getContext('2d'); let W,H,sparks=[],next=0,big=false,running=false;
function size(){W=cv.width=innerWidth;H=cv.height=innerHeight} size(); addEventListener('resize',size);
function burst(){
  const x=rnd(.12,.88)*W,y=rnd(.08,.45)*H,col=['#D6B879','#f0a9bd','#FAF7F2','#a8485f'][Math.random()*4|0],n=big?90:45,v=big?rnd(2.6,3.6):rnd(1.4,2.2);
  for(let i=0;i<n;i++){const a=i/n*6.283,s=v*rnd(.6,1);sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1,col})}
}
function frame(t){
  c.globalCompositeOperation='destination-out'; c.fillStyle='rgba(0,0,0,.18)'; c.fillRect(0,0,W,H);
  c.globalCompositeOperation='source-over';
  if(t>next){burst();next=t+(big?rnd(800,1800):rnd(3000,5500))}
  sparks=sparks.filter(p=>(p.l-=.011)>0);
  for(const p of sparks){p.vx*=.975;p.vy=p.vy*.975+.018;p.x+=p.vx;p.y+=p.vy;c.globalAlpha=p.l;c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,1.7,0,7);c.fill()}
  c.globalAlpha=.8;c.fillStyle='#D6B879';
  if(big&&Math.random()<.25)c.fillRect(rnd(0,W),rnd(H*.55,H),2,2);   // glints among the flowers
  c.globalAlpha=1; requestAnimationFrame(frame);
}
function fireworks(){ if(!running&&!still){running=true;requestAnimationFrame(frame)} }

/* Story */
const paras=[...document.querySelectorAll('#letter p')], nextBtn=$('#next');
function revealAll(){paras.forEach(p=>p.classList.add('show'));nextBtn.classList.add('show')}
function openIt(){
  if(body.classList.contains('started'))return;
  body.classList.add('started'); startMusic();       // must run inside the tap
  const k=still?0:1;
  $('#intro').classList.add('opening');
  setTimeout(()=>$('#intro').classList.add('out'),1700*k);
  setTimeout(()=>{body.classList.add('reading');petals(8);growGarden()},3200*k);
  paras.forEach((p,i)=>setTimeout(()=>{p.classList.add('show');p.scrollIntoView({block:'nearest',behavior:'smooth'})},(4200+i*2600)*k));
  setTimeout(()=>{revealAll();nextBtn.scrollIntoView({block:'nearest'})},(4200+paras.length*2600)*k);
  setTimeout(fireworks,14000*k);
}
$('#open').onclick=$('#env').onclick=openIt;
$('#letter').addEventListener('click',e=>{if(e.target!==nextBtn)revealAll()});  // tap to read at your own pace
nextBtn.onclick=()=>{
  later.forEach(clearTimeout); garden.classList.add('grow','bud','bloom','dance');
  body.classList.add('finale'); big=true; next=0; fireworks();
};

/* A wish for each month. Edit these in your own words. */
const WISHES=[
 ['January','a gentle start, with no need to rush.'],
 ['February','you feel as loved as you deserve.'],
 ['March','something you planted begins to grow.'],
 ['April','a day so good you want to keep it.'],
 ['May','courage for the thing you keep putting off.'],
 ['June','rainy days with warm drinks and good songs.'],
 ['July','a little adventure you did not plan.'],
 ['August','rest, without feeling guilty about it.'],
 ['September','good news when you need it.'],
 ['October','laughter that makes your stomach hurt.'],
 ['November','people who make you feel at home.'],
 ['December','you look back and feel proud of yourself.']];
let month=0;
garden.addEventListener('click',e=>{
  const flower=e.target.closest('.sway'); if(!flower||!body.classList.contains('finale'))return;
  const w=$('#wish');
  if(month<12){ const [m,t]=WISHES[month++]; w.textContent=`For your ${m}: ${t}`; }
  else { w.textContent='Twelve wishes, all yours, Shai. 🌷'; month=0; }
  flower.classList.add('lit'); big=true; burst(); fireworks();
});
