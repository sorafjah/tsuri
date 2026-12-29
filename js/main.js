import * as T from './three.js?v=2026-12-29b';
import {CFG,VERSION} from './cfg.js?v=2026-12-29b';
import {FISH,PLACES} from './species.js?v=2026-12-29b';
import {Sim} from './sim.js?v=2026-12-29b';
import {Circle,Swing} from './input.js?v=2026-12-29b';
import {makeSky,makeWater,waveH} from './water.js?v=2026-12-29b';
import {World,LOOK} from './places.js?v=2026-12-29b';
import {Rig,Splash,Shadow,Net} from './rig.js?v=2026-12-29b';
import {Show} from './show.js?v=2026-12-29b';
import {makeFish} from './fish.js?v=2026-12-29b';
import {clamp,lerp,smooth} from './tex.js?v=2026-12-29b';
import * as Au from './audio.js?v=2026-12-29b';
const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=new URLSearchParams(location.search);
// ---- 画面 ----
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,alpha:true,powerPreference:'high-performance'});R.setClearColor('#000',0);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.05,900),water=makeWater(),world=new World(scene,makeSky(),water),rig=new Rig(scene,cam),spl=new Splash(scene),net=new Net(scene),show=new Show(R);
const shade=new Shadow(scene),deco=[0,1,2].map(i=>{const s=new Shadow(scene).kind('fish');s.q=i*2.1;s.len=[.7,1,.55][i];return s});
let W=1,H=1,pr=Math.min(2,window.devicePixelRatio||1),portrait=true;
function size(){W=innerWidth;H=innerHeight;R.setPixelRatio(pr);R.setSize(W,H,false);cam.aspect=W/H;cam.fov=W>H?44:58;cam.position.set(0,2.35,.3);cam.lookAt(0,W>H?.9:.75,-10);cam.updateProjectionMatrix();cam.updateMatrixWorld();spl.m.uniforms.h.value=H*pr/(2*Math.tan(cam.fov*Math.PI/360));water.u.cam.value.copy(cam.position)}
addEventListener('resize',size);
// ---- 状態 ----
const sim=new Sim();const S={mode:0,place:0,free:0,playing:false,ov:'title',sound:1,charge:-1,swingOK:null,first:0};
const circle=new Circle(),swing=new Swing(p=>{if(canCast())doCast(p)});
const canAct=()=>S.playing&&!S.ov&&!S.rot,canCast=()=>canAct()&&sim.st==='ready'&&!sim.over;
const zOf=d=>-(d+3.4),wh=(x,z)=>waveH(water.u.A.value/(1+Math.hypot(x,z)*.012),x,z,water.u.t.value);
let fishM=null,fishFor=null,flyFrom=V(),crankT=0,tick=0,pitchO=0,caught=null,dexView=null,keyReel=false,castAt=-9,time=0;
const thumbs={};
// ---- ことば ----
let msgT=0;function msg(t,hot,d=1.4){const m=$('msg');m.textContent=t;m.className='on'+(hot?' hot':'');void m.offsetWidth;m.classList.add('pop');msgT=d}
let toT;function toast(t){$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(toT);toT=setTimeout(()=>$('toast').classList.remove('on'),2800)}
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
// ---- 画面のきりかえ ----
const OV=['title','how','dex','set','end'];
function open(id){S.ov=id;OV.forEach(o=>$(o).hidden=o!==id);if(id==='dex')dexOpen(sim.place);circle.up();S.charge=-1;$('cast').classList.remove('dn')}
function seg(id,i,cb){[...$(id).children].forEach((b,k)=>{b.classList.toggle('on',k===i);if(cb)b.onclick=()=>{Au.resume();Au.play('tap');seg(id,k);cb(k)}})}
function setPlace(p){S.place=p;world.set(p);seg('sP',p);seg('tP',p);if(S.playing)Au.ambient(p)}
function setMode(m,why){S.mode=m;seg('sM',m);seg('tM',m);$('hM').textContent=m?'ボタンを ながく おして はなす':'スマホを ふる';$('care').hidden=!!m;if(why)toast(why)}
seg('sP',0,setPlace);seg('sM',0,setMode);seg('sT',0,k=>S.free=k);
seg('tP',0,k=>{if(k!==sim.place){setPlace(k);sim.place=k;dropFish();sim.toReady()}});seg('tM',0,k=>{setMode(k);if(!k)motionOn()});seg('tS',0,k=>{S.sound=!k;Au.mute(!!k)});
const tap=(id,f)=>$(id).addEventListener('click',()=>{Au.resume();Au.play('tap');f()});
tap('next',()=>{$('start').textContent='はじめる';open('how')});
tap('start',()=>{if(!S.mode)motionOn();if(!S.playing)begin();open(null)});
tap('bHelp',()=>{$('start').textContent='つづける';open('how')});tap('bDex',()=>open('dex'));tap('bSet',()=>open('set'));
document.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>{Au.play('tap');if(dexView)return;open(S.playing?null:S.back||'title')}));
tap('quit',()=>{sim.over=true;finish(true)});tap('again',()=>{begin();open(null)});tap('home',()=>{S.playing=false;$('hud').hidden=true;open('title')});tap('eDex',()=>{S.back='end';open('dex')});
$('toBtn').addEventListener('click',e=>{e.stopPropagation();setMode(1)});$('recall').addEventListener('click',()=>{if(canAct())sim.recall()});
function begin(){S.playing=true;S.back=null;dropFish();sim.begin(S.place,!!S.free);world.set(S.place);$('hud').hidden=false;$('clock').hidden=!!S.free;Au.ambient(S.place);swing.reset()}
function finish(q){S.playing=false;net.G.visible=net.A.visible=false;$('hud').hidden=true;$('catch').hidden=true;caught=null;show.clear();dropFish();Au.play('end');$('eT').textContent=q?'おつかれさま！':'じかんに なったよ！';$('eN').textContent=sim.log.length;$('eD').textContent=Object.keys(sim.dex).length;const best={};for(const l of sim.log)if(!best[l.i]||best[l.i].cm<l.cm)best[l.i]={...l,n:(best[l.i]?.n||0)};sim.log.forEach(l=>best[l.i].n=(best[l.i].n||0)+1);
  $('eL').innerHTML=Object.values(best).map(l=>`<div><img src="${thumbs[l.i]?.c||''}" alt="">${FISH[l.i].n}<br>${fmt(l.cm)}cm${l.n>1?' ×'+l.n:''}</div>`).join('');S.back='end';open('end')}
