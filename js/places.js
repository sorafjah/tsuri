// はなの いけ・にじの かわ・くもの うみ の 景色（どれも 架空の 場所）
import * as T from './three.js?v=2026-12-29a';
import {rnd,clamp,lerp,smooth,canvas,tex,noise} from './tex.js?v=2026-12-29a';
import {toon,setLight} from './anime.js?v=2026-12-29a';
import {Bag,many,mat4} from './kit.js?v=2026-12-29a';
const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI,C=c=>new T.Color(c);
const lane=(x,z,m=.27)=>Math.abs(x)<Math.max(1.3,-z*m); // 糸の通り道は あけておく
// 岸：高さで 色が かわる（下=すな、上=くさ。さかい目は もこもこ）
function bank(f,x0,x1,z0,z1,nx,nz,c,rep=7){const t=tex(canvas(512,512,g=>{const r=rnd(5);g.fillStyle=c.sand;g.fillRect(0,0,512,512);g.fillStyle=c.sand2;g.fillRect(0,470,512,42);const sc=(y,q,fill)=>{g.fillStyle=fill;g.beginPath();g.moveTo(0,0);g.lineTo(0,y);for(let i=0;i<8;i++)g.arc(i*64+32,y,32,PI,0,true);g.lineTo(512,0);g.fill()};sc(392,0,c.dark);sc(366,0,c.grass);g.fillStyle=c.light;for(let i=0;i<46;i++){const x=r()*512,y=r()*330;for(const d of[0,-512,512]){g.beginPath();g.ellipse(x+d,y,16+r()*3,6,0,0,7);g.fill()}}}),{rep:[1,1],an:8});t.wrapT=T.ClampToEdgeWrapping;
  const g=new T.PlaneGeometry(1,1,nx,nz),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=lerp(x0,x1,p.getX(i)+.5),z=lerp(z0,z1,.5-p.getY(i)),y=f(x,z);p.setXYZ(i,x,y,z);u.setXY(i,x/rep,clamp((y+.1)/2.6*.6+Math.max(0,y-1)*.05,.001,.999))}if(z1<z0){const I=g.index.array;for(let i=0;i<I.length;i+=3){const q=I[i];I[i]=I[i+1];I[i+1]=q}}g.computeVertexNormals();const m=new T.Mesh(g,toon({map:t,side:T.DoubleSide,rim:0}));m.frustumCulled=false;return m}
// もこもこの木（はっぱ／みき）
const puffTree=()=>{const b=new Bag();for(const[x,y,z,r]of[[0,1.02,0,.36],[-.27,.8,.06,.27],[.27,.82,-.04,.28],[.04,.76,.24,.26],[-.05,.78,-.24,.25],[.1,1.27,.02,.22]])b.ball(x,y,z,r,'#fff',{n:11});return b.geo()};
const trunk=()=>{const b=new Bag();for(let i=0;i<5;i++)b.cyl(0,.06+i*.12,0,.062-.003*i,.066-.003*i,.121,i&1?'#fff4e0':'#c98f6a',{n:10});return b.geo()};
const coneTree=()=>{const b=new Bag();for(let i=0;i<4;i++)b.lathe([[.001,.62],[.06,.5],[.2,.14],[.3-.0,.02],[.26,-.04],[.001,-.02]],i&1?'#ffffff':'#e6e6ff',mat4(0,.3+i*.26,0,0,i,0,1.12-i*.22),14,2);b.cyl(0,.14,0,.055,.07,.34,'#b98a78',{n:8});return b.geo()};
function forest(G,L,cols,seed=1){const r=rnd(seed);G.add(many(puffTree(),L,()=>cols[r()*cols.length|0],.045),many(trunk(),L.map(l=>[l[0],l[1]-.1,l[2],l[3],l[4]]),0,.035))}
// 空に うかぶ しま
function isle(G,A,x,y,z,s,seed,o={}){const b=new Bag(),r=rnd(seed);b.lathe([[.001,-1.15],[.16,-.95],[.34,-.6],[.62,-.34],[.95,-.05],[1,.06],[.001,.08]],(X,Y)=>Y>-.18?'#ffe2b0':Y>-.55?(o.rock||'#c9a4e8'):(o.rock2||'#a882d8'),null,18,3);b.lathe([[.001,-.03],[.9,-.05],[1.07,.02],[1.02,.13],[.7,.2],[.001,.24]],o.grass||'#7ee06a',null,20,3);for(let i=0;i<9;i++){const a=i*.7;b.ball(Math.cos(a)*1.0,-.03,Math.sin(a)*1.0,[.17,.13,.17],o.grass||'#7ee06a',{n:10})}
  for(const[X,Z,h,c]of o.trees||[[-.35,.1,.8,'#ff9fd0'],[.3,-.15,1.05,'#ffd95a']]){b.cyl(X,.2+h*.25,Z,.05,.07,h*.55,'#c98f6a',{n:8});b.ball(X,.25+h*.72,Z,.3*h,c,{n:12});b.ball(X-.2*h,.2+h*.58,Z+.05,.21*h,c,{n:12});b.ball(X+.2*h,.2+h*.6,Z,.2*h,c,{n:12})}
  if(o.house){b.cyl(.05,.42,.35,.2,.22,.36,'#fff6e6',{n:14});b.lathe([[.001,.42],[.14,.2],[.33,-.02],[.001,-.02]],'#ff7a6a',mat4(.05,.6,.35),14,2);b.ball(.05,.4,.56,[.07,.1,.02],'#7a5ad0',{n:10})}
  const g=b.mesh(.03);g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=r()*6;G.add(g);A.isle.push({g,y,p:r()*6,s:s*.05});return g}
