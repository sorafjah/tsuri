// 空・雲と、絵のような水。うつりこみは かかず、色の だんと 光のあみ・白いすじ・輪のもようで 見せる（軽い）
import * as T from './three.js?v=2026-12-29a';
import {noise,fbm,canvas,tex,rnd} from './tex.js?v=2026-12-29a';
const V=(x,y,z)=>new T.Vector3(x,y,z),C=c=>new T.Color(c);
export const waveH=(A,x,z,t)=>A*(Math.sin(x*.32+t*1.05)+.7*Math.sin(z*.55-t*1.35+x*.21)+.35*Math.sin(x*.9+z*.7+t*2.1))/2.05;
const dataTex=(d,n)=>{const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t};
// R:光のあみ G:なめらかなむら B:こまかいむら（つなぎ目なし）
function waterTex(){const n=256,G=8,r=rnd(12),P=[];for(let i=0;i<G*G;i++)P.push([(i%G+.15+r()*.7)/G,((i/G|0)+.15+r()*.7)/G]);const N=noise(256,11),d=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,cx=u*G|0,cy=v*G|0;let a=9,b=9;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const gx=cx+i,gy=cy+j,p=P[((gy+G)%G)*G+(gx+G)%G],e=Math.hypot(p[0]+Math.floor(gx/G)-u,p[1]+Math.floor(gy/G)-v);if(e<a){b=a;a=e}else if(e<b)b=e}
    const i=(y*n+x)*4;d[i]=Math.min(1,(b-a)*G*1.1)*255;d[i+1]=fbm(N,x/32,y/32,1)*0+255*(()=>{const q=(X,Y)=>N(((X%8)+8)%8,((Y%8)+8)%8);const X=u*8,Y=v*8,ix=X|0,iy=Y|0,S=t=>t*t*(3-2*t),fx=S(X-ix),fy=S(Y-iy);return (q(ix,iy)*(1-fx)+q(ix+1,iy)*fx)*(1-fy)+(q(ix,iy+1)*(1-fx)+q(ix+1,iy+1)*fx)*fy})();d[i+2]=N(x,y)*255;d[i+3]=255}return dataTex(d,n)}
// もくもく雲：丸の かさなりに、かげの だんを つける
export function cloudTex(seed,li='#ffffff',sh='#cfdcff',sh2='#b4c6f8'){return tex(canvas(512,256,g=>{const r=rnd(seed),L=[],n=9+r()*4|0;for(let i=0;i<n;i++){const t=i/(n-1)*2-1,h=Math.pow(1-t*t,.7);L.push([256+t*190,196-h*(40+r()*62),26+h*(24+r()*30)])}L.push([256,170,62],[200,176,50],[320,178,48]);
  const path=(dx,dy,k)=>{g.beginPath();for(const[x,y,q]of L){g.moveTo(x+dx+q*k,y+dy);g.arc(x+dx,y+dy,Math.max(1,q*k),0,7)}};g.save();g.beginPath();g.rect(0,0,512,206);g.clip();path(0,0,1);g.fillStyle=sh2;g.fill();g.clip('nonzero');path(-5,-14,.96);g.fillStyle=sh;g.fill();path(-9,-28,.86);g.fillStyle=li;g.fill();g.restore();
  g.globalCompositeOperation='destination-out';for(let i=0;i<9;i++){g.beginPath();g.ellipse(50+i*52+r()*20,212,34+r()*14,9+r()*7,0,0,7);g.fill()}}),{an:2})}