const fmt=c=>c>=100?Math.round(c):c.toFixed(1);
// ---- 端末の ふり ----
let motOn=false,motGot=0,motTimer;
function onMotion(e){const r=e.rotationRate,a=e.acceleration,g=e.accelerationIncludingGravity;let rx=null,ry,rz,m=0;if(r&&r.alpha!=null){rx=r.alpha;ry=r.beta;rz=r.gamma}if(a&&a.x!=null)m=Math.hypot(a.x,a.y||0,a.z||0);else if(g&&g.x!=null){const G=onMotion.g=onMotion.g||[g.x,g.y,g.z],v=[g.x,g.y,g.z];m=Math.hypot(...v.map((q,i)=>q-G[i]));v.forEach((q,i)=>G[i]+=(q-G[i])*.12)}
  if(rx==null&&!(a&&a.x!=null)&&!(g&&g.x!=null))return;motGot++;feed(performance.now()/1000,rx,ry,rz,m)}
let hookPk=0;function feed(t,rx,ry,rz,a){if(S.mode||!canAct())return;if(sim.st==='ready')swing.feed(t,rx,ry,rz,a);else{swing.reset();swing.cool=t+.5;const m=rx!=null?Math.hypot(rx,ry||0,rz||0)>CFG.swing.on*1.3:a>CFG.swing.accOn*1.3;if(sim.st==='bite'&&sim.t>.12&&m)sim.tap()}}
async function motionOn(){const D=window.DeviceMotionEvent,no=w=>setMode(1,w);if(!D)return no('この きかいでは ふれないので、ボタンで なげるよ');
  if(typeof D.requestPermission==='function'&&S.swingOK!==true){let r='denied';try{r=await D.requestPermission()}catch(e){}if(r!=='granted'){S.swingOK=false;return no('センサーが つかえないので、ボタンで なげるよ')}S.swingOK=true}
  if(!motOn){addEventListener('devicemotion',onMotion);motOn=true}clearTimeout(motTimer);const n=motGot;motTimer=setTimeout(()=>{if(motGot===n&&!S.mode)no('センサーが うごかないので、ボタンで なげるよ')},1600)}
