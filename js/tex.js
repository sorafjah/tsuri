import * as T from './three.js?v=2026-12-24a';
export const rnd=s=>{let a=s|0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export function canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f&&f(g,w,h);return c}
export function tex(c,o={}){const t=new T.CanvasTexture(c);if(!o.data)t.colorSpace=T.SRGBColorSpace;if(o.rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...o.rep)}t.anisotropy=o.an||4;return t}
// つなぎ目のないノイズ
export function noise(n,seed){const r=rnd(seed),v=new Float32Array(n*n).map(()=>r());const S=t=>t*t*(3-2*t);
  return(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),fx=S(x-X),fy=S(y-Y),m=(i,j)=>v[((j%n+n)%n)*n+((i%n+n)%n)];
    return lerp(lerp(m(X,Y),m(X+1,Y),fx),lerp(m(X,Y+1),m(X+1,Y+1),fx),fy)}}
export const fbm=(N,x,y,o=4)=>{let s=0,a=.5,q=1,t=0;for(let i=0;i<o;i++){s+=N(x*q,y*q)*a;t+=a;a*=.5;q*=2}return s/t};
// くり返せる波の法線
export function waveNormal(n=256){const r=rnd(7),w=[];for(let i=0;i<46;i++){const k=2+Math.floor(Math.pow(r(),1.6)*22),a=r()*6.283,kx=Math.round(Math.cos(a)*k),ky=Math.round(Math.sin(a)*k),m=Math.hypot(kx,ky)||1;w.push([kx,ky,r()*6.283,1/Math.pow(m,.95)])}
  const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let dx=0,dy=0;for(const[a,b,p,h]of w){const c=Math.cos((a*x+b*y)/n*6.2832+p)*h;dx+=a*c;dy+=b*c}
    const i=(y*n+x)*4;d[i]=clamp(dx*.05+.5)*255;d[i+1]=clamp(dy*.05+.5)*255;d[i+2]=255;d[i+3]=255}
  const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
// ぼかして かく。Safari は canvas の filter が使えないので、小さく ちぢめて 引きのばす
const FIL=(()=>{try{return typeof document.createElement('canvas').getContext('2d').filter==='string'&&!/noblur/.test(location.search)}catch(e){return false}})();
export function blurDraw(g,f,px){if(FIL){g.save();g.filter=`blur(${px}px)`;f();g.restore();return}
  const C=g.canvas,w=C.width,h=C.height,keep=canvas(w,h,q=>q.drawImage(C,0,0)),k=Math.min(1,1/(px*.95)),mk=s=>canvas(Math.max(2,Math.round(w*s)),Math.max(2,Math.round(h*s)));
  const op=(fn)=>{g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';fn();g.restore()};
  op(()=>g.clearRect(0,0,w,h));g.save();f();g.restore();let a=C,s=1;while(s*.5>k){s*=.5;const b=mk(s),q=b.getContext('2d');q.drawImage(a,0,0,b.width,b.height);a=b}const lo=mk(k);lo.getContext('2d').drawImage(a,0,0,lo.width,lo.height);const md=mk(Math.min(1,k*2));const q=md.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(lo,0,0,md.width,md.height);
  op(()=>{g.clearRect(0,0,w,h);g.drawImage(keep,0,0);g.imageSmoothingQuality='high'});g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(md,0,0,w,h);g.restore()}
