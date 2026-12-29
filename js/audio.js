// 音は すべて Web Audio で つくる
let A,M,amb,ambG,noiseB,muted=false,crk,crG,drg,drG,lastTick=0;
const now=()=>A.currentTime;
export function resume(){try{if(!A){A=new(window.AudioContext||window.webkitAudioContext)();const c=A.createDynamicsCompressor();c.threshold.value=-14;M=A.createGain();M.gain.value=muted?0:.9;M.connect(c);c.connect(A.destination);const n=A.sampleRate*2;noiseB=A.createBuffer(1,n,A.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
    // 糸の きしみ と ドラグ（ずっと鳴らして 音量だけ かえる）
    crk=A.createOscillator();crk.type='sawtooth';crk.frequency.value=180;crG=A.createGain();crG.gain.value=0;const f=A.createBiquadFilter();f.type='bandpass';f.frequency.value=900;f.Q.value=5;crk.connect(f);f.connect(crG);crG.connect(M);crk.start();crk.f=f;
    drg=A.createOscillator();drg.type='square';drg.frequency.value=34;const df=A.createBiquadFilter();df.type='bandpass';df.frequency.value=2300;df.Q.value=1.4;drG=A.createGain();drG.gain.value=0;drg.connect(df);df.connect(drG);drG.connect(M);drg.start()}
  if(A.state!=='running')A.resume()}catch(e){}}
export const suspend=v=>{if(A)v?A.suspend():A.resume()};
export const mute=v=>{muted=v;if(M)M.gain.setTargetAtTime(v?0:.9,now(),.03)};
function tone(f,t,d,v,type='sine',to){const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(M);o.start(t);o.stop(t+d+.02)}
function hiss(t,d,v,f0,f1,q=1,type='bandpass',at=.01){const s=A.createBufferSource(),g=A.createGain(),f=A.createBiquadFilter();s.buffer=noiseB;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(g);g.connect(M);s.start(t,Math.random());s.stop(t+d+.02)}
const S={
 tap(t){tone(620,t,.09,.14,'triangle',820)},
 whoosh(t,p=.5){hiss(t,.42+.2*p,.5+.35*p,500,2600,1.1,'bandpass',.12);for(let i=0;i<9;i++)hiss(t+.16+i*.045,.03,.09,3800,3200,3)},
 plop(t,k=1){tone(420,t,.13,.3*k,'sine',980);tone(210,t+.02,.18,.25*k,'sine',420);hiss(t,.25,.16*k,1500,600,.8)},
 nib(t){tone(760,t,.07,.2,'sine',1250);tone(560,t+.09,.07,.13,'sine',900)},
 bite(t){tone(300,t,.3,.5,'sine',70);hiss(t,.35,.35,900,240,.8);[988,1319].forEach((f,i)=>{tone(f,t+.05+i*.09,.22,.2,'square');tone(f*2,t+.05+i*.09,.18,.06)})},
 hook(t){hiss(t,.2,.45,700,3600,1.4);[523,784,1047].forEach((f,i)=>tone(f,t+i*.055,.2,.2,'triangle'))},
 splash(t,k=1){hiss(t,.55*Math.sqrt(k),.42*k,2400,420,.6);hiss(t+.05,.8,.16*k,5200,1800,.5,'highpass');tone(150,t,.22,.28*k,'sine',60)},
 net(t){tone(300,t,.16,.5,'sine',95);hiss(t,.13,.3,900,300,.8);[660,880].forEach((f,i)=>tone(f,t+.1+i*.08,.14,.16,'triangle',f*1.12))},
 warn(t){tone(392,t,.1,.16,'square');tone(392,t+.13,.1,.16,'square')},
 calm(t){tone(660,t,.12,.1,'triangle');tone(880,t+.09,.16,.1,'triangle')},
 lost(t){tone(1400,t,.05,.3,'square',300);hiss(t,.12,.3,4000,900,1);[440,392,330].forEach((f,i)=>tone(f,t+.18+i*.14,.24,.13,'triangle'))},
 catch(t){[523,659,784,1047,784,1047,1319].forEach((f,i)=>{const u=t+[0,.11,.22,.33,.5,.6,.72][i],d=i===6?.8:.2;tone(f,u,d,.19,'square');tone(f/2,u,d,.15,'triangle');tone(f*1.5,u,d*.8,.05)});hiss(t+.72,.8,.1,7000,9000,.6)},
 isnew(t){for(let i=0;i<8;i++)tone(1568*Math.pow(2,[0,4,7,12,7,12,16,19][i]/12)*.75,t+i*.05,.24,.075)},
 nushi(t){[131,131,156,196,262,311,392,523].forEach((f,i)=>{tone(f,t+i*.13,.4,.17,'sawtooth');tone(f*2,t+i*.13,.35,.1,'square')});hiss(t+1,1.4,.16,6000,9000,.5)},
 big(t){tone(62,t,1.1,.55,'sine',41);tone(65,t+.5,1.2,.55,'sine',39);hiss(t,1.2,.1,200,90,.7,'lowpass',.3)},
 end(t){[784,784,784,1047].forEach((f,i)=>{tone(f,t+i*.15,i===3?.9:.14,.18,'square');tone(f/2,t+i*.15,i===3?.9:.14,.16,'triangle')})},
 page(t){hiss(t,.16,.2,2500,5200,.8)},
};
export function play(k,...a){if(!A||A.state!=='running')return;try{S[k](now()+.005,...a)}catch(e){}}
// リールの「カリカリ」：回した分だけ 鳴る
export function tick(rate){rate=Math.min(5,rate);if(!A||A.state!=='running')return;const t=now();if(t-lastTick<.018)return;lastTick=t;const f=2300+rate*260+Math.random()*150;hiss(t,.022,.2,f,f*.8,6);tone(1250+rate*120,t,.018,.045,'square')}
// 糸の張り：強いほど 高く 大きく きしむ
export function tension(v,run){if(!A||A.state!=='running')return;const t=now(),k=Math.max(0,(v-.5)/.6);crG.gain.setTargetAtTime(Math.min(.24,k*k*.3)*(.75+.25*Math.sin(t*31)),t,.03);crk.frequency.setTargetAtTime(150+v*330,t,.04);crk.f.frequency.setTargetAtTime(600+v*1500,t,.04);drG.gain.setTargetAtTime(run?.2:0,t,.03);drg.frequency.setTargetAtTime(run?56:30,t,.05)}
let timers=[];
export function ambient(p){if(!A)return;if(ambG){const g=ambG;g.gain.setTargetAtTime(0,now(),.4);const s=amb;setTimeout(()=>s.forEach(x=>{try{x.stop()}catch(e){}}),2000)}timers.forEach(clearInterval);timers=[];ambG=A.createGain();ambG.gain.value=0;ambG.gain.setTargetAtTime(1,now(),.8);ambG.connect(M);amb=[];
  const layer=(type,f,q,v,lf,ld)=>{const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=noiseB;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=v;s.connect(b);b.connect(g);g.connect(ambG);s.start(0,Math.random());amb.push(s);if(lf){const o=A.createOscillator(),k=A.createGain();o.frequency.value=lf;k.gain.value=ld;o.connect(k);k.connect(g.gain);o.start();amb.push(o)}};
  const bird=(f,n)=>{if(A.state!=='running')return;const t=now();for(let i=0;i<n;i++)tone(f*(1+.12*Math.random()),t+i*.12,.09,.035,'sine',f*(1.25-.4*(i&1)))},ev=(ms,f)=>timers.push(setInterval(()=>{if(Math.random()<.6&&!document.hidden)f()},ms));
  if(p===0){layer('lowpass',420,.5,.05,.13,.02);layer('bandpass',5200,3,.006,.4,.003);ev(3100,()=>bird(2600+Math.random()*900,2+Math.random()*4|0));ev(9000,()=>{const t=now();for(let i=0;i<3;i++)tone(180,t+i*.17,.12,.05,'sawtooth',120)})}
  if(p===1){layer('bandpass',900,.5,.12,.21,.02);layer('highpass',3200,.4,.028,.5,.008);layer('lowpass',240,.6,.09);ev(4200,()=>bird(3400+Math.random()*700,4+Math.random()*4|0))}
  if(p===2){layer('lowpass',620,.4,.13,.11,.085);layer('highpass',2600,.4,.026,.11,.022);ev(6500,()=>{const t=now();for(let i=0;i<3;i++)tone(1150,t+i*.3,.24,.035,'triangle',820)})}}