// ---- なげる・タップ・まく ----
function doCast(p){flyFrom.copy(rig.tip);castAt=time;S.charge=-1;$('cast').classList.remove('dn');sim.cast(p)}
const chargeV=()=>{const c=(time-S.charge)/CFG.cast.charge;return Math.max(.03,1-Math.abs(1-c%2))};
const cb=$('cast');cb.addEventListener('pointerdown',e=>{e.preventDefault();Au.resume();if(canCast()){S.charge=time;cb.classList.add('dn');try{cb.setPointerCapture(e.pointerId)}catch(_){}}});
const release=()=>{if(S.charge>=0){if(canCast())doCast(chargeV());S.charge=-1;cb.classList.remove('dn')}};cb.addEventListener('pointerup',release);cb.addEventListener('pointercancel',()=>{S.charge=-1;cb.classList.remove('dn')});
let pid=null;const cv=$('c');
function down(x,y){Au.resume();if(!canAct())return;if(sim.st==='show'){closeCatch();return}if(sim.st==='fight'){circle.down(x,y);return}sim.tap();circle.reset();circle.down(x,y)}
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(pid!=null&&e.pointerType!=='mouse'&&e.pointerId!==pid&&performance.now()-down.t<700)return;pid=e.pointerId;down.t=performance.now();down(e.clientX,e.clientY)});
addEventListener('pointermove',e=>{if(!canAct()||sim.st!=='fight')return;if(e.pointerType!=='mouse'&&e.pointerId!==pid)return;down.t=performance.now();const L=e.getCoalescedEvents?e.getCoalescedEvents():[];(L.length?L:[e]).forEach(q=>circle.move(q.clientX,q.clientY))});
const up=e=>{if(e.pointerId===pid){pid=null;circle.up()}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('keydown',e=>{if(!['Space','ArrowDown','ArrowUp','Enter'].includes(e.code)||e.target.closest?.('button')&&S.ov)return;e.preventDefault();if(e.repeat)return;Au.resume();if(!canAct())return;if(sim.st==='ready')S.charge=time;else if(sim.st==='show')closeCatch();else if(sim.st==='fight')keyReel=true;else if(sim.tap()==='hook')keyReel=false});
addEventListener('keyup',e=>{if(['Space','ArrowDown','ArrowUp','Enter'].includes(e.code)){keyReel=false;release()}});addEventListener('blur',()=>{keyReel=false;S.charge=-1});
// 拡大・スクロールを ふせぐ
for(const k of['gesturestart','gesturechange','contextmenu','dblclick'])document.addEventListener(k,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1||!e.target.closest?.('.card,#dG,#eL'))e.preventDefault()},{passive:false});let lt=0,ltx=null;document.addEventListener('touchend',e=>{const n=Date.now(),b=e.target.closest?.('button');if(n-lt<300&&(!b||b===ltx))e.preventDefault();lt=n;ltx=b},{passive:false});
document.addEventListener('visibilitychange',()=>{Au.suspend(document.hidden)});
// ---- 図鑑 ----
let dexTab=0,dexQ=[],titleQ=[[0,'tA'],[20,'tB']];
function dexOpen(p){dexTab=p;seg('dT',p,k=>dexOpen(k));$('dc').textContent=`${Object.keys(sim.dex).length}／${FISH.length}`;const L=FISH.filter(f=>f.p===p);
  $('dG').innerHTML='';for(const f of L){const d=sim.dex[f.i],b=document.createElement('button');b.className=(d?'':'un')+(f.nushi?' nu':'');b.innerHTML=`<div class="im"></div>${d?f.n:'？？？'}<small>${d?fmt(d.best)+'cm':'　'}</small>`;b.dataset.i=f.i;if(d)b.onclick=()=>dexShow(f);$('dG').append(b)}fillThumbs();dexQ=FISH.filter(f=>f.p===p&&!thumbs[f.i])}
