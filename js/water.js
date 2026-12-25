// 空と水。水は うつりこみ（上下さかさのカメラ）＋さざなみ＋輪のもよう
import * as T from './three.js?v=2026-12-25a';
import {waveNormal,noise,fbm} from './tex.js?v=2026-12-25a';
const V=(x,y,z)=>new T.Vector3(x,y,z);
export const waveH=(A,x,z,t)=>A*(Math.sin(x*.32+t*1.05)+.7*Math.sin(z*.55-t*1.35+x*.21)+.35*Math.sin(x*.9+z*.7+t*2.1))/2.05;
let nTex;export function noiseTex(){if(nTex)return nTex;const n=256,N=noise(256,11),d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;d[i]=fbm(N,x/8,y/8,4)*255;d[i+1]=fbm(N,x/4+40,y/4+9,3)*255;d[i+2]=N(x*1.0,y*1.0)*255;d[i+3]=255}
  nTex=new T.DataTexture(d,n,n);nTex.wrapS=nTex.wrapT=T.RepeatWrapping;nTex.minFilter=T.LinearMipmapLinearFilter;nTex.magFilter=T.LinearFilter;nTex.generateMipmaps=true;nTex.needsUpdate=true;return nTex}
const C=c=>new T.Color(c);
export function makeSky(){const u={top:{value:C('#fff')},mid:{value:C('#fff')},hor:{value:C('#fff')},sun:{value:V(0,1,0)},sunC:{value:C('#fff')},cl:{value:C('#fff')},cs:{value:C('#fff')},cov:{value:.5},t:{value:0},nt:{value:noiseTex()},gl:{value:1}};
  const m=new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 top,mid,hor,sun,sunC,cl,cs;uniform float cov,t,gl;uniform sampler2D nt;
  float f(vec2 p){return texture2D(nt,p).r*.62+texture2D(nt,p*2.7+.3).g*.27+texture2D(nt,p*7.1+.7).g*.11;}
  void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.16,y));c=mix(c,top,smoothstep(.12,.75,y));
   float s=max(dot(n,sun),0.);c+=sunC*(pow(s,7.)*.16+pow(s,60.)*.28)*gl+sunC*smoothstep(.9992,.9996,s)*3.;
   vec2 p=n.xz/(y+.13)*.075+vec2(t*.0009,0.);float k=f(p),k2=f(p+sun.xz*.022+vec2(0.,.004));float a=smoothstep(cov,cov+.16,k)*smoothstep(.015,.12,y);
   float li=clamp((k-k2)*5.+.62,0.,1.);vec3 q=mix(cs,cl,li);q+=sunC*pow(s,12.)*.25;c=mix(c,q,a*.94);gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
  const s=new T.Mesh(new T.SphereGeometry(400,32,20),m);s.renderOrder=-10;s.frustumCulled=false;return{mesh:s,u}}
