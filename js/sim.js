// 遊びの中身（画面なしで動く）。長さは m、時間は 秒、巻く速さは 回転/秒
import {CFG} from './cfg.js?v=2026-12-29b';
import {FISH} from './species.js?v=2026-12-29b';
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t;
export class Sim{
  constructor(rng=Math.random){this.rng=rng;this.dex={};this.ev=[];this.placeN=[0,0,0];this.pity=[0,0,0];this.begin(0,true)}
  r(a,b){return a+(b-a)*this.rng()}
  emit(t,d){this.ev.push({t,...d})}
  begin(place,free){this.place=place;this.free=free;this.time=CFG.round;this.log=[];this.over=false;this.toReady()}
  toReady(){this.st='ready';this.t=0;this.fish=null;this.tension=0;this.strain=0;this.dist=0;this.x=0;this.reel=0;this.phase='';this.bob=0;this.power=0}
  cast(p){if(this.st!=='ready'||this.over)return false;const c=CFG.cast;this.power=clamp(p,0,1);this.dist=this.castDist=lerp(c.min,c.max,this.power);
    this.x=this.r(-.09,.09)*this.dist;this.flyT=c.fly+c.flyK*this.power;this.st='fly';this.t=0;this.emit('cast',{p:this.power});return true}
  pick(){const pr=(this.castDist-CFG.cast.min)/(CFG.cast.max-CFG.cast.min),pl=this.place,N=CFG.nushi;
    const nu=FISH.find(f=>f.p===pl&&f.nushi);
    if(this.force!=null){const f=FISH[this.force];this.force=null;return f}
    if(pr>=N.dist&&this.placeN[pl]>=N.need){const p=this.dex[nu.i]?N.p*.4:N.p+this.pity[pl];if(this.rng()<p){this.pity[pl]=0;return nu}this.pity[pl]+=N.add}
    let tot=0;const c=FISH.filter(f=>f.p===pl&&!f.nushi).map(f=>{const [a,b]=f.d,o=Math.max(0,a-pr,pr-b);let w=f.w*Math.max(.05,1-o*2.5);if(!this.dex[f.i])w*=CFG.newBias;tot+=w;return[f,w]});
    let q=this.rng()*tot;for(const[f,w]of c){q-=w;if(q<=0)return f}return c[0][0]}
  spawn(lo,hi){const f=this.pick(),u=(this.rng()+this.rng())/2,a=this.r(-.9,.9);
    this.fish={f,cm:lerp(f.s[0],f.s[1],u),x:this.x+Math.sin(a)*5*(this.rng()<.5?-1:1),z:this.dist+Math.cos(a)*(this.dist>9?2.5:4),h:0};
    if(f.nushi)this.emit('nushi');
    this.wt=0;this.wEnd=this.r(lo,hi);this.nib=[];const n=Math.floor(this.r(0,2.99));for(let i=0;i<n;i++)this.nib.push(this.wEnd-(.75+.7*i)*this.r(.85,1.1));this.nib.sort((a,b)=>a-b);this.delay=0}
  tap(){ // 合わせる
    if(this.st==='bite'){this.hook();return'hook'}
    if(this.st==='wait'){if(this.fish&&this.wt>this.wEnd-CFG.hook.early){this.hook();return'hook'}
      if(this.miss>0&&this.lastFish){this.fish=this.lastFish;this.hook();return'hook'}
      if(this.fish&&this.nib.length<1&&this.wt>this.wEnd-1.2&&this.delay<3){this.delay++;this.wEnd+=.4}
      this.emit('early');return'early'}
    return''}
  recall(){if(this.st==='wait'||this.st==='bite'){this.emit('recall');this.toReady();return true}return false}
  hook(){this.st='fight';this.t=0;this.miss=0;const f=this.fish.f;this.phase='calm';this.pt=this.r(1.6,2.4);this.runs=0;this.tension=.45;this.strain=0;this.start=this.dist;this.vx=0;this.bob=-1;this.emit('hook',{f});}
  step(dt,reel=0){
    const F=CFG.fight;this.t+=dt;
    if(!this.free&&!this.over&&this.st!=='show'){this.time=Math.max(0,this.time-dt);if(this.time<=0&&(this.st==='ready'||this.st==='wait'||this.st==='fly')){this.over=true;this.toReady();this.emit('over')}}
    if(this.st==='fly'){if(this.t>=this.flyT){this.st='wait';this.t=0;this.miss=0;this.lastFish=null;this.emit('land');this.spawn(CFG.wait.min,CFG.wait.max)}}
    else if(this.st==='wait'){
      if(this.miss>0)this.miss-=dt;
      this.bob+=(0-this.bob)*Math.min(1,dt*8);
      if(!this.fish){this.gap-=dt;if(this.gap<=0)this.spawn(1.4,3)}
      else{this.wt+=dt;const q=this.fish,k=clamp(this.wt/Math.max(.6,(this.nib[0]??this.wEnd)-.25),0,1);
        const tx=this.x-q.x,tz=this.dist-q.z,l=Math.hypot(tx,tz)||1,go=Math.min(l,(l/Math.max(.12,(1-k)*2.4+.12))*dt*1.4);q.x+=tx/l*go;q.z+=tz/l*go;
        if(this.nib.length&&this.wt>=this.nib[0]){this.nib.shift();this.bob=-.45;this.emit('nibble')}
        if(this.wt>=this.wEnd){this.st='bite';this.t=0;this.bob=-1;this.emit('bite',{nushi:!!q.f.nushi})}}}
    else if(this.st==='bite'){this.bob=-1;if(this.t>CFG.hook.window){this.st='wait';this.miss=CFG.hook.grace;this.lastFish=this.fish;this.fish=null;this.gap=this.r(...CFG.wait.again);this.emit('miss')}}
    else if(this.st==='fight'){
      const f=this.fish.f,p=f.pull,r=this.reel=Math.min(F.maxReel,Math.max(0,reel)),w=.7+.6*p,go=Math.pow(r,.8)*F.gain*Math.min(F.tireMax,1+F.tire*this.runs);this.pt-=dt;
      if(this.pt<=0){if(this.phase==='calm'){this.phase='warn';this.pt=F.warn;this.emit('warn')}
        else if(this.phase==='warn'){this.phase='run';this.runs++;this.pt=this.r(...F.run)*(.65+.55*p)*Math.pow(.93,this.runs-1);this.vx=(this.x>0?-1:1)*this.r(.5,1.6)*(.5+p);this.emit('run',{jump:this.rng()<.45})}
        else{this.phase='calm';this.pt=this.r(...F.calm)*(1.15-.35*p);this.vx=this.r(-.35,.35);this.emit('calm')}}
      const run=this.phase==='run',tg=run?F.tRun+F.tRunPull*p+r*F.tRunReel*w:F.tBase+r*F.tReel*w+(this.phase==='warn'?.08:0);
      this.tension+=(tg-this.tension)*Math.min(1,dt*(tg>this.tension?F.up:F.down));
      this.strain=this.tension>F.red?this.strain+dt/F.strain*clamp(.55+(this.tension-F.red)*1.6,0,1.25):Math.max(0,this.strain-dt*F.relax);
      this.dist+=(run?F.runOut*(.45+p)*Math.pow(.82,this.runs-1)-go*.3:-go*(1.12-.3*p))*dt;this.dist=Math.min(this.dist,F.far,this.start+5);
      const lim=.16*this.dist;this.x=clamp(this.x+this.vx*dt,-lim,lim);this.fish.x=this.x;this.fish.z=this.dist;
      if(this.strain>=1){this.emit('lost',{f});this.toReady();this.st='lost'}
      else if(this.dist<=F.land)this.land()}
    else if(this.st==='lost'){if(this.t>1.1)this.toReady()}
  }
  land(){const{f,cm}=this.fish,c=Math.round(cm*10)/10,d=this.dex[f.i],isNew=!d,best=!d||c>d.best;
    if(!d)this.dex[f.i]={n:1,best:c};else{d.n++;if(best)d.best=c}
    this.placeN[f.p]++;this.log.push({i:f.i,cm:c,isNew});this.st='show';this.t=0;this.tension=0;this.emit('catch',{f,cm:c,isNew,best:best&&!isNew})}
  closeShow(){if(this.st!=='show')return;this.toReady();if(!this.free&&this.time<=0&&!this.over){this.over=true;this.emit('over')}}
}