function fillThumbs(){for(const b of $('dG').children){const i=+b.dataset.i,t=thumbs[i],m=b.querySelector('.im');if(t&&m&&m.tagName==='DIV'){const g=new Image();g.className='im';g.alt='';g.src=sim.dex[i]?t.c:t.s;m.replaceWith(g)}}}
function card(f,cm,tag,cls){$('cT').textContent=f.n;$('cF').textContent=f.f;$('cN').textContent=tag||'';$('cN').className=cls||'';$('cS').firstElementChild.textContent=fmt(cm);if(f.nushi)show.col('#c2571a','#ffd95a');else if(f.fun)show.col('#c2447e','#ffc4dc');else show.col(...[['#2f8f63','#c4efb4'],['#1c86a8','#aef0ee'],['#1b6fc4','#8fdcf8']][f.p]);$('catch').hidden=false}
function dexShow(f){Au.play('page');dexView=f;const d=sim.dex[f.i];show.set(f);card(f,d.best,`${d.n}ひき つった`,'b');$('dex').hidden=true;$('cB').textContent='もどる'}
function closeDex(){dexView=null;show.clear();$('catch').hidden=true;$('dex').hidden=false}
$('cB').addEventListener('click',()=>{Au.resume();Au.play('tap');dexView?closeDex():closeCatch(true)});
// ---- 釣れた ----
function dropFish(){if(fishM&&fishM.parent===scene)fishM.userData.dispose();fishM=null;fishFor=null}
const FRONT={button:1,cushion:1,star:1,heart:1,kinoko:1,pudding:1,parasol:1,rocket:1,moon:1}; // 顔が 正面の いきもの（いつも こちらを むく）
const ONE={pebble:1,lantern:1,balloon:1,dango:1,macaron:1}; // 顔が 片がわだけの いきもの（右むきのときは 左右を ひっくり返す）
function prepFish(f){dropFish();fishM=makeFish(f.k);fishM.updateMatrixWorld(true);{const b=new T.Box3().setFromObject(fishM);fishM.userData.dip=-(b.min.y+(b.max.y-b.min.y)*.6)*.95;/* 体の 半分より 下は 水の中 */fishM.userData.mx=b.min.x+.05}fishFor=f;fishM.visible=false;scene.add(fishM);S.compile=1}
function closeCatch(b){if(!caught||caught.t<CT+(b?.28:.78))return;caught=null;$('catch').hidden=true;show.clear();fishM=null;fishFor=null;sim.closeShow();swing.reset();swing.cool=performance.now()/1000+.6;circle.reset()}
// ---- できごと ----
function events(){for(const e of sim.ev.splice(0)){const x=sim.x,z=zOf(sim.dist);switch(e.t){
  case'cast':Au.play('whoosh',e.p);buzz(20);break;
  case'land':{spl.burst(x,z,.8,26);water.ripple(x,z,1.1);Au.play('plop');const m=Math.round(sim.dist*CFG.cast.show);msg(sim.power>.8?`${m}m！ とおい！`:`${m}m`,false,1.1);break}
  case'nushi':Au.play('big');msg('おおきな かげが…！',true,2.2);buzz([60,60,120]);break;
  case'nibble':water.ripple(x,z,.6);Au.play('nib');buzz(15);break;
  case'bite':water.ripple(x,z,1.5);spl.burst(x,z,1.1,34);Au.play('bite');buzz([90,40,90]);break;
  case'early':break;
  case'miss':msg('にげちゃった。また くるよ',false,1.5);break;
  case'hook':S.first++;msg(e.f.nushi?'ぬしが かかった！！':'かかった！',true,1.1);Au.play('hook');Au.play('splash',e.f.nushi?1.6:.9);spl.burst(x,z,1.6,60);water.ripple(x,z,1.6);circle.reset();keyReel=false;buzz(140);break;
  case'warn':Au.play('warn');break;
  case'run':S.jump=e.jump?0:-1;Au.play('splash',.8+e_p());spl.burst(sim.x,z,1.3+e_p(),46);buzz([50,30,50,30,50]);break;
  case'calm':Au.play('calm');msg('いまだ！ まこう！',false,1);break;
  case'lost':Au.play('lost');Au.tension(0);msg('いとが きれちゃった！',false,1.6);spl.burst(sim.x,z,1.2,34);dropFish();buzz(60);break;
  case'catch':{msgT=0;$('msg').classList.remove('on');caught={...e,t:0,from:V(sim.x,.05,zOf(CFG.fight.land)),on:false};if(!fishM)prepFish(e.f);Au.tension(0);Au.play('splash',1.6);spl.burst(caught.from.x,caught.from.z,2.4,110);water.ripple(caught.from.x,caught.from.z,1.8);buzz([40,40,200]);break}
  case'over':finish();break}}}
