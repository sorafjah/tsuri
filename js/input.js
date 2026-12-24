// 指のぐるぐる と 端末のふり を読みとる（画面なしで動く）
import {CFG} from './cfg.js?v=2026-12-24a';
const TAU=Math.PI*2,wrap=a=>{a%=TAU;return a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a};
// 指の「進む向き」の回りぐあいを数える。円の中心がどこでも、右回りでも左回りでも同じに読める
export class Circle{
  constructor(){this.reset()}
  reset(){this.lx=this.ly=this.h=null;this.acc=0;this.rate=0;this.ang=0;this.turns=0;this.dir=1;this.idle=0;this.sgn=0;this.sr=0}
  down(x,y){this.lx=x;this.ly=y;this.h=null}
  move(x,y,min=8){if(this.lx==null){this.lx=x;this.ly=y;return}
    const dx=x-this.lx,dy=y-this.ly;if(dx*dx+dy*dy<min*min)return;
    const h=Math.atan2(dy,dx);if(this.h!=null){let d=wrap(h-this.h);if(Math.abs(d)<2.3){this.sgn=this.sgn*.8+Math.sign(d)*Math.min(1,Math.abs(d)*4)*.2;if(Math.abs(this.sgn)>.25)this.dir=Math.sign(this.sgn);this.acc+=d}}
    this.h=h;this.lx=x;this.ly=y;this.idle=0}
  up(){this.lx=this.ly=this.h=null}
  // 毎こま呼ぶ。いまの速さ（回転/秒）を返す
  step(dt){const v=this.acc/TAU;this.acc=0;this.idle+=dt;
    this.sr=(this.sr||0)+(v/dt-(this.sr||0))*Math.min(1,dt*(this.idle>.07?16:9));this.rate=Math.abs(this.sr);if(this.rate<.05)this.rate=0;this.turns+=this.rate*dt;
    if(this.h!=null&&this.idle<.1)this.ang=this.h-this.dir*Math.PI/2;return this.rate}
}
// ふって なげる。x軸まわりの回転で、うしろ（手前）へのふりかぶり と まえへのふり を分ける
export class Swing{
  constructor(cb){this.cb=cb;this.reset()}
  reset(){this.on=0;this.peak=0;this.t0=0;this.back=0;this.backT=0;this.cool=0;this.g=null;this.wind=0;this.tl=null}
  // rx,ry,rz: 度/秒（なければ null）、a: 重力をのぞいた加速度の大きさ
  feed(t,rx,ry,rz,a){const S=CFG.swing;this.tl=t;if(t<this.cool)return;
    const gyro=rx!=null,m=gyro?Math.hypot(rx,ry||0,rz||0):a||0,on=gyro?S.on:S.accOn;
    const isBack=gyro&&rx>0&&rx>.7*m;
    if(isBack&&!this.on){if(m>on*.6){this.back=Math.max(this.back,m);this.backT=t;this.wind=Math.min(1,this.wind+.12)}}
    else if(m>on||this.on){if(!this.on){this.on=1;this.t0=t;this.peak=0}
      this.peak=Math.max(this.peak,m);if(m<this.peak*.72||t-this.t0>S.peakWait+.12)return this.fire(t,gyro)}
    if(this.back>S.backOnly&&t-this.backT>S.backWait){this.peak=this.back*.8;return this.fire(t,true)}
    if(this.back&&t-this.backT>1.6)this.back=this.wind=0}
  fire(t,gyro){const S=CFG.swing,[a,b]=gyro?[S.min,S.max]:[S.accMin,S.accMax],p=Math.max(0,Math.min(1,(this.peak-a)/(b-a)));this.reset();this.cool=t+S.cool;this.cb(Math.pow(p,.8))}
}