// はねの はえた まるい とり（空の にぎやかし）
function flyer(col){const G=new T.Group(),b=new Bag();b.ball(0,0,0,[.17,.155,.17],col,{n:16}).ball(0,-.03,-.05,[.14,.12,.14],'#fff',{n:12}).ball(-.055,.035,-.155,[.021,.032,.012],'#2b2350',{n:8}).ball(.055,.035,-.155,[.021,.032,.012],'#2b2350',{n:8}).ball(0,-.005,-.178,[.022,.016,.03],'#ffb03c',{n:8}).ball(0,.17,0,[.02,.05,.02],col,{n:8,rz:.4});G.add(b.mesh(.012));G.w=[];for(const s of[1,-1]){const w=new Bag();w.ball(.12*s,0,.03,[.13,.03,.11],col,{n:12}).ball(.17*s,.004,.05,[.075,.03,.065],'#fff',{n:10});const m=w.mesh(.01);m.position.x=.1*s;G.add(m);G.w.push([m,s])}return G}
const lotus=()=>{const b=new Bag();for(let k=0;k<3;k++){const n=8-k*2;for(let i=0;i<n;i++){const g=new T.SphereGeometry(1,6,5);g.scale(.075-.012*k,.17,.028);g.translate(0,.15,0);g.applyMatrix4(mat4(0,.03,0,[1.05,.65,.22][k],0,0));g.applyMatrix4(mat4(0,0,0,0,i/n*2*PI+k*.4,0));b.add(g,k===0?'#ffffff':k===1?'#fff2f8':'#ffe6f0')}}b.ball(0,.11,0,[.06,.05,.06],'#ffd62e',{n:10});return b.geo()};
const pad=()=>{const s=(R,a)=>{const h=new T.Shape();h.moveTo(R*.12,0);h.absarc(0,0,R,a,2*PI-a,false);h.lineTo(R*.12,0);return h},b=new Bag();for(const[R,d,y,c]of[[1,.07,0,'#ffffff'],[.8,.02,.07,'#e2ffd0']]){const g=new T.ExtrudeGeometry(s(R,.24),{depth:d,bevelEnabled:false,curveSegments:14});g.rotateX(-PI/2);g.translate(0,y,0);b.add(g,c)}return b.geo()};
const curl=()=>{const b=new Bag(),P=[[0,0,0],[.03,.4,0],[0,.8,0]];for(let i=0;i<=9;i++){const a=PI-i*.62,r=.2-.017*i;P.push([.2+Math.cos(a)*r,.92+Math.sin(a)*r,0])}b.tube(P,t=>.034*(1-.55*t),'#fff',20,5);for(const[y,s]of[[.3,1],[.52,-1]])b.ball(.09*s+.02,y,0,[.1,.035,.045],'#fff',{n:8,rz:.6*s});return b.geo()};
const mush=(b,x,y,z,s,cap,dot='#fff')=>{b.at(mat4(x,y,z,0,x,0,s));b.lathe([[.001,-.1],[.17,-.08],[.12,.4],[.14,.75]],'#fff4e0',null,14,3);b.lathe([[.12,.68],[.62,.62],[.7,.74],[.5,1.06],[.2,1.22],[.001,1.25]],cap,null,20,3);for(let i=0;i<8;i++){const a=i*2.4,R=[.55,.36,.18][i%3],Y=[.95,1.13,1.21][i%3];b.ball(Math.cos(a)*R,Y,Math.sin(a)*R,[.1,.05,.1],dot,{n:8})}b.at()};
const planks=(b,x0,y,z0,w,n,cs,len=.44)=>{for(let i=0;i<n;i++)b.box(x0+Math.sin(i*2.1)*.025,y+Math.sin(i*1.7)*.006,z0-i*(len+.03),w+Math.sin(i*3.3)*.06,.1,len,cs[i%cs.length],{r:.03})};