const CT=1.42,DROP=.62;
const e_p=()=>sim.fish?sim.fish.f.pull:0;
// ---- 毎こま ----
function step(dt){time+=dt;const run=S.playing&&!S.ov&&!S.rot,st=sim.st;
  water.step(dt);world.step(dt,time);
  let rate=0;if(run){rate=circle.step(dt);if(keyReel)rate=Math.max(rate,CFG.key);if(st!=='fight')rate=0;sim.step(dt,rate);events()}
  const s=sim.st,f=sim.fish,fight=s==='fight',ph=sim.phase;
  // 巻く音とハンドル
  if(fight){if(keyReel)rig.crank+=rate*dt*6.283;else if(rate>.05){let d=circle.ang-rig.crank;d=Math.atan2(Math.sin(d),Math.cos(d));rig.crank+=d*Math.min(1,dt*22)}tick+=Math.min(rate,5)*dt*9;if(tick>1){tick%=1;Au.tick(rate)}Au.tension(run?sim.tension:0,run&&ph==='run')}else if(S.wasFight)Au.tension(0);S.wasFight=fight;
  // さおの 向き
  const ch=S.charge>=0?chargeV():0,sw=S.mode?0:swing.wind;let pitch=0,bend=.05,snap=false,to=null,shake=0;
  if(s==='ready'){pitch=S.charge>=0?.25+ch*.75:sw*.8;snap=false}
  else if(s==='fly'){pitch=sim.t<.3?-.5:-.18;snap=true;bend=sim.t<.14?-.3:.1}
  else if(s==='wait'||s==='bite'){pitch=-.12;if(s==='bite')bend=.35}
  if(fight){pitch=.12+.1*sim.tension;bend=clamp(sim.tension*.95,.15,1.05);shake=ph==='run'?.035:sim.tension>CFG.fight.red?.02:0}
  // ウキと 糸
  const B=rig.float,D=sim.dist,x=sim.x,z=zOf(D);let sag=.02,col='#ffffff',end=V(),bs=.55+D*.1;
  if(fight||s==='show'&&caught)to=V(x,0,z);else if(s==='wait'||s==='bite')to=V(x,0,z);
  rig.step(dt,{pitch,bend,snap,to,shake,t:time,reelUp:fight,lean:caught?.4:fight?clamp(-x*.02,-.08,.08):0});
  const inSea=s==='wait'||s==='bite';B.visible=true;B.rotation.set(0,0,0);
  if(s==='ready'||s==='lost'){const tp=rig.tip;end.set(tp.x+Math.sin(time*1.7)*.03,tp.y-.75,tp.z);B.scale.setScalar(.5);B.position.copy(end).y-=.14;sag=0}
  else if(s==='fly'){const u=clamp(sim.t/sim.flyT),e=u*(1.25-.25*u);end.set(lerp(flyFrom.x,x,e),lerp(flyFrom.y,.05,e*e)+(1.5+2.6*sim.power)*4*e*(1-e)*.55,lerp(flyFrom.z,z,e));B.scale.setScalar(lerp(.5,bs,e));B.position.copy(end);B.rotation.set(time*9,0,time*7);sag=.5*Math.sin(u*3.14);bs=1}
  else if(inSea){const h=wh(x,z)+(sim.bob*(s==='bite'?.52:.22)+.012*Math.sin(time*3.1))*bs;B.scale.setScalar(bs);B.position.set(x,h,z);B.rotation.set(.1*Math.sin(time*1.6),0,.1*Math.sin(time*1.9)+(s==='bite'?.25:0));end.set(x,h+.3*bs,z);sag=s==='bite'?.1:.2+D*.022;if(s==='bite'&&Math.random()<dt*9){water.ripple(x,z,.8)}}
  else{B.visible=false;end.set(x,-.05,z);sag=.35*(1-clamp(sim.tension*1.6))}
  // いきもの
  const L=LOOK[world.i];let sh=0;if(f&&fishFor!==f.f&&s!=='show')prepFish(f.f);
  if(f&&(inSea||fight)){const cm=f.cm,D2=Math.abs(zOf(f.z)),len=clamp(cm/100*1.6+.8,1,3)*(1+D2*.026),fx=f.x,fz=zOf(f.z);let h;
    if(!fight){const dx=x-fx,dz=z-fz,l=Math.hypot(dx,dz);h=l>.15?Math.atan2(dz,-dx):f.h}else if(ph==='run')h=Math.atan2(-.35,-(sim.vx||.1))+Math.sin(time*9)*.35;else {const sd=Math.sin(time*.55)>=0?1:-1;h=Math.atan2(.45,sd)+Math.sin(time*2.4)*.28};
    f.h+=Math.atan2(Math.sin(h-f.h),Math.cos(h-f.h))*Math.min(1,dt*5);sh=L.shadow*(fight?.7:smooth(0,.9,sim.wt));shade.kind(f.f.sh).put(fx-(fight?0:-Math.cos(f.h)*len*.62),fz-(fight?0:Math.sin(f.h)*len*.62),f.h,len,sh,wh(fx,fz),dt,fight?2.4:1);
    if(fishM&&fight){const dip=fishM.userData.dip*len,wl=wh(fx,fz);let y=dip+Math.sin(time*3.1)*.018*len,rz=0;if(S.jump>=0&&S.jump<.85&&(ph==='run'||S.jump>0)){S.jump+=dt;const u=S.jump/.85;y=dip+Math.sin(u*3.14)*(.55+len*.42-dip);rz=(.8-1.6*u);spl.drip(V(fx,Math.max(.1,y),fz),2);if(u>=1){S.jump=-1;spl.burst(fx,fz,1.7,56);water.ripple(fx,fz,1.7);Au.play('splash',1.2)}}else if(ph==='run')y=dip+.05*len+Math.sin(time*13)*.06*len;fishM.userData.water(wl,L.water.mid);fishM.visible=true;const fl=ONE[f.f.k]&&Math.cos(f.h)<0?-1:1;fishM.scale.set(len*.95*fl,len*.95,len*.95);fishM.position.set(fx,y+wh(fx,fz),fz);fishM.rotation.set(0,FRONT[f.f.k]?Math.sin(f.h)*.6:fl<0?f.h-Math.PI:f.h,0);fishM.rotateZ(-rz*fl);fishM.userData.swim(dt*(ph==='run'?26:11),ph==='run'?1.9:1.1);end.set((f.f.up?0:fishM.userData.mx)*fl,f.f.up?.3:0,0).applyQuaternion(fishM.quaternion).multiplyScalar(len*.95).add(fishM.position);end.y=Math.max(end.y,wl+.03);
      if(Math.random()<dt*(ph==='run'?11:2.2)){spl.burst(fx,fz,ph==='run'?1.05:.5,ph==='run'?13:5);water.ripple(fx,fz,ph==='run'?1:.5)}}}
  if(!sh)shade.m.visible=false;
  shade.u.c.value.set(L.shC);deco.forEach((d,i)=>{d.u.c.value.set(L.shC);const q=time*(.13+.03*i)+d.q,r=3+i*1.6,cx=[-1.6,1.9,-.6][i],cz=[-9,-13.5,-19][i],px=cx+Math.cos(q)*r*.75,pz=cz+Math.sin(q*1.3)*r*.5,vx=-Math.sin(q)*r*.75,vz=Math.cos(q*1.3)*1.3*r*.5;d.put(px,pz,Math.atan2(vz,-vx),d.len*(1.15+i*.25),L.shadow*(fight?0:.55),wh(px,pz),dt,.8)});
  // 釣りあげ：水から とびだす → あみに ぽすっ → もちあげて 大きく見せる（CT=おわる時間）
  net.G.visible=net.A.visible=!!(caught&&!caught.on);
  if(caught){caught.t+=dt;const t=caught.t;if(!caught.on&&fishM){const g=caught.f,len=clamp(g.s[1]/100*1.5+.4,.5,2.6)*.6;let r=caught.r;if(!r){fishM.rotation.set(0,0,0);fishM.scale.setScalar(1);fishM.position.set(0,0,0);fishM.updateMatrixWorld(true);const b=new T.Box3().setFromObject(fishM),q=b.getSize(V());caught.c=b.getCenter(V());caught.h=q.y;r=caught.r=clamp(Math.max(q.x,q.z)*len*.6,.36,1.05)}
      const Z=-(1.75+r*1.15),half=-Z*Math.tan(cam.fov*Math.PI/360),cy=cam.position.y+Z*Math.tan(.158)*1; /* 画面の まん中の高さ */
      const a=clamp((t-.06)/.42),rise=1+1.9*Math.pow(a-1,3)+.9*Math.pow(a-1,2),li=smooth(.86,CT,t),ny=cy-half*.2+r*.12+li*half*.2,N=net.G;N.scale.setScalar(r);N.position.set(-(1-rise)*r*1.3+.0,lerp(cy-half*2.2,ny,rise)+Math.sin(t*9)*.012,Z+li*.25);N.rotation.set(.42+.1*Math.sin(t*5)*li,.0,.05*Math.sin(t*7)*(t>.6?1:0));net.step(dt);{const wide=cam.aspect>1,at=(nx,ny,z)=>{const d=V(nx,ny,.5).unproject(cam).sub(cam.position);return d.multiplyScalar((z-cam.position.z)/d.z).add(cam.position)},off=(1-rise)*1.1,hz=Z+r*1.15+.12;net.arm(at(wide?-.34:-.56,-.66+li*.08-off,hz),at(wide?-.72:-1.15,-1.7-off,hz+.1),r,half*.085/.075*(wide?.9:.85))}
      fishM.visible=true;fishM.userData.water(.62,null,0);/* 桟橋や水に かくれないように */fishM.scale.setScalar(len);const u=clamp(t/DROP),sink=r*(.5+.22*(net.y-1)*3)-caught.h*len*.12;const p=fishM.position;
      if(u<1){const e=u*u*(3-2*u)*.6+u*.4;p.set(lerp(caught.from.x,N.position.x,e),lerp(-.2,ny-sink,e)+Math.sin(Math.pow(u,.9)*3.14)*(half*.72+.25),lerp(caught.from.z,N.position.z,e));fishM.rotation.set(0,.3+(1-u)*2,(1-u)*(1-u)*-6.283*1);if(u<.5)spl.drip(p,3)}
      else{if(!caught.in){caught.in=1;net.hit(4.2+len*1.4);Au.play('net');msg('ナイスキャッチ！',true,.75);buzz(30);spl.drip(V(p.x,ny,p.z+r*.5),14)}const w=Math.max(0,1-(t-DROP)*1.5);p.set(N.position.x+Math.sin(t*17)*.03*r*w,ny-sink-(1-net.y)*-r*.55,N.position.z);fishM.rotation.set(.1,.3,Math.sin(t*15)*.16*w)}
      p.sub(V().copy(caught.c).multiplyScalar(len).applyEuler(fishM.rotation));fishM.userData.swim(dt*(u<1?24:15),u<1?1.8:1.3);if(t>DROP)fishM.userData.happy(1);end.copy(rig.tip);sag=0;
      if(t>=CT){caught.on=true;N.visible=net.A.visible=false;const F=$('flash');F.classList.remove('on');void F.offsetWidth;F.classList.add('on');scene.remove(fishM);fishM.userData.water(-99);fishM.userData.happy(0);show.set(g,fishM);thumbs[g.i]=thumbs[g.i]||show.thumb(g,fishM);$('msg').classList.remove('on');msgT=0;card(g,caught.cm,caught.isNew?(g.nushi?'ぬしを つりあげた！':'はじめて！'):caught.best?'しんきろく！':'',caught.isNew?'':'b');$('cB').textContent='つづける';Au.play(g.nushi?'nushi':'catch');if(caught.isNew)setTimeout(()=>Au.play('isnew'),g.nushi?1500:1150)}}
    if(caught&&caught.on){const k=clamp((caught.t-CT-.08)/.7);$('cS').firstElementChild.textContent=fmt(caught.cm*(1-Math.pow(1-k,3)))}}
  if(fight){const t=sim.tension;col=t>CFG.fight.red?'#ff4a5e':t>CFG.fight.yellow?'#ffd21f':'#ffffff'}
  rig.drawLine(end,sag,col,!caught,fight?1.5+sim.tension*.7:1.1);spl.step(dt);hud(dt)}