export function makeWater(){
  const cam=new T.PerspectiveCamera(),mat=new T.Matrix4(),rt=new T.WebGLRenderTarget(512,512,{type:T.HalfFloatType,samples:0});
  const u={nm:{value:waveNormal()},nt:{value:noiseTex()},rf:{value:rt.texture},tm:{value:mat},t:{value:0},A:{value:0},ns:{value:.1},nf:{value:1},flow:{value:new T.Vector2()},deep:{value:C('#134')},shal:{value:C('#6a8')},bed:{value:C('#987')},sun:{value:V(0,1,0)},sunC:{value:C('#fff')},fogC:{value:C('#cde')},fogD:{value:.01},foam:{value:0},slope:{value:.4},rip:{value:Array.from({length:8},()=>new T.Vector4(0,0,9,0))},cam:{value:V(0,0,0)},spk:{value:1}};
  const g=new T.PlaneGeometry(2,2,90,90),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setXYZ(i,Math.sign(x)*Math.pow(Math.abs(x),2.4)*260,0,-Math.pow((y+1)/2,2.6)*330+1.2)}
  const m=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexShader:`uniform mat4 tm;uniform float t,A;varying vec4 r;varying vec3 w;varying vec2 g;
  void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;float fa=A/(1.+length(p.xz)*.012);
   float a=p.x*.32+t*1.05,b=p.z*.55-t*1.35+p.x*.21,c=p.x*.9+p.z*.7+t*2.1;r=tm*vec4(p,1.);
   p.y+=fa*(sin(a)+.7*sin(b)+.35*sin(c))/2.05;g=fa/2.05*vec2(.32*cos(a)+.147*cos(b)+.315*cos(c),.385*cos(b)+.245*cos(c));w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform sampler2D nm,nt,rf;uniform float t,ns,nf,fogD,foam,slope,spk,A;uniform vec2 flow;uniform vec3 deep,shal,bed,sun,sunC,fogC,cam;uniform vec4 rip[8];varying vec4 r;varying vec3 w;varying vec2 g;
  vec2 N(vec2 p){return texture2D(nm,p).rg*2.-1.;}
  void main(){vec3 E=cam-w;float d=length(E);E/=d;vec2 p=w.xz*nf,f=flow*t;
   vec2 n=N(p*.055-f*.055+vec2(t*.006,t*.009))*.9+N(p*.17-f*.17+vec2(-t*.02,t*.016))*.7+N(p.yx*.43-f.yx*.43+vec2(t*.03,-t*.024))*.45*(1.-smoothstep(8.,40.,d));
   n*=ns;n/=(1.+d*.018);n-=g*1.3;float rc=0.;
   for(int i=0;i<8;i++){vec4 q=rip[i];if(q.w>0.){vec2 v=w.xz-q.xy;float l=length(v)+.001,R=q.z*1.15,wd=.16+q.z*.34;float k=exp(-pow((l-R*.72)/wd,2.))*exp(-q.z*.95)*q.w;float s=sin((l-R)*(13.-min(q.z,3.)*2.));n+=v/l*s*k*.5;rc+=max(0.,s)*k;}}
   vec3 M=normalize(vec3(n.x,1.,n.y));float c=max(dot(E,M),0.),F=.025+.975*pow(1.-c,4.6);F=min(F,.93);
   vec2 uv=r.xy/r.w;uv+=n*vec2(.42,.55)*min(1.,6./d+.35);vec3 R=texture2D(rf,clamp(uv,.002,.998)).rgb;
   float z=max(-w.z-1.6,0.),dp=z*slope*(.8+.5*texture2D(nt,w.xz*.012).r);vec2 bp=w.xz+n*.7-E.xz*dp*.55;
   float ca=texture2D(nm,bp*.13+vec2(t*.012,0.)).r+texture2D(nm,bp*.11-vec2(0.,t*.014)).g;ca=pow(max(0.,1.-abs(ca-1.)*2.6),3.);
   vec3 bt=bed*(.55+.7*texture2D(nt,bp*.09).g+.35*texture2D(nt,bp*.4).b)+sunC*ca*.13;
   vec3 B=mix(bt*mix(vec3(1.),shal*1.7,.45),shal,1.-exp(-dp*1.1));B=mix(B,deep,1.-exp(-dp*.42));
   vec3 col=mix(B,R,F);
   vec3 h=normalize(sun+E);float sp=pow(max(dot(M,h),0.),420.)*2.2+pow(max(dot(normalize(vec3(n.x*2.2,1.,n.y*2.2)),h),0.),1500.)*5.*spk;col+=sunC*min(sp,3.)*spk;
   col+=vec3(.55,.6,.62)*rc*.16;
   if(foam>0.){vec2 q=w.xz*vec2(.06,.2)-f*vec2(.06,.0);float k=texture2D(nt,q+n*.05).r*.6+texture2D(nt,q*3.1-f*vec2(.05,0.)).g*.4;k=smoothstep(.66-.1*foam,.86,k+max(0.,length(g)-.03)*A*1.2);col=mix(col,vec3(.93,.97,1.)*.95,k*.62*foam);}
   col=mix(col,fogC,1.-exp(-pow(d*fogD,1.6)));gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
  const w=new T.Mesh(g,m);w.frustumCulled=false;let ri=0,age=0;
  const pl=new T.Plane(),q=new T.Vector4(),cp=new T.Vector4();
  return{mesh:w,u,rt,ripple(x,z,a=1){const r=u.rip.value[ri=(ri+1)%8];r.set(x,z,0,a)},step(dt){u.t.value+=dt;for(const r of u.rip.value){r.z+=dt;if(r.z>4.5)r.w=0}},
   size(w,h){rt.setSize(Math.max(64,w|0),Math.max(64,h|0))},
   reflect(R,S,C,hide){ // うつりこみを かく
     cam.copy(C,false);cam.matrixAutoUpdate=false;const M=new T.Matrix4().makeScale(1,-1,1);
     cam.matrixWorld.copy(M).multiply(C.matrixWorld).multiply(new T.Matrix4().makeScale(1,-1,1));cam.matrixWorldInverse.copy(cam.matrixWorld).invert();cam.projectionMatrix.copy(C.projectionMatrix);
     mat.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
     pl.set(V(0,1,0),.02).applyMatrix4(cam.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const e=cam.projectionMatrix.elements;q.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cp.multiplyScalar(2/cp.dot(q));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1;e[14]=cp.w;
     const v=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);w.visible=false;const tm=R.toneMapping,au=S.matrixWorldAutoUpdate;R.toneMapping=T.NoToneMapping;R.setRenderTarget(rt);R.clear();R.render(S,cam);R.setRenderTarget(null);R.toneMapping=tm;w.visible=true;hide.forEach((o,i)=>o.visible=v[i])}}}