function pond(G,A){const r=rnd(21),b=new Bag();
  for(const[x,z,a,h,c]of[[-70,-150,46,26,'#bfe9ee'],[10,-160,60,20,'#c8eef0'],[80,-150,44,30,'#bfe9ee'],[-36,-104,30,13,'#a4e6cc'],[30,-110,36,15,'#a9e8d0'],[74,-98,24,17,'#a4e6cc'],[-76,-92,26,17,'#98e0bc'],[-14,-78,22,7.5,'#8fe0a6'],[24,-76,22,8.5,'#97e3ac'],[52,-72,18,10,'#8fe0a6'],[-46,-72,20,10,'#88dc9e']])b.ball(x,-1,z,[a,h,12],c,{n:30});
  for(let i=0;i<13;i++){const x=(i-6)*8+r()*4;b.ball(x,.9+r(),-58-r()*8,[4+r()*2,3+r()*2,3],['#7fd88e','#8fe0a0','#a4e8a0'][i%3],{n:14})}
  const N=noise(64,3),far=x=>-27-2.5*Math.sin(x*.09+1)+Math.pow(Math.abs(x)/16,2)*2.2;
  G.add(bank((x,z)=>{const e=far(x)-z;return e<0?-.6:Math.min(1.5,e*.5)+Math.max(0,e-3)*.05+(N(x*.3,z*.3)-.5)*.3},-62,62,-13,-66,80,36,{sand:'#ffe9b8',sand2:'#f2c98f',dark:'#4cc05a',grass:'#7fe063',light:'#b6f27e'}));
  const L=[];for(let i=0;i<40;i++){const x=(i/39-.5)*88+r()*1.6,z=far(x)-4.2-r()*13;if(Math.abs(x+6.5)<4&&z>-38)continue;L.push([x,1.3+(-z-32)*.03,z,4+r()*3.2,r()*6])}forest(G,L,['#ff9fd0','#ffc1e2','#7fe0b0','#c3a0ff','#ffe070','#8be27a','#ffb08a'],4);
  mush(b,-14,.9,-31,3.4,'#ff7aa8','#fff');mush(b,-17.4,.9,-29.5,2,'#ffa04d','#fff3c0');mush(b,12.5,.9,-31.5,4.2,'#6a8cff','#ffe66b');mush(b,16.5,.9,-29.8,2.3,'#ff7aa8','#fff');mush(b,-4.8,.3,-7.5,.72,'#ffb03c','#fff');
  // しましまの はし
  b.at(mat4(-6.8,0,-26.5,0,.32,0));const arc=t=>[(t-.5)*9.5,1.7*Math.sin(t*PI)+.35,0];for(let i=0;i<19;i++){const p=arc((i+.5)/19),q=arc((i+1)/19);b.box(p[0],p[1],0,.5,.14,1.9,i&1?'#fff':'#ff8fb8',{rz:Math.atan2(q[1]-p[1],q[0]-p[0]),r:.03})}for(const s of[.9,-.9]){b.tube([0,.25,.5,.75,1].map(t=>{const p=arc(t);return[p[0],p[1]+.95,s]}),.09,'#ffd84d',20,8);for(let i=0;i<=6;i++){const p=arc(i/6);b.cyl(p[0],p[1]+.45,s,.08,.08,1.05,'#fff',{n:8});b.ball(p[0],p[1]+1.1,s,.17,i&1?'#7fd0ff':'#ff7aa8',{n:10})}}b.at();
  // さんばし
  planks(b,0,.45,1.9,2.5,10,['#ffcb86','#ffbd70','#ffd79c']);for(const s of[1,-1])for(const z of[-2.4,-.2]){b.cyl(s*1.24,.25,z,.1,.11,1.25,'#f0a868',{n:12});b.ball(s*1.24,.93,z,.135,s>0?'#ff7aa8':'#6fd0ff',{n:14})}b.box(0,.33,-2.45,2.5,.14,.1,'#e8985a');
  G.add(b.mesh(.028));
  const R=[];for(let i=0;i<40;i++){const x=(i/39-.5)*66,z=far(x)+.5*r();R.push([x+r(),-.1,z,1.5+r()*1.2,r()*.8-.4+(r()<.5?PI:0)])}for(let i=0;i<26;i++){const s=i&1?1:-1,z=-3-r()*9;R.push([s*(2.7+Math.max(0,-z*.36)+r()*2.4),-.1,z,.75+r()*.65,r()*.8-.4+(r()<.5?PI:0)])}G.add(many(curl(),R,()=>['#46cf86','#6fe07a','#35bfa0','#a4ea6a'][r()*4|0],.014,{sway:1}));
  const pads=[];for(let t=0;pads.length<58&&t<4000;t++){const cl=t%7,s=cl&1?1:-1,cz=-5.2-cl*2.9,cx=s*(1.7+Math.abs(cz)*.36),x=cx+(r()-.5)*4.4,z=cz+(r()-.5)*2.8,Q=.26+r()*.36+(cl>3?.2:0);if(lane(x,z)||pads.some(p=>Math.hypot(p[0]-x,p[2]-z)<(p[3]+Q)*.95))continue;pads.push([x,.01,z,Q,r()*6])}G.add(many(pad(),pads,()=>['#5fd67a','#7fe26a','#48c98e','#a2ec7a'][r()*4|0],.016));
  G.add(many(lotus(),pads.filter((_,i)=>i%4===0).map(p=>[p[0]+.04,.07,p[2],1.1+p[3]*2.4,p[4]]),(l,i)=>['#ff8fc4','#ffd84d','#c9a0ff','#ff9f8a'][i%4],.012));
  isle(G,A,-13,17,-62,5,3,{house:1});isle(G,A,17,23,-78,4.4,8,{grass:'#8fe8c0'});isle(G,A,4,13.5,-92,3,5);
  for(let i=0;i<3;i++){const g=flyer(['#ff9fd0','#7fd8ff','#ffe070'][i]);G.add(g);A.fly.push({g,p:i*2.1,c:V([-2.1,2.4,-.6][i],[1.1,1.5,2.1][i],[-7,-9.5,-15][i]),R:1.1,s:.5+i*.12,k:.72})}
}
function river(G,A){const r=rnd(33),b=new Bag(),CK=['#ffb3c6','#ffd3a0','#fff0b0','#b6ecd0','#a8d8ff','#cbb6ff'];
  // かさなった ケーキのような がけ
  const cake=(x,z,R,h,k,y0=-1)=>{const n=Math.max(3,Math.round(h/3.4));let y=y0;for(let i=0;i<n;i++){const H=h/n,q=R*(1-.42*i/n)*(1+.07*Math.sin(i*2.3+x));b.lathe([[.001,0],[q*.96,0],[q,H*.25],[q,H*.75],[q*.95,H],[.001,H*1.02]],CK[(i+k)%6],mat4(x,y,z,0,0,0,1,1,.8),20,2);y+=H}b.lathe([[.001,-.4],[R*.62,-.5],[R*.66,.2],[R*.4,.9],[.001,1.1]],'#8fe8b8',mat4(x,y,z,0,0,0,1,1,.8),18,2)};
  for(const a of[[-34,-96,15,34,0],[-58,-88,13,24,2],[36,-100,16,38,3],[60,-90,13,26,5],[-15,-112,11,22,4],[20,-116,12,25,1],[-23,-66,7,13,1],[25,-64,7.5,15,4],[-40,-60,8,15,3],[43,-60,8,13,0]])cake(...a);
  const N=noise(64,8),far=x=>-24-2*Math.sin(x*.13)+Math.pow(Math.abs(x)/26,2)*3;const H=(x,z)=>{const e=far(x)-z;return e<0?-.7:Math.min(1.45,e*.5)+Math.max(0,e-3)*(.05+.18*smooth(7,26,Math.abs(x-3)))+(N(x*.3,z*.3)-.5)*.5*smooth(1,5,e)};
  G.add(bank(H,-80,80,-14,-84,96,44,{sand:'#fff0d8',sand2:'#e8c8e0',dark:'#3fbfa4',grass:'#7be8bd',light:'#b8f7d8'}));
  const L=[];for(let i=0;i<60;i++){const x=(r()-.5)*100,z=far(x)-3.8-Math.pow(r(),1.3)*30;if(Math.abs(x-3)<6||L.some(l=>Math.hypot(l[0]-x,l[2]-z)<2.6))continue;L.push([x,H(x,z)-.2,z,4.2+r()*3.6,r()*6])}G.add(many(coneTree(),L,()=>['#8f9bff','#6fd0e8','#c39aff','#ff9fd0','#7fe0c0'][r()*5|0],.045));
  // うかぶ しまから おちる たき
  isle(G,A,3,19,-52,7.4,2,{grass:'#7be8bd',rock:'#b9a4f0',rock2:'#8f86e0',trees:[[-.5,.1,.62,'#c39aff'],[.52,-.1,.72,'#ff9fd0']]}).userData.still=1;
  A.fall=tex(canvas(128,512,g=>{const q=rnd(3);g.fillStyle='#bfeeff';g.fillRect(0,0,128,512);for(let i=0;i<34;i++){g.fillStyle=['#ffffff','#8fd8ff','#e8fbff'][i%3];const x=q()*128,y=q()*512,h=90+q()*150,w=4+q()*9;for(const d of[0,-512]){g.beginPath();g.ellipse(x,y+d+h/2,w/2,h/2,0,0,7);g.fill()}}}),{rep:[1,1]});const fg=new T.PlaneGeometry(4.4,20,10,14),fp=fg.attributes.position;for(let i=0;i<fp.count;i++){const y=fp.getY(i)/20+.5,x=fp.getX(i);fp.setX(i,x*(1.2-.45*y));fp.setZ(i,(1-y)*1.6-x*x*.12+Math.sin(y*PI)*.6)}const fl=new T.Mesh(fg,new T.MeshBasicMaterial({map:A.fall,side:T.DoubleSide,fog:false}));fl.position.set(3,10,-44.6);G.add(fl);
  const mb=new Bag();for(let i=0;i<13;i++)mb.ball((i-6)*.62,.2+(i%3)*.3,(i%2)*.7,.7+(i%4)*.16,'#fff',{n:12});A.mist=mb.mesh(0,{rim:0,glow:.55});A.mist.position.set(3,.7,-42.6);G.add(A.mist);
  // にじ
  {const q=new Bag();['#ff7a8a','#ffb04d','#fff07a','#7fe08a','#7fc8ff','#b99aff'].forEach((c,i)=>q.add(new T.RingGeometry(43-i*1.7,44.7-i*1.7,64,1,0,PI),c));const m=q.mesh(0,{glow:1,rim:0,alpha:1});m.position.set(-8,-3,-124);m.traverse(o=>{if(o.isMesh)o.material.side=T.DoubleSide});G.add(m)}
  // まるい石と あわ
  const ro=[[-3.7,-6.4,.8],[-4.6,-8.9,1.2],[3.2,-7.2,.6],[4.7,-9.6,1.3],[6,-13.5,1.3],[-6.3,-14.5,1.6],[-5.2,-18.5,1],[6.7,-19,1.5],[-8.8,-20,1.7],[9.8,-16,1.6],[-2.7,-4.2,.4],[2.7,-4.4,.36]],SC=['#ffc6d8','#c9c0ff','#b8e6ff','#fff0c0','#c4f2d8'];
  const sg=new T.SphereGeometry(1,20,14);G.add(many(sg,ro.map(([x,z,s])=>[x,.06*s,z,[s,s*.72,s*.86],r()*6]),(l,i)=>SC[i%5],.022,{gloss:.4}));b.add(sg.clone().scale(.3,.2,.3),'#8fe8b8',mat4(-4.6,.86,-8.9)).ball(4.7,.92,-9.6,[.5,.16,.4],'#8fe8b8');
  const Fg=new T.RingGeometry(1.06,1.2,40);Fg.rotateX(-PI/2);A.foam=many(Fg,ro.map(([x,z,s])=>[x+.08*s,.05,z,[s*1.02,1,s*.9]]),0,0,{glow:1,rim:0,side:T.DoubleSide});G.add(A.foam);
  // すいしょう
  const cr=()=>{const q=new Bag();for(const[x,z,h,R,t]of[[0,0,1.5,.22,0],[.27,.06,.95,.16,-.32],[-.26,.05,1.05,.17,.3],[.08,.24,.62,.12,-.1]]){q.at(mat4(x,0,z,z,0,t));q.add(new T.CylinderGeometry(R,R*.82,h,6),'#fff',mat4(0,h/2,0)).add(new T.ConeGeometry(R,R*1.7,6),'#fff',mat4(0,h+R*.84,0))}q.at();return q.geo()};
  const K=[[-7.2,-9,1.5],[8.2,-11.5,1.7],[-9.5,-15,2.1],[-3.6,-4.6,.42],[3.9,-5.1,.5],[11.5,-20,2.6],[-12.5,-22,2.6]];for(let i=0;i<16;i++){const x=(r()-.5)*66;if(Math.abs(x-3)>5)K.push([x,far(x)-1.2-r()*3,1.3+r()*1.8])}G.add(many(cr(),K.map(([x,z,s])=>[x,z<-23?.4:-.15,z,s,r()*6]),(l,i)=>['#8fe8ff','#ff9fe0','#b9a0ff','#a0ffd8'][i%4],.02,{gloss:.6,rim:.6}));
  // 手前の かわら
  G.add(bank((x,z)=>.42-smooth(-1.2,-3,z)*.8+(N(x*.9+5,z*.9)-.5)*.1+Math.max(0,Math.abs(x)-2)*.05,-9,9,1.6,-3.6,40,24,{sand:'#fff0d8',sand2:'#f3d3df',dark:'#fff0d8',grass:'#fff6e6',light:'#ffe3d0'},4));
  const pb=[];for(let i=0;i<90;i++){const z=.2-r()*2.9,x=(r()-.5)*(4+Math.abs(z)*2.2),s=.05+r()*r()*.15;pb.push([x,.44-smooth(-1.2,-3,z)*.8,z,[s,s*.6,s*.85],r()*6])}G.add(many(new T.SphereGeometry(1,12,8),pb,(l,i)=>SC[i%5],.007));
  G.add(b.mesh(.045));for(let i=0;i<2;i++){const g=flyer(['#c39aff','#7fe0c0'][i]);G.add(g);A.fly.push({g,p:i*2.6,c:V([-2.4,2.6][i],[1.7,2.3][i],[-10,-14][i]),R:1.5,s:.5+i*.1,k:.9})}
}
function sea(G,A){const r=rnd(44),b=new Bag();
  // 水平線の くものおか
  const cl=new Bag();for(const[x,z,s]of[[-120,-250,30],[-70,-262,22],[-20,-275,17],[38,-270,20],[96,-255,28],[150,-250,30]])for(let i=0;i<7;i++){const t=i/6*2-1;cl.ball(x+t*s*1.15,s*.18*(1-t*t)+r()*3,z+r()*6,s*(.42+.36*(1-t*t)),['#ffffff','#fff0f8','#eaf4ff'][i%3],{n:16})}G.add(cl.mesh(0,{rim:.1}));
  // うずまき貝の とうだい
  G.add(bank((x,z)=>{const d=Math.hypot((x-11)/7.5,(z+46)/6);return 3.6*Math.pow(clamp(1-d*d),.75)-.4},2,20,-39,-53,30,22,{sand:'#fff0c8',sand2:'#ffd9a0',dark:'#46c9a0',grass:'#7feab0',light:'#b8f8cf'},4));
  b.at(mat4(11,3,-46,0,0,.04));for(let i=0;i<11;i++){const t=i/11,q=1.62*(1-t*.8);b.torus(Math.sin(i*1.1)*.05,.5+i*.62-i*i*.011,0,q*.62,q*.46,i&1?'#fff':'#ff8fb8',{rx:PI/2-.13,n:22,rs:10})}b.lathe([[.001,1.1],[.12,.5],[.3,0],[.001,-.1]],'#ffd84d',mat4(0,6.3,0),12,2);b.ball(0,7.5,0,.24,'#fff6a8',{n:12});b.ball(-.1,1.15,1.62,[.42,.62,.2],'#6a5ad0',{n:14});for(const[y,s]of[[3.05,.3],[4.6,.2]])b.ball(-.1,y,1.62-y*.19,[s,s,.16],'#ffe66b',{n:12});b.at();
  for(const[x,z,h,c]of[[6.4,-44.6,2.6,'#ff9f8a'],[15.6,-45,3.1,'#ffb0d8'],[14.2,-42.8,1.9,'#ffd06b']])for(let i=0;i<5;i++){const a=(i-2)*.42;b.tube([[x,.9,z],[x+Math.sin(a)*h*.4,.9+h*.5,z],[x+Math.sin(a)*h*.75+.1,1+h*Math.cos(a)*.95,z]],t=>.17*(1-.35*t),c,8,7)}
  // さんごの アーチ
  const AR=[[-17,-1,-44],[-16.6,4,-44],[-13.6,7.4,-43.6],[-9.8,6.6,-43],[-8,2.6,-43],[-8.2,-1,-43]];b.tube(AR,t=>1.15-.35*Math.sin(t*PI),'#ff9ab0',34,12);for(let i=0;i<15;i++){const t=i/14,p=new T.CatmullRomCurve3(AR.map(p=>V(...p))).getPoint(.08+t*.84);b.ball(p.x+Math.sin(i*2.4)*.8,p.y+Math.cos(i*2.4)*.7,p.z+.55,.3+.1*(i%3),['#ffd0dc','#ff7a98','#fff0c8'][i%3],{n:10})}for(const[x,y]of[[-15,6.6],[-11.6,7.6],[-17,3.2]])b.tube([[x,y,-43.8],[x-.5,y+1.3,-43.6],[x-.2,y+2.1,-43.6]],t=>.3*(1-.4*t),'#ff9ab0',8,8),b.tube([[x-.4,y+1,-43.7],[x-1.2,y+1.7,-43.5]],t=>.22*(1-.3*t),'#ff9ab0',6,8);
  isle(G,A,-6,24,-92,7,3,{grass:'#8fe8c0',house:1});isle(G,A,24,19,-84,4.6,8);isle(G,A,-27,15,-76,3.8,6,{grass:'#ffd0e4',trees:[[-.3,0,.9,'#7fd8ff'],[.35,.1,.7,'#fff'] ]});
  // 紙の ふねと 気球の ふね
  for(const[x,z,s,c,k]of[[-14,-60,1.7,'#ffffff',0],[-30,-92,2.3,'#ffe28a',0],[3.5,-84,2.2,'#ff9fb8',1]]){const q=new Bag();if(!k){const P=(pts,d,cc,M)=>{const h=new T.Shape(pts.map(p=>new T.Vector2(...p)));const g=new T.ExtrudeGeometry(h,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);q.add(g,cc,M)};P([[-1.1,0],[1.1,0],[1.9,.95],[.7,.62],[-.7,.62],[-1.9,.95]],.62,c);P([[-.72,.5],[.72,.5],[0,1.75]],.4,c);P([[-1.32,.22],[1.32,.22],[1.45,.4],[-1.45,.4]],.64,'#ff7aa8')}else{q.lathe([[.001,-.1],[.9,-.05],[1.2,.55],[1.05,.6],[.001,.5]],'#ffcf8a',null,18,2);q.add(new T.SphereGeometry(1.5,24,16),(X,Y,Z)=>Math.floor((Math.atan2(Z,X)+PI)/(2*PI)*10)&1?c:'#fff',mat4(0,3.5,0));for(const e of[1,-1])q.tube([[.9*e,.5,0],[1.2*e,2.6,0]],.04,'#fff',3,5)}const g=q.mesh(.03);g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.y=r()-.5;G.add(g);A.boats.push(g)}
  // ほしの石
  const st=()=>{const s=new T.Shape(new T.CatmullRomCurve3(Array.from({length:10},(_,i)=>{const a=PI/2+i*PI/5,q=i&1?.4:.8;return V(Math.cos(a)*q,Math.sin(a)*q,0)}),true,'catmullrom',.6).getPoints(50).map(v=>new T.Vector2(v.x,v.y))),g=new T.ExtrudeGeometry(s,{depth:.22,bevelEnabled:true,bevelThickness:.16,bevelSize:.14,bevelSegments:4,curveSegments:4});g.translate(0,0,-.11);return g};
  const TT=[];for(let i=0;i<26;i++){const s=i&1?1:-1,k=i/2|0,z=-1.6-(k%6)*1.02;TT.push([s*(2.4+(k%6)*.36+(k/6|0)*1.3+r()*.3),-.02+(k/6|0)*.08+r()*.18,z,.62+r()*.16,r()*6,-1.15+(r()-.5)*.7,r()*6])}G.add(many(st(),TT,(l,i)=>['#ffb0cc','#ffe08a','#a8dcff','#c9b8ff','#b0f0d0'][i*3%5],.014));
  // さんばし
  planks(b,0,.45,1.9,2.9,10,['#ffffff','#ffd0e0','#ffffff','#c8ecff']);for(const s of[1,-1])for(const z of[-2.4,-.2]){b.cyl(s*1.42,.2,z,.12,.13,1.3,'#fff6ea',{n:12});b.torus(s*1.42,.45,z,.125,.035,'#ff8fb8',{rx:PI/2,n:16});b.ball(s*1.42,.93,z,[.17,.14,.17],'#ffd84d',{n:14})}b.box(0,.33,-2.45,2.9,.14,.1,'#ffb0cc');G.add(b.mesh(.03));
  for(let i=0;i<5;i++){const g=flyer(['#ffffff','#ffd0e4','#c8ecff'][i%3]);G.add(g);A.fly.push({g,p:i*1.3,c:V(-3+i*2.4,5.2+i*.8,-22-i*4),R:4.5+i*1.8,s:.3,k:2.1})}
}
export const LOOK=[
 {make:pond,sky:{top:'#38a4ff',mid:'#8fdcff',hor:'#fff4cf',sunC:'#fff0a0'},sun:[-.42,.6,-.68],lit:[-.45,.8,.5],sh:'#9fa6ea',li:'#fffdf2',fog:['#e4f7f2',.0052],water:{A:0,flow:[.05,0],near:'#7ff0d4',mid:'#3fd6cf',far:'#33b4dc',line:'#e6fff2',refl:'#4fc98e',rz:[27,8],net:.4,streak:.7},shadow:.5,shC:'#0d5f86'},
 {make:river,sky:{top:'#5a8cff',mid:'#9fd4ff',hor:'#ffe6f2',sunC:'#fff6c8'},sun:[.5,.62,-.6],lit:[.45,.8,.5],sh:'#a69cf0',li:'#ffffff',fog:['#f2e8fb',.0050],water:{A:.035,flow:[1.15,.12],near:'#8ff2f0',mid:'#4fd2f2',far:'#5cb0f8',line:'#ffffff',refl:'#6fd6c0',rz:[24,6],net:.4,streak:.95},shadow:.48,shC:'#1b4fa0'},
 {make:sea,sky:{top:'#1f8cff',mid:'#74ccff',hor:'#e2fbff',sunC:'#fff2a8'},sun:[-.4,.66,-.6],lit:[-.45,.8,.5],sh:'#a2aef2',li:'#ffffff',fog:['#dff6ff',.0028],water:{A:.17,flow:[.12,.1],near:'#6ff0e0',mid:'#26c4ea',far:'#1f8cec',line:'#f0ffff',refl:'#8fe0ff',rz:[400,1],net:.4,streak:.8},shadow:.46,shC:'#0b3f92'}];