let hc={};const set=(k,v,f)=>{if(hc[k]!==v){hc[k]=v;f(v)}};
function hud(dt){const s=sim.st,on=S.playing&&!S.ov,cls=(id,c,v)=>set(id+c,!!v,q=>$(id).classList.toggle(c,q));if(msgT>0&&(msgT-=dt)<=0)$('msg').classList.remove('on');
  const t=Math.ceil(sim.time);set('tm',t,v=>{$('tm').textContent=`${v/60|0}:${String(v%60).padStart(2,'0')}`});cls('clock','low',t<=20);set('cn',sim.log.length,v=>$('cn').textContent=v);set('dn',Object.keys(sim.dex).length,v=>$('dn').textContent=v);
  const rd=on&&s==='ready'&&!sim.over;cls('cast','on',rd&&S.mode);cls('swing','on',rd&&!S.mode);cls('recall','on',on&&s==='wait'&&sim.t>1);cls('hit','on',on&&s==='bite');
  if(rd&&S.mode){const c=S.charge>=0?chargeV():0;$('pw').style.strokeDashoffset=389.6*(1-c);set('ct',S.charge<0?'ながく おす':c>.8?'とおく！':c>.4?'まんなか':'ちかく',v=>$('ct').textContent=v)}
  const F=CFG.fight,fi=on&&s==='fight',T_=sim.tension;cls('gauge','on',fi);cls('gauge','red',fi&&T_>F.red);cls('ring','on',fi&&circle.idle>(S.first<=3?.5:2.5)&&!keyReel&&!(sim.phase==='run'));
  if(fi){$('gf').style.setProperty('--v',clamp(T_/1.18)*100+'%');set('gt',sim.phase==='run'||sim.phase==='warn'?(sim.phase==='warn'?'くるぞ…！':'あばれてる！ とめて！'):T_>F.red?'はやすぎ！ ゆっくり！':T_>F.yellow?'もうすこし ゆっくり':T_<.27?'ぐるぐる まこう':'いいかんじ',v=>$('gt').textContent=v);set('dm',Math.max(0,Math.round((sim.dist-F.land)*CFG.cast.show)),v=>$('dm').textContent=v);}
  if(s==='wait'&&on&&S.first<2&&msgT<=0&&sim.t>1.2&&sim.t<9)set('hint',sim.log.length+'w'+(sim.castDist*10|0),()=>msg('ウキが しずんだら タップ！',false,3))}
