// 釣れたいきもの・図鑑を 大きく見せる 別の舞台
import * as T from './three.js?v=2026-12-29a';
import {makeFish} from './fish.js?v=2026-12-29a';
import {setLight} from './anime.js?v=2026-12-29a';
const light=()=>setLight({sun:[-.5,.8,.62],sh:'#aaa6ee',li:'#ffffff'});
const V=(x,y,z)=>new T.Vector3(x,y,z);
export class Show{
  constructor(R){this.R=R;const S=this.S=new T.Scene();
    this.cam=new T.PerspectiveCamera(26,1,.1,30);this.u={t:{value:0},a:{value:1},c1:{value:new T.Color('#1b7fc4')},c2:{value:new T.Color('#7fd6f2')},cy:{value:.52}};
    this.bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:this.u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.99,1.);}',fragmentShader:`varying vec2 v;uniform float t,a,cy;uniform vec3 c1,c2;void main(){vec2 p=(v-vec2(.5,cy))*vec2(a,1.);float r=length(p),g=atan(p.y,p.x);float k=smoothstep(.485,.515,abs(fract(g*12./6.28318+t*.035)*2.-1.));vec3 c=mix(c2,c1,smoothstep(.0,.62,r));c=mix(c,mix(c2,vec3(1.),.45),k*.3*(1.-smoothstep(.1,.75,r)));c+=vec3(1.)*(1.-smoothstep(0.,.34,r))*.3;
      for(int i=0;i<14;i++){float f=float(i);vec2 b=vec2(fract(sin(f*12.7)*43.7)-.5,fract(fract(sin(f*7.3)*91.1)+t*(.03+.05*fract(f*.37)))-.5);b.x=b.x*a+sin(t+f)*.01;float R=.006+.016*fract(f*.61),l=length((v-.5)*vec2(a,1.)-b);c+=vec3(1.)*(smoothstep(R,R*.8,l)*.1+smoothstep(R*.16,0.,abs(l-R))*.25);}
      gl_FragColor=vec4(c,1.);}`}));this.bg.renderOrder=-5;this.bg.frustumCulled=false;S.add(this.bg);this.piv=new T.Group();S.add(this.piv);this.t=0}
  col(a,b){this.u.c1.value.set(a).convertLinearToSRGB();this.u.c2.value.set(b).convertLinearToSRGB()}
  // f:いきものの情報 g:作ってあるモデル（なければ作る）
  set(f,g){this.clear();this.f=f;this.g=g||makeFish(f.k);this.g.scale.setScalar(1);this.g.position.set(0,0,0);this.g.rotation.set(0,0,0);this.g.updateMatrixWorld(true);const b=new T.Box3().setFromObject(this.g),s=b.getSize(V());this.w=s.x;this.h=s.y;this.g.position.copy(b.getCenter(V())).multiplyScalar(-1);this.piv.add(this.g);this.t=0;this.g.traverse(o=>{if(o.isMesh)o.visible=true})}
  clear(){if(this.g){this.g.userData.dispose();this.g=null}}
  fit(asp,cy=.52,fill=.86,hf=.4){const c=this.cam,t=2*Math.tan(13*Math.PI/180);const D=Math.max(this.w/(t*asp*fill),this.h/(t*hf));c.aspect=asp;c.position.set(0,0,D);c.near=D*.1;c.far=D*4;c.clearViewOffset();c.updateProjectionMatrix();c.projectionMatrix.elements[9]=-(cy-.5)*2;c.projectionMatrixInverse.copy(c.projectionMatrix).invert();this.u.a.value=asp;this.u.cy.value=cy}
  step(dt){this.t+=dt;this.u.t.value+=dt;if(!this.g)return;const t=this.t,k=1-Math.pow(1-Math.min(1,t/.5),3),pop=1+.22*Math.sin(Math.min(1,t/.6)*Math.PI)*(t<.6);this.piv.scale.setScalar(Math.max(.01,k*pop));const y=(this.f.yaw||.18);this.piv.rotation.set(.04*Math.sin(t*.9),y+Math.sin(t*.75)*(this.f.up?.45:.3)+(1-k)*4,.035*Math.sin(t*1.7));this.piv.position.y=.02*Math.sin(t*1.4);this.g.userData.swim(dt*(t<1.6?16:6),t<1.6?1.5:1)}
  render(){light();this.bg.visible=true;this.R.autoClear=false;this.R.clear();this.R.render(this.S,this.cam);this.R.autoClear=true}
  // 小さな絵を つくる（色つき と 影）
  thumb(f,g){const own=!g,keep=this.g,P=this.piv,sv=[P.scale.x,P.rotation.clone(),P.position.y];let q=g;const R=this.R,W=264,H=176;if(own){if(keep)keep.visible=false;q=makeFish(f.k);q.updateMatrixWorld(true);const b=new T.Box3().setFromObject(q),s=b.getSize(V());q.position.copy(b.getCenter(V())).multiplyScalar(-1);this._s=s;P.add(q)}
    q.userData.open();const s=own?this._s:{x:this.w,y:this.h};P.scale.setScalar(1);P.position.y=0;P.rotation.set(0,(f.yaw||.12)*.8,0);const a=[this.w,this.h];this.w=s.x;this.h=s.y;this.fit(W/H,.5,.92,.88);[this.w,this.h]=a;this.bg.visible=false;light();const pr=R.getPixelRatio(),vp=R.getViewport(new T.Vector4()),ca=R.getClearAlpha();R.setClearAlpha(0);R.setViewport(0,0,W/pr,H/pr);R.setScissor(0,0,W/pr,H/pr);R.setScissorTest(true);R.clear();R.render(this.S,this.cam);R.setScissorTest(false);R.setViewport(vp);R.setClearAlpha(ca);
    const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},el=R.domElement,c=mk(),x=c.getContext('2d');x.drawImage(el,0,el.height-H,W,H,0,0,W,H);const d=mk(),y=d.getContext('2d');y.drawImage(c,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#5a5a9c';y.fillRect(0,0,W,H);
    if(own){q.userData.dispose();if(keep)keep.visible=true}P.scale.setScalar(sv[0]);P.rotation.copy(sv[1]);P.position.y=sv[2];return{c:c.toDataURL('image/png'),s:d.toDataURL('image/png')}}
}