export class World{
  constructor(scene,sky,water){Object.assign(this,{scene,sky,water});scene.add(sky.mesh,water.mesh);this.cache=[]}
  light(){const L=this.L;setLight({sun:L.lit,sh:L.sh,li:L.li,fog:L.fog[0],fogD:L.fog[1]})}
  set(i){if(this.i===i)return;const L=LOOK[i];this.cache.forEach(p=>p&&(p.G.visible=false));
    if(!this.cache[i]){const G=new T.Group(),A={isle:[],fly:[],boats:[]};L.make(G,A);this.scene.add(G);this.cache[i]={G,A}}
    this.i=i;this.L=L;this.A=this.cache[i].A;this.cache[i].G.visible=true;const s=this.sky.u,w=this.water.u,sun=V(...L.sun).normalize();for(const k of['top','mid','hor','sunC'])s[k].value.set(L.sky[k]);s.sun.value.copy(sun);
    const W=L.water;for(const k of['near','mid','far','line','refl'])w[k].value.set(W[k]);for(const k of['A','net','streak'])w[k].value=W[k];w.flow.value.set(...W.flow);w.rz.value.set(...W.rz);w.sun.value.copy(sun);w.sunC.value.set(L.sky.sunC);w.fogC.value.set(L.fog[0]);w.fogD.value=L.fog[1]}
  step(dt,t){const A=this.A;this.sky.step(dt);if(A.fall)A.fall.offset.y+=dt*.5;if(A.mist)A.mist.scale.setScalar(1+.07*Math.sin(t*3.1));if(A.foam)A.foam.scale.y=1,A.foam.children[0].material.uniforms.glo.value=.8+.2*Math.sin(t*3);
    for(const i of A.isle)if(!i.g.userData.still)i.g.position.y=i.y+Math.sin(t*.6+i.p)*i.s;
    A.boats.forEach((b,i)=>{b.position.x+=dt*.22*(i&1?1:-1);b.position.y=Math.sin(t+i)*.08;b.rotation.z=Math.sin(t*.8+i)*.05});
    for(const f of A.fly){const q=t*f.s+f.p,p=f.g.position,x=f.c.x+Math.cos(q)*f.R+Math.sin(q*3.1)*.2,z=f.c.z+Math.sin(q)*f.R*.8;f.g.rotation.y=Math.atan2(-(x-p.x),-(z-p.z));p.set(x,f.c.y+Math.sin(q*2.3)*.18*f.k,z);f.g.scale.setScalar(f.k);f.g.w.forEach(([w,s])=>{w.rotation.z=s*(Math.sin(t*(f.k>1.5?9:19)+f.p)*.7+.15)})}}
}