let n=0;function render(){n++;if(S.skip)return; /* S.skip：テストで 絵をかかない */const sv=!!(caught&&caught.on||dexView);
  if(titleQ.length&&S.ov==='title'&&n>3){const[i,id]=titleQ.shift();thumbs[i]=thumbs[i]||show.thumb(FISH[i]);$(id).src=thumbs[i].c;$(id).classList.add('on')}
  if(dexQ.length&&S.ov==='dex'&&!dexView){const f=dexQ.shift();thumbs[f.i]=thumbs[f.i]||show.thumb(f);fillThumbs()}
  if(sv){const asp=W/H;W>H?show.fit(asp,.5,.6,.36):show.fit(asp,.5-20/H,.86,clamp(1-355/H,.3,.42));show.render();return}
  if(S.compile){S.compile=0;const v=fishM&&fishM.visible;if(fishM){fishM.visible=true;R.compile(scene,cam);fishM.visible=v}}
  world.light();R.render(scene,cam)}
let last=0,acc=0,cnt=0,manual=false;
function loop(t){requestAnimationFrame(loop);if(manual)return;const raw=(t-last)/1000;last=t;const dt=Math.min(1/30,Math.max(.001,raw));
  step(dt);if(caught&&caught.on||dexView)show.step(dt);render();G.frames++;
  // おもい端末では 画質を 少しずつ 下げる
  if(raw<.2&&!document.hidden){acc+=raw;if(++cnt>=70){const a=acc/cnt;acc=cnt=0;if(a>.024){if(pr>1){pr=Math.max(1,pr*.8);size()}}}}}