export function makeSky(){const u={top:{value:C('#fff')},mid:{value:C('#fff')},hor:{value:C('#fff')},sun:{value:V(0,1,0)},sunC:{value:C('#fff')},t:{value:0}};
  const m=new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 top,mid,hor,sun,sunC;uniform float t;
  void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.17,y));c=mix(c,top,smoothstep(.13,.6,y));float s=dot(n,sun),a=atan(n.y-sun.y,n.x-sun.x);
   float ray=smoothstep(.25,.75,abs(fract(a*2.546+t*.006)*2.-1.));c=mix(c,sunC,ray*.17*smoothstep(.78,.995,s)*(1.-smoothstep(.99,1.,s)));
   c=mix(c,sunC,.35*smoothstep(.9925,.9932,s));c=mix(c,vec3(1.,1.,.93),smoothstep(.9962,.9966,s));gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`});
  const G=new T.Group(),s=new T.Mesh(new T.SphereGeometry(400,24,16),m);s.renderOrder=-10;s.frustumCulled=false;G.add(s);const mt=[3,8,21].map(k=>new T.MeshBasicMaterial({map:cloudTex(k),transparent:true,depthWrite:false,fog:false})),pg=new T.PlaneGeometry(1,.5),cl=[];
  [[-96,86,-230,108,0],[58,100,-250,130,1],[128,52,-240,92,2],[-40,52,-260,74,1],[-160,56,-240,100,2],[14,142,-240,96,0],[-86,150,-220,84,2],[190,92,-230,120,0]].forEach(([x,y,z,w,k],i)=>{const c=new T.Mesh(pg,mt[k]);c.position.set(x,y,z);c.scale.set(i&1?-w:w,w,1);if(i&1)c.scale.x=w;c.renderOrder=-9;G.add(c);cl.push(c)});
  return{mesh:G,u,cl,step(dt){u.t.value+=dt;cl.forEach((c,i)=>{c.position.x+=dt*(.9+.3*(i%3));if(c.position.x>230)c.position.x=-230})}}}
export function makeWater(){
  const u={nt:{value:waterTex()},t:{value:0},A:{value:0},flow:{value:new T.Vector2()},near:{value:C('#fff')},mid:{value:C('#fff')},far:{value:C('#fff')},line:{value:C('#fff')},refl:{value:C('#fff')},rz:{value:new T.Vector2(27,8)},net:{value:.5},streak:{value:.5},sunC:{value:C('#fff')},fogC:{value:C('#cde')},fogD:{value:.01},sun:{value:V(0,1,0)},rip:{value:Array.from({length:8},()=>new T.Vector4(0,0,9,0))},cam:{value:V(0,0,0)}};
  const g=new T.PlaneGeometry(2,2,56,64),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setXYZ(i,Math.sign(x)*Math.pow(Math.abs(x),2.4)*260,0,-Math.pow((y+1)/2,2.6)*330+1.2)}
  const m=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexShader:`uniform float t,A;varying vec3 w;varying float cr;
  void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;float fa=A/(1.+length(p.xz)*.012);float h=(sin(p.x*.32+t*1.05)+.7*sin(p.z*.55-t*1.35+p.x*.21)+.35*sin(p.x*.9+p.z*.7+t*2.1))/2.05;cr=h*step(.02,A);p.y+=fa*h;w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform sampler2D nt;uniform float t,net,streak,fogD;uniform vec2 flow,rz;uniform vec3 near,mid,far,line,refl,sunC,fogC,cam,sun;uniform vec4 rip[8];varying vec3 w;varying float cr;
  void main(){vec3 E=cam-w;float d=length(E);vec2 p=w.xz,f=flow*t;vec2 wb=(texture2D(nt,p*.03-f*.03+t*.004).gg-.5);wb.y=texture2D(nt,p.yx*.034-f.yx*.034-t*.005).g-.5;
   float z=-p.y+wb.x*7.;vec3 c=mix(near,mid,smoothstep(3.,12.,z)*.55+.45*smoothstep(7.4,7.9,z));c=mix(c,far,smoothstep(12.,46.,z)*.6+.4*smoothstep(19.,20.5,z));
   // きしの 色が うつる
   float rr=(rz.x+z*0.+p.y)/rz.y+(texture2D(nt,vec2(p.x*.1,p.y*.012)+vec2(t*.01,0.)).g-.5)*1.1;c=mix(c,refl,smoothstep(.62,.5,rr)*step(p.y,-rz.x+rz.y*1.6)*.62);
   // なみの 明るいところ
   c=mix(c,mix(c,line,.5),smoothstep(.34,.38,cr)*.42);
   // 光の あみ
   vec2 q=p*vec2(.135,.17)-f*.135+wb*.35;float e=texture2D(nt,q+vec2(t*.006,0.)).r,e2=texture2D(nt,q*1.33+.37-vec2(0.,t*.009)).r;float k=1.-smoothstep(6.,34.,d);
   float ln=(1.-smoothstep(.09,.16,e))+(1.-smoothstep(.05,.1,e2))*.45;c=mix(c,line,min(1.,ln)*net*k);
   // 遠くの 白いすじ
   float s=texture2D(nt,vec2(p.x*.02,p.y*.11)-f*vec2(.02,.0)+vec2(t*.006,wb.x*.08)).g*.62+texture2D(nt,vec2(p.x*.047,p.y*.31)-f*vec2(.047,0.)-vec2(t*.01,0.)).g*.38;float sk=smoothstep(.665,.68,s)*smoothstep(5.,13.,d)*(1.-smoothstep(120.,220.,d));c=mix(c,line,sk*streak);
   // きらきら
   vec2 sd=normalize(sun.xz),pv=normalize(p-cam.xz);float al=smoothstep(.72,1.,dot(sd,pv));vec2 gq=floor(p*vec2(3.2,2.2));float h=fract(sin(dot(gq,vec2(12.98,78.23)))*43758.5),tw=sin(t*(1.6+h*2.)+h*40.);vec2 gp=fract(p*vec2(3.2,2.2))-.5;float st=smoothstep(.02+.0009*d,.0,abs(gp.x*gp.y))*smoothstep(.45,.1,length(gp));c=mix(c,vec3(1.),step(.93-.05*al,h)*smoothstep(.55,.9,tw)*st*smoothstep(3.,6.,d)*(1.-smoothstep(26.,46.,d)));
   // 輪の もよう
   for(int i=0;i<8;i++){vec4 r=rip[i];if(r.w>0.){float l=length((p-r.xy)*vec2(1.,1.15)),o=1.-smoothstep(1.,2.6,r.z);for(int j=0;j<2;j++){float R=(r.z*1.05-float(j)*.38)*(.6+.4*r.w)+.12;if(R>.1)c=mix(c,vec3(1.),(1.-smoothstep(.045,.07,abs(l-R)-.03*o))*o*min(1.,r.w)*.9);}}}
   c=mix(c,fogC,1.-exp(-pow(d*fogD,1.7)));gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`});
  const w=new T.Mesh(g,m);w.frustumCulled=false;let ri=0;
  return{mesh:w,u,ripple(x,z,a=1){u.rip.value[ri=(ri+1)%8].set(x,z,0,a)},step(dt){u.t.value+=dt;for(const r of u.rip.value){r.z+=dt;if(r.z>2.6)r.w=0}}}}
