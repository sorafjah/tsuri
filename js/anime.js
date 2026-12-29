// アニメ調の材質：影は2だん、ふちに光、くっきりした つや。光の計算を軽くしてあるので 端末にもやさしい
import * as T from './three.js?v=2026-12-29b';
import {canvas,tex} from './tex.js?v=2026-12-29b';
const C=c=>new T.Color(c);
// 光と霧は みんなで 共有する
export const LIGHT={sun:{value:new T.Vector3(.4,.8,.5).normalize()},shC:{value:C('#8f8fd8')},liC:{value:C('#ffffff')},fogC:{value:C('#cfeaff')},fogD:{value:0},time:{value:0}};
export function setLight(o){LIGHT.sun.value.set(...o.sun).normalize();LIGHT.shC.value.set(o.sh);LIGHT.liC.value.set(o.li||'#fff');LIGHT.fogC.value.set(o.fog||'#fff');LIGHT.fogD.value=o.fogD||0}
const WL=`uniform float wl;vec4 under(vec4 w){float L=wl+.07;if(w.y<L){float s=(cameraPosition.y-L)/(cameraPosition.y-w.y);w.xyz=cameraPosition+(w.xyz-cameraPosition)*mix(s,1.,.02);}return w;}`;
const BEND=`uniform float uT,uA,uF,uY;vec3 bend(vec3 p){float k=smoothstep(-.35,.75,p.x);p.z+=sin(p.x*uF-uT)*uA*(.12+k*k*1.1);p.y+=sin(p.x*uF*.8-uT*.6+1.)*uY*(.35+k);return p;}`;
export function toon(o={}){const d={};if(o.bend)d.BEND='';if(o.map)d.MAP='';if(o.cut)d.CUT='';if(o.glow)d.GLOW='';if(o.sway)d.SWAY='';
  const u={...LIGHT,col:{value:C(o.color||'#fff')},map:{value:o.map||null},off:{value:new T.Vector2()},glo:{value:o.glow||0},gls:{value:o.gloss??.0},rim:{value:o.rim??.3},...(o.bend||{})};
  const m=new T.ShaderMaterial({uniforms:u,defines:d,vertexColors:!!o.vc,side:o.side||T.FrontSide,transparent:!!o.alpha,vertexShader:`${o.bend?BEND+WL:''}
  uniform float time;varying vec3 vN,vW,vC;varying vec2 vU;
  void main(){vec3 p=position,n=normal;vU=uv;vC=vec3(1.);
  #ifdef USE_COLOR
    vC*=color;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vC*=instanceColor;
  #endif
  #ifdef BEND
    p=bend(p);
  #endif
    vec4 w=vec4(p,1.);
  #ifdef USE_INSTANCING
    w=instanceMatrix*w;n=mat3(instanceMatrix)*n;
  #endif
    w=modelMatrix*w;n=mat3(modelMatrix)*n;
  #ifdef SWAY
    w.x+=sin(time*1.3+w.x*.35+w.z*.2)*.035*max(0.,p.y);
  #endif
    vN=n;vW=w.xyz;
  #ifdef BEND
    w=under(w);
  #endif
    gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`${o.bend?'uniform float wl,wa;uniform vec3 wc;':''}uniform vec3 sun,shC,liC,fogC,col;uniform float fogD,glo,gls,rim;uniform sampler2D map;uniform vec2 off;varying vec3 vN,vW,vC;varying vec2 vU;
  void main(){vec3 b=col*vC;
  #ifdef MAP
    vec4 t=texture2D(map,vU+off);
    #ifdef CUT
      if(t.a<.5)discard;
    #endif
    b*=t.rgb;
  #endif
    vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(!gl_FrontFacing)N=-N;float l=dot(N,sun);
    float k=smoothstep(-.03,.03,l),k2=smoothstep(-.52,-.46,l);vec3 c=b*mix(mix(shC*.86,shC,k2),liC,k);
    float r=1.-max(dot(N,V),0.);c+=smoothstep(.66,.72,r)*rim*(.35+.65*k)*mix(b,vec3(1.),.6);
    c+=smoothstep(.93,.945,dot(N,normalize(sun+V)))*gls*k;
  #ifdef GLOW
    c=mix(c,b*1.06,glo);
  #endif
  #ifdef BEND
    if(wl>-90.&&wa>0.){float dp=wl-.06-vW.y+sin(vW.x*11.+vW.z*7.)*.012;if(dp>0.)c=mix(c,wc,clamp(.3+dp*.45,0.,.62));c=mix(c,vec3(1.),(1.-smoothstep(.012,.022,abs(dp)))*.95);}
  #endif
    if(fogD>0.){float d=length(cameraPosition-vW);c=mix(c,fogC,1.-exp(-pow(d*fogD,1.7)));}
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`});return m}
// りんかく線：少しふくらませた 裏がえしの形
export function ink(o={}){return new T.ShaderMaterial({uniforms:{...LIGHT,w:{value:o.w||.01},c:{value:C(o.color||'#2b2350')},...(o.bend||{})},side:T.BackSide,vertexShader:`${o.bend?BEND+WL:''}uniform float w;varying float D;void main(){vec3 p=position,n=normal;${o.bend?'p=bend(p);':''}
  vec4 q=vec4(p,1.);
  #ifdef USE_INSTANCING
  q=instanceMatrix*q;n=mat3(instanceMatrix)*n;
  #endif
  q=modelMatrix*q;n=normalize(mat3(modelMatrix)*n);float sc=length(modelMatrix[0].xyz);q.xyz+=n*w*sc;${o.bend?'q=under(q);':''}q=viewMatrix*q;D=-q.z;gl_Position=projectionMatrix*q;}`,fragmentShader:`uniform vec3 c,fogC;uniform float fogD;varying float D;void main(){gl_FragColor=vec4(fogD>0.?mix(c,fogC,1.-exp(-pow(D*fogD,1.7))):c,1.);
  #include <colorspace_fragment>
  }`})}
// 同じ場所の頂点の法線をならす（りんかくが われないように）
export function smoothN(pos,nor){const M=new Map(),n=pos.length/3,k=i=>Math.round(pos[i*3]*2e3)+','+Math.round(pos[i*3+1]*2e3)+','+Math.round(pos[i*3+2]*2e3),o=new Float32Array(nor.length);for(let i=0;i<n;i++){const q=k(i),m=M.get(q)||[0,0,0];m[0]+=nor[i*3];m[1]+=nor[i*3+1];m[2]+=nor[i*3+2];M.set(q,m)}for(let i=0;i<n;i++){const m=M.get(k(i)),l=Math.hypot(...m)||1;o.set([m[0]/l,m[1]/l,m[2]/l],i*3)}return o}
// 形をまとめて1つにする。L:[{g,c(色)}]
export function weld(L){L=L.map(({g,c})=>{if(typeof c!=='function')return{g,c};const q=g.index?g.toNonIndexed():g,p=q.attributes.position,F=[];for(let i=0;i<p.count;i+=3){const a=c((p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3);F.push(a,a,a)}return{g:q,c:F}});let nv=0,ni=0;for(const{g}of L){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),K=new Float32Array(nv*3),I=new Uint32Array(ni),q=C('#fff');let a=0,b=0;
  for(const{g,c}of L){const p=g.attributes.position,n=p.count;P.set(p.array,a*3);N.set(g.attributes.normal.array,a*3);
    if(Array.isArray(c))for(let i=0;i<n;i++){q.set(c[i]);K.set([q.r,q.g,q.b],(a+i)*3)}else{q.set(c||'#fff');for(let i=0;i<n;i++)K.set([q.r,q.g,q.b],(a+i)*3)}
    const m=g.index?g.index.count:n;for(let i=0;i<m;i++)I[b+i]=(g.index?g.index.array[i]:i)+a;a+=n;b+=m;g.dispose()}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(P,3));o.setAttribute('normal',new T.BufferAttribute(N,3));o.setAttribute('color',new T.BufferAttribute(K,3));o.setAttribute('uv',new T.BufferAttribute(new Float32Array(nv*2),2));o.setIndex(new T.BufferAttribute(I,1));return o}
export function inkGeo(g){const o=new T.BufferGeometry();o.setAttribute('position',g.attributes.position);o.setAttribute('normal',new T.BufferAttribute(smoothN(g.attributes.position.array,g.attributes.normal.array),3));o.setIndex(g.index);return o}