// 向き：スマホの横むきは 案内を出す（ふったときに 一しゅん 横になっても 出さない）
let rotT=0;setInterval(()=>{const bad=W>H&&H<500&&matchMedia('(pointer:coarse)').matches;rotT=bad?rotT+1:0;const v=rotT>=5||bad&&!S.playing;if(v!==!!S.rot){S.rot=v;$('rot').hidden=!v}},250);
// ---- テスト用 ----
const G=window.__game={frames:0,version:VERSION,state:S,sim,camera:cam,scene,renderer:R,rig,world,fish:FISH,circle,swing,net,get caught(){return caught},thumbs,
  api:{manual(v=true){manual=v},tick(k=1,dt=1/60){for(let i=0;i<k;i++){step(dt);if(caught&&caught.on||dexView)show.step(dt)}G.frames++},render,setMode,setPlace,open,begin,cast:doCast,tap:()=>sim.tap(),motion:feed,closeCatch,dexShow,get:()=>({st:sim.st,phase:sim.phase,dist:sim.dist,tension:sim.tension,strain:sim.strain,time:sim.time,log:sim.log,dex:sim.dex,mode:S.mode,ov:S.ov,rate:circle.rate})}};
if(Q.get('tension'))CFG.fight.strain=+Q.get('tension');
const touch=matchMedia('(pointer:coarse)').matches;$('ver').textContent='v'+VERSION;size();setPlace(0);setMode(touch&&window.DeviceMotionEvent?0:1);
requestAnimationFrame(t=>{last=t;loop(t)});
