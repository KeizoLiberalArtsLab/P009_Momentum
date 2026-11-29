import{collide}from'./physics.js';
const $=id=>document.getElementById(id),values={m1:1,m2:2,u1:2,u2:-1};let t=0,running=false,last=0,result,collision=0;
const fmt=x=>(Math.abs(x)<.005?0:x).toFixed(2),signed=x=>(x>=.005?'+':'')+fmt(x);
for(let i=1;i<=2;i++){
 const group=document.createElement('div');group.className='input-group '+(i===1?'one':'two');group.innerHTML=`<h3>ボール${i}</h3>`;
 for(const[key,label,min,max,step,unit]of [[`m${i}`,'質量',.1,5,.1,'kg'],[`u${i}`,'速度',-5,5,.1,'m/s']]){
  const field=document.createElement('div');field.className='field';field.innerHTML=`<label for="${key}Number">${label}（${unit}）<input id="${key}Number" type="number" min="${min}" max="${max}" step="${step}" value="${values[key]}" aria-label="ボール${i}の${label}"></label><input id="${key}Range" type="range" min="${min}" max="${max}" step="${step}" value="${values[key]}" aria-label="ボール${i}の${label}スライダー">`;
  for(const suffix of ['Number','Range'])field.querySelector('#'+key+suffix).addEventListener('input',e=>{const n=e.target.valueAsNumber;if(!Number.isFinite(n)||n<min||n>max)return;values[key]=n;$(key+(suffix==='Number'?'Range':'Number')).value=n;update();});group.append(field);
 }$('inputs').append(group);
}
function update(){
 running=false;t=0;const{m1,m2,u1,u2}=values;result=collide(m1,m2,u1,u2,1);collision=u1>u2?2/(u1-u2):Infinity;
 const can=Number.isFinite(collision);$('momenta').innerHTML=[['衝突前',result.before],['衝突後',result.after]].map(([label,p])=>`<tr><th>${label}</th><td class="one">${can||label==='衝突前'?signed(p[0]):'—'}</td><td class="two">${can||label==='衝突前'?signed(p[1]):'—'}</td><td>${can||label==='衝突前'?signed(p[0]+p[1]):'—'}</td></tr>`).join('');
 $('message').textContent=can?'再生して、衝突前後の速度の変化を確かめましょう。':'左のボールが右のボールに近づく速度に変更してください。';$('play').textContent='再生';draw();
}
function draw(){
 const el=$('scene'),ctx=el.getContext('2d'),w=el.clientWidth,h=el.clientHeight,dpr=devicePixelRatio||1;el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);ctx.scale(dpr,dpr);
 const{m1,m2,u1,u2}=values,r1=20+Math.sqrt(m1)*9,r2=20+Math.sqrt(m2)*9,ground=h-55,scale=Math.min(60,(w-2*(r1+r2)-80)/4),after=t>=collision;
 // Coordinates are surface positions: the initial surface gap is exactly 2 m.
 const xContact=-1+u1*Math.min(t,collision),p1=after?xContact+result.v1*(t-collision):-1+u1*t,p2=after?xContact+result.v2*(t-collision):1+u2*t;
 const center=0,X=p=>w/2+(p-center)*scale;
 ctx.strokeStyle='#b6cbd2';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(12,ground);ctx.lineTo(w-12,ground);ctx.stroke();
 const centers=[X(p1)-r1,X(p2)+r2],radii=[r1,r2],speeds=after?[result.v1,result.v2]:[u1,u2],colors=['#168a77','#397db7'];
 for(let i=0;i<2;i++){
  const x=centers[i],r=radii[i],y=ground-r;ctx.fillStyle=colors[i];ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffffff66';ctx.beginPath();ctx.arc(x-r*.3,y-r*.3,r*.2,0,Math.PI*2);ctx.fill();ctx.fillStyle='white';ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.font='bold 13px system-ui';ctx.fillText(`${fmt(i?m2:m1)} kg`,x,y+5);
  const v=speeds[i],ay=ground-2*r-25,len=Math.abs(v)*13;ctx.strokeStyle=colors[i];ctx.fillStyle=colors[i];ctx.lineWidth=3;
  if(Math.abs(v)>.001){const end=x+Math.sign(v)*len;ctx.beginPath();ctx.moveTo(x,ay);ctx.lineTo(end,ay);ctx.stroke();ctx.beginPath();ctx.moveTo(end,ay);ctx.lineTo(end-Math.sign(v)*9,ay-5);ctx.lineTo(end-Math.sign(v)*9,ay+5);ctx.closePath();ctx.fill();}
  ctx.font='bold 14px system-ui';ctx.fillText(`運動量 ${signed((i?m2:m1)*v)} kg·m/s`,x,ay-36);ctx.font='13px system-ui';ctx.fillText(`${signed(v)} m/s`,x,ay-13);
 }
 $('state').textContent=after?'衝突後':'衝突前';$('clock').textContent=fmt(t)+' s';el.setAttribute('aria-label',`${after?'衝突後':'衝突前'}、ボール1の速度${signed(speeds[0])}、ボール2の速度${signed(speeds[1])} m/s`);
}
function endTime(){
 if(!Number.isFinite(collision))return Infinity;
 const w=$('scene').clientWidth,{m1,m2,u1}=values,r1=20+Math.sqrt(m1)*9,r2=20+Math.sqrt(m2)*9,scale=Math.min(60,(w-2*(r1+r2)-80)/4),contact=-1+u1*collision;
 let remaining=1.8;
 for(const [r,offset,v]of [[r1,-r1,result.v1],[r2,r2,result.v2]]){
  const x=w/2+contact*scale+offset;
  const left=Math.max(r,100,v<0?Math.abs(v)*13+10:0)+14,right=Math.max(r,100,v>0?v*13+10:0)+14;
  if(v>0)remaining=Math.min(remaining,Math.max(0,(w-right-x)/(v*scale)));
  if(v<0)remaining=Math.min(remaining,Math.max(0,(x-left)/(-v*scale)));
 }
 return collision+remaining;
}
$('reset').onclick=update;$('play').onclick=()=>{if(!Number.isFinite(collision))return;if(t>=endTime()-1e-8)t=0;running=!running;last=performance.now();$('play').textContent=running?'一時停止':'再生';};
for(const[id,preset]of [['headon',{m1:1,m2:2,u1:2,u2:-1}],['chase',{m1:1,m2:2,u1:3,u2:1}],['equal',{m1:1,m2:1,u1:2,u2:0}]])$(id).onclick=()=>{Object.assign(values,preset);for(const[key,value]of Object.entries(values))for(const suffix of ['Number','Range'])$(key+suffix).value=value;update();};
function frame(now){if(running){t+=Math.min(.05,(now-last)/1000);if(t>=endTime()){t=endTime();running=false;$('play').textContent='もう一度再生';$('message').textContent='衝突後の値を読めるように自動停止しました。';}draw();}last=now;requestAnimationFrame(frame);}document.addEventListener('visibilitychange',()=>{if(document.hidden){running=false;$('play').textContent='再生';}});new ResizeObserver(draw).observe($('scene'));update();requestAnimationFrame(frame);
