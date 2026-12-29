// 形を ためて 1つに まとめる 道具（1つの場所で 少ない回数で かける）
import * as T from './three.js?v=2026-12-29b';
import {toon,ink,weld,inkGeo} from './anime.js?v=2026-12-29b';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI;
export const mat4=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(sx,sy,sz));
export class Bag{
  constructor(){this.L=[];this.B=null}
  at(M){this.B=M||null;return this}
  add(g,c,M){if(M)g.applyMatrix4(M);if(this.B)g.applyMatrix4(this.B);this.L.push({g,c});return this}
  ball(x,y,z,r,c,o={}){const[a,b,d]=Array.isArray(r)?r:[r,r,r],n=o.n||16;return this.add(new T.SphereGeometry(1,n,Math.max(6,n*.7|0)),c,mat4(x,y,z,o.rx,o.ry,o.rz,a,b,d))}
  cyl(x,y,z,r1,r2,h,c,o={}){return this.add(new T.CylinderGeometry(r1,r2,h,o.n||16),c,mat4(x,y,z,o.rx,o.ry,o.rz))}
  box(x,y,z,a,b,d,c,o={}){const r=o.r??Math.min(a,b,d)*.22,s=new T.Shape(),w=a/2-r,h=b/2-r;s.moveTo(-w-r,-h);s.lineTo(-w-r,h);s.quadraticCurveTo(-w-r,h+r,-w,h+r);s.lineTo(w,h+r);s.quadraticCurveTo(w+r,h+r,w+r,h);s.lineTo(w+r,-h);s.quadraticCurveTo(w+r,-h-r,w,-h-r);s.lineTo(-w,-h-r);s.quadraticCurveTo(-w-r,-h-r,-w-r,-h);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:3});g.translate(0,0,-d/2);return this.add(g,c,mat4(x,y,z,o.rx,o.ry,o.rz))}
  tube(P,r,c,n=20,rs=8){const C=new T.CatmullRomCurve3(P.map(p=>V(...p))),R=typeof r==='function'?r:()=>r,g=new T.TubeGeometry(C,n,1,rs),A=g.attributes.position,q=V();for(let i=0;i<=n;i++){const o=C.getPointAt(i/n);for(let j=0;j<=rs;j++){const k=i*(rs+1)+j;q.fromBufferAttribute(A,k).sub(o).multiplyScalar(R(i/n)).add(o);A.setXYZ(k,q.x,q.y,q.z)}}this.add(g,c);const cc=t=>typeof c==='function'?c(...P[t?P.length-1:0]):c;for(const t of[0,1]){const p=P[t?P.length-1:0];if(R(t)>.004)this.ball(...p,R(t),cc(t),{n:10})}return this}
  lathe(P,c,M,n=28,sm=4){let A=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1]}if(A<0)P=[...P].reverse();P=P.map(p=>new T.Vector2(...p));return this.add(new T.LatheGeometry(sm?new T.SplineCurve(P).getPoints(P.length*sm):P,n),c,M)}
  torus(x,y,z,R,r,c,o={}){return this.add(new T.TorusGeometry(R,r,o.rs||8,o.n||32,o.arc||2*PI),c,mat4(x,y,z,o.rx,o.ry,o.rz,...(o.s||[1])))}
  geo(){return weld(this.L)}
  // りんかくの太さ w（0なら なし）
  mesh(w=.02,o={}){const g=this.geo(),G=new T.Group();G.add(new T.Mesh(g,toon({vc:1,...o})));if(w)G.add(new T.Mesh(inkGeo(g),ink({w,bend:o.bend})));G.children.forEach(m=>m.frustumCulled=false);return G}
}
const O=new T.Object3D();
// 同じ形を たくさん：L=[x,y,z,大きさ,ry,rx,rz]
export function many(g,L,col,w=.02,o={}){const G=new T.Group(),c=new T.Color(),set=I=>{L.forEach((l,i)=>{O.position.set(l[0],l[1],l[2]);O.rotation.set(l[5]||0,l[4]||0,l[6]||0);Array.isArray(l[3])?O.scale.set(...l[3]):O.scale.setScalar(l[3]);O.updateMatrix();I.setMatrixAt(i,O.matrix)});I.frustumCulled=false;G.add(I);return I};
  const I=set(new T.InstancedMesh(g,toon({vc:!!g.attributes.color,...o}),L.length));L.forEach((l,i)=>I.setColorAt(i,c.set(col?col(l,i):'#fff')));if(w)set(new T.InstancedMesh(inkGeo(g),ink({w}),L.length));return G}
