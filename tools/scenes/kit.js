import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
// Building blocks for animated scenes: set, light, camera, hands and props. One unit is 10 cm.
const C=window.CONFIG,lum=h=>{const c=new T.Color(h);return .2126*c.r+.7152*c.g+.0722*c.b},sat=h=>{const o={};new T.Color(h).getHSL(o,T.SRGBColorSpace);return o.s*(1-Math.abs(2*o.l-1))};
const p=C.palette,[DARK,LIGHT]=lum(p.ink)<lum(p.bg)?[p.ink,p.bg]:[p.bg,p.ink];
const blend=(a,b,k)=>{const f=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=f(a),y=f(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};
/** The one strong colour: the accent, unless it is a near-black or near-white. */
const RED=sat(p.accent)>.2?p.accent:p.second,ON_RED=lum(RED)>.3?'#121212':'#ffffff',INK=blend(DARK,'#000000',.3),PAPER=blend(LIGHT,'#ffffff',.5);
const LED='#ff3408',glow=new T.Color(LED);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},eo=(a,b,x)=>1-Math.pow(1-cl((x-a)/(b-a)),3),V=(x,y,z)=>new T.Vector3(x,y,z);
const hash=n=>{const s=Math.sin(n*127.1+3.7)*43758.5453;return s-Math.floor(s)};
for(const[n,u]of[['Hand','/fonts/caveat'],['Display','/fonts/'+C.display],['Fallback','/fonts/fallback']])await new FontFace(n,`url(${u})`).load().then(f=>document.fonts.add(f));
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;
const env=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
const M=(c,r=.7,m=0,x={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...x});
const mesh=(g,m,p,parent)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;if(p)o.position.set(...p);parent?.add(o);return o};
const box=(w,h,d,r,m,p,par)=>mesh(new RoundedBoxGeometry(w,h,d,5,r),m,p,par);
const cyl=(r1,r2,h,m,p,par,n=40)=>mesh(new T.CylinderGeometry(r1,r2,h,n),m,p,par);
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const o={t,g,w,h,draw:(...a)=>{g.clearRect(0,0,w,h);draw(g,...a);t.needsUpdate=true}};return o}
// ---------- stage
function stage(o={}){const s=new T.Scene();s.background=new T.Color(o.bg??blend(DARK,LIGHT,.19));s.fog=new T.Fog(o.bg??blend(DARK,LIGHT,.19),9,22);s.environment=env;s.environmentIntensity=o.env??.33;
 mesh(new T.PlaneGeometry(60,60),M(o.desk??blend(DARK,LIGHT,.74),.85),[0,0,0],s).rotation.x=-Math.PI/2;
 const wall=mesh(new T.PlaneGeometry(60,30),M(o.wall??blend(DARK,LIGHT,.39),.95),[0,10,o.wz??-6],s);
 const k=new T.SpotLight(0xfff3e4,o.key??210,40,.52,.85,1.7);k.position.set(...(o.kp??[-5,7.5,4]));k.target.position.set(...(o.kt??[0,.4,0]));k.castShadow=true;k.shadow.mapSize.set(2048,2048);k.shadow.radius=5;k.shadow.bias=-.0004;k.shadow.normalBias=.012;k.shadow.camera.near=2;k.shadow.camera.far=22;s.add(k,k.target);
 const rim=new T.SpotLight(0xcfe0ff,o.rim??60,40,.7,1,1.7);rim.position.set(6,5,-4);rim.target.position.set(0,.5,0);s.add(rim,rim.target);
 // slow bar whose shadow crosses the set
 const bar=mesh(new T.BoxGeometry(.5,9,.1),M(INK),[0,0,0],s);bar.visible=o.bar!==false;s.userData={bar,k};bar.material.colorWrite=false;bar.material.depthWrite=false;
 // dust
 const n=90,p=new Float32Array(n*3);const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(p,3));const dust=new T.Points(dg,new T.PointsMaterial({color:0xfff4e6,size:.018,transparent:true,opacity:.5,depthWrite:false}));dust.frustumCulled=false;s.add(dust);
 s.userData.tick=t=>{for(let i=0;i<n;i++){p[i*3]=(hash(i)*7-3.5)+Math.sin(t*.3+i)*.15+t*.05;p[i*3+1]=(hash(i+99)*4+t*.06*(.5+hash(i+7)))%4;p[i*3+2]=hash(i+55)*6-2.5}dg.attributes.position.needsUpdate=true;bar.position.set(-3.6+t*.22,5.4,2.4);bar.rotation.z=.35};
 return s}
const cam=()=>new T.PerspectiveCamera(30,9/16,.05,60);
const look=(c,p,q,fov)=>{c.position.set(...p);if(fov){c.fov=fov;c.updateProjectionMatrix()}c.lookAt(...q)};
const lerp3=(a,c,k)=>a.map((x,i)=>mix(x,c[i],k));
// ---------- hand
const gl=new GLTFLoader();const F=['index-finger','middle-finger','ring-finger','pinky-finger'],PH=['phalanx-proximal','phalanx-intermediate','phalanx-distal'];
async function hand(o={}){const g=(await gl.loadAsync(`/scenes/assets/hand-${o.left?'left':'right'}.glb`)).scene;const G=new T.Group(),I=new T.Group();G.add(I);I.add(g);I.scale.setScalar(10);
 g.updateMatrixWorld(true);const by=n=>g.getObjectByName(n),wr=by('wrist');const bones={};
 const chain=(names)=>{for(let i=names.length-1;i>0;i--)by(names[i-1]).attach(by(names[i]));wr.attach(by(names[0]))};
 G.updateMatrixWorld(true);
 for(const f of F)chain([f+'-metacarpal',...PH.map(p=>f+'-'+p),f+'-tip']);chain(['thumb-metacarpal','thumb-phalanx-proximal','thumb-phalanx-distal','thumb-tip']);
 g.traverse(n=>{if(n.isBone||n.name.match(/phalanx|metacarpal|wrist|tip/))bones[n.name]={n,q:n.quaternion.clone()};if(n.isSkinnedMesh){n.material=o.mat??M(0xe9e2d6,.62);n.castShadow=n.receiveShadow=true;n.frustumCulled=false}});
 const m=new T.Matrix4().makeBasis(V(0,o.left?1:1,0),V(0,0,1),V(1,0,0));I.quaternion.setFromRotationMatrix(m);
 const sl=mesh(new T.CylinderGeometry(.34,.5,3.4,40,1,false),M(0x1b1b1d,.95),[(o.left?-1:1)*.09,.38,2.3],G);sl.rotation.x=Math.PI/2;sl.scale.set(1.12,1,.92);
 const cuff=mesh(new T.TorusGeometry(.335,.045,16,48),M(0x1b1b1d,.95),[(o.left?-1:1)*.09,.38,.62],G);cuff.scale.set(1.12,.92,1);
 const E=new T.Euler();G.pose=p=>{for(const[i,f]of F.entries()){const a=p[f.split('-')[0]]??[10,12,8];PH.forEach((ph,j)=>{const B=bones[f+'-'+ph];E.set(-a[j]*Math.PI/180,0,j?0:(a[3]??0)*Math.PI/180);B.n.quaternion.copy(B.q).multiply(new T.Quaternion().setFromEuler(E))})}
  (p.thumb??[]).forEach((a,j)=>{const B=bones[['thumb-metacarpal','thumb-phalanx-proximal','thumb-phalanx-distal'][j]];E.set(...a.map(x=>x*Math.PI/180));B.n.quaternion.copy(B.q).multiply(new T.Quaternion().setFromEuler(E))})};
 G.tip=(n,v=V(0,0,0))=>{G.updateWorldMatrix(true,true);return bones[n].n.getWorldPosition(v)};return G}
const POINT={index:[8,14,8],middle:[62,78,40],ring:[70,82,42],pinky:[72,80,42],thumb:[[0,0,0],[-18,0,0],[-22,0,0]]};
// Solved so thumb, index and middle fingertips meet the pen.
const GRIP=[0.665, 0.297, 0.297, 0.36, 0.926, -0.497, 27.077, 75, 22.816, 40.281, 80, 18.022, -17.857, 10.372, -1.395, -17.576, -35.731];
// ---------- props
function pen(){const g=new T.Group();const bl=M(INK,.32,.1),red=M(RED,.42);
 cyl(.052,.052,.95,bl,[0,.72,0],g);cyl(.052,.014,.2,bl,[0,.145,0],g);cyl(.013,.004,.05,M(0xb8b8b8,.3,.9),[0,.024,0],g);cyl(.0535,.0535,.05,red,[0,.29,0],g);cyl(.056,.056,.3,red,[0,1.33,0],g);mesh(new T.SphereGeometry(.056,24,12),red,[0,1.48,0],g).scale.y=.5;box(.022,.36,.03,.01,M(0xc9c9c9,.25,.9),[.066,1.24,0],g);return g}
function phone(){const g=new T.Group();box(.78,1.6,.085,.04,M(0x17171a,.35,.55),[0,0,0],g);const s=canvasTex(468,980,()=>{});const sc=mesh(new T.PlaneGeometry(.725,1.52),new T.MeshBasicMaterial({map:s.t,toneMapped:false}),[0,0,.0436],g);sc.castShadow=false;
 box(.3,.32,.03,.014,M(0x222226,.4,.4),[-.18,.58,-.05],g);for(const[x,y]of[[-.25,.65],[-.25,.51],[-.11,.58]]){const l=cyl(.05,.05,.03,M(0x0a0a0c,.08,.6),[x,y,-.066],g);l.rotation.x=Math.PI/2}g.screen=s;return g}
const alpha=(h,a)=>{const c=h.slice(1).match(/../g).map(x=>parseInt(x,16));return `rgba(${c},${a})`};
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
function keypad(g,{dots=0,hit=-1,glow=0}){g.fillStyle=PAPER;rr(g,0,0,468,980,54);g.fill();g.fillStyle='#121212';rr(g,170,26,128,30,15);g.fill();for(let i=0;i<4;i++){g.beginPath();g.arc(144+i*60,240,14,0,7);g.lineWidth=5;g.strokeStyle='#121212';g.stroke();if(i<dots){g.fillStyle=RED;g.fill()}}
 for(let i=0;i<12;i++){if(i===9||i===11)continue;const x=106+(i%3)*128,y=400+(i/3|0)*132;g.beginPath();g.arc(x,y,48,0,7);g.fillStyle=i===hit&&glow>0?alpha(RED,.25+.75*glow):'#d9d6cd';g.fill();g.fillStyle='#121212';g.beginPath();g.arc(x,y,7,0,7);g.fill()}}
function page(w=1.48,h=1.5){const c=canvasTex(1024,Math.round(1024*h/w),(g,txt,k=1,o={})=>{const H=c.h;g.fillStyle=PAPER;g.fillRect(0,0,1024,H);g.strokeStyle='rgba(20,20,20,.13)';g.lineWidth=3;for(let y=H*.2;y<H*.95;y+=H*.13){g.beginPath();g.moveTo(60,y);g.lineTo(964,y);g.stroke()}
  g.fillStyle=o.col??RED;g.font=`600 ${o.size??168}px Hand, Fallback`;const wd=g.measureText(txt).width;g.save();g.beginPath();g.rect(0,0,(1024-wd)/2+wd*k+(k>=1?40:2),H);g.clip();g.fillText(txt,(1024-wd)/2,H*(o.y??.58));g.restore()});
 const m=mesh(new T.BoxGeometry(w,.012,h),[0,0,1,0,0,0].map(i=>i?new T.MeshStandardMaterial({map:c.t,roughness:.9}):M(PAPER,.9)));m.tex=c;return m}
function folder(w=2.3,h=1.25){const g=new T.Group();const m=M(0x1a1a1c,.8);const p=box(w,h,.05,.02,m,[0,h/2,0],g);box(.55,.16,.05,.02,m,[-w/2+.45,h+.05,0],g);box(.62,.2,.012,.004,M(RED,.6),[-w/2+.62,h*.46,.03],g);const l=box(w,h*.9,.05,.02,m,[0,h*.42,-.42],g);l.rotation.x=.42;l.visible=false;return g}
function ccam(){const g=new T.Group();const w=M(0xf2f0ea,.4),k=M(0x141416,.35);const B=new T.Group();g.add(B);B.position.y=1.15;const c=cyl(.36,.36,1.15,w,[0,0,0],B);c.rotation.x=Math.PI/2;const f=cyl(.375,.375,.18,k,[0,0,.58],B);f.rotation.x=Math.PI/2;const l=mesh(new T.SphereGeometry(.25,40,24),M(0x050507,.05,.4),[0,0,.6],B);l.scale.z=.45;const r=mesh(new T.TorusGeometry(.25,.02,12,48),M(0x55555a,.3,.8),[0,0,.675],B);
 const led=mesh(new T.SphereGeometry(.036,20,14),new T.MeshStandardMaterial({color:0x300500,emissive:glow,emissiveIntensity:0}),[.0,.3,.665],B);const pl=new T.PointLight(glow,0,4,1.6);pl.position.set(0,.4,1);B.add(pl);cyl(.06,.06,.8,k,[0,.42,-.1],g);cyl(.42,.46,.09,k,[0,.045,-.1],g);g.head=B;g.led=v=>{led.material.emissiveIntensity=v*2.2;pl.intensity=v*2.2};return g}
function lips(){const g=new T.Group(),NU=64,NV=18;const mat=M(RED,.36,0,{side:T.DoubleSide});const mk=()=>{const geo=new T.PlaneGeometry(1,1,NU,NV);return mesh(geo,mat,[0,0,0],g)};const up=mk(),lo=mk();
 const slab=box(3.6,2.6,.5,.16,M(0xe8e3d9,.7),[0,0,-.36],g);const hole=mesh(new T.CircleGeometry(1,48),new T.MeshBasicMaterial({color:0x160403}),[0,0,-.085],g);const teeth=box(.86,.17,.05,.03,M(0xf7f3ea,.35),[0,0,-.06],g);teeth.castShadow=false;
 g.set=(o,w)=>{ // o: opening 0..1, w: width
  const HW=1.02*w;for(const[m,s]of[[up,1],[lo,-1]]){const p=m.geometry.attributes.position;for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const u=i/NU*2-1,v=j/NV,e=Math.pow(1-u*u,.62),bow=s>0?(.30+.07*Math.cos(u*7.2)*Math.exp(-u*u*5)-.05*Math.exp(-u*u*60)):.36;const inn=s*o*.34*Math.pow(1-u*u,.8),out=s*(bow*e+o*.24*e);const y=mix(out,inn,v),z=(.235*e)*Math.pow(Math.sin(Math.PI*mix(.06,.97,v)),.75)-.09+.05*e;p.setXYZ(j*(NU+1)+i,u*HW,y,z)}p.needsUpdate=true;m.geometry.computeVertexNormals()}
  hole.scale.set(HW*.9,Math.max(.01,o*.34),1);teeth.position.y=o*.34-.07;teeth.visible=o>.12;teeth.scale.x=w};g.set(.3,1);return g}
const mouth=t=>[cl(.42+.34*Math.sin(t*11)+.24*Math.sin(t*17.3+1),.02,1),.92+.1*Math.sin(t*7.1)];
function tile(){const c=canvasTex(256,320,(g,d,red)=>{g.fillStyle=red?RED:PAPER;g.fillRect(0,0,256,320);g.fillStyle=red?ON_RED:'#121212';g.font='700 230px Display, Fallback';g.textAlign='center';g.textBaseline='middle';g.fillText(d,128,172);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,158,256,5)});const g=new T.Group();box(.62,.78,.22,.05,M(PAPER,.6),[0,0,0],g);const f=mesh(new T.PlaneGeometry(.52,.66),new T.MeshStandardMaterial({map:c.t,roughness:.6}),[0,0,.112],g);f.castShadow=false;g.tex=c;return g}
// ---------- writing
const wr=(t,o={})=>{const sp=o.sp??1,x=((t*sp*.42)%1+1)%1;const lift=x>.93?Math.sin((x-.93)/.07*Math.PI):0;return{x:mix(-.5,.5,x>.93?1-(x-.93)/.07:x/.93),z:.05*Math.sin(t*21)+.03*Math.sin(t*33+1),y:.0+lift*.12+Math.max(0,Math.sin(t*5.2)-.93)*.5}};
const wsm=(t,sp)=>{let a=0;for(let i=-6;i<=6;i++)a+=wr(t+i*.07,{sp}).x;return a/13};
async function writer(){const g=new T.Group();const p=pen();const x=GRIP;const h=await hand();h.pose({index:x.slice(6,9),middle:x.slice(9,12),ring:[x[9]+8,x[10]+8,x[11]+4],pinky:[x[9]+12,x[10]+10,x[11]+4],thumb:[[x[12],x[13],x[14]],[x[15],0,0],[x[16],0,0]]});g.add(p,h);p.rotation.set(.5,0,-.42);h.position.set(x[0],x[1],x[2]);h.rotation.set(x[3],x[4],x[5],'YXZ');g.pen=p;g.hand=h;g.go=(t,o={})=>{const w=wr(t,o);g.position.set((o.x??0)+w.x,(o.y??0)+w.y,(o.z??0)+w.z);p.rotation.z=-.42+.02*Math.sin(t*21+.6);p.rotation.x=.5+.02*Math.sin(t*17);h.rotation.z=x[5]+.015*Math.sin(t*21)};return g}
// ---------- overlay
const OV={brackets(g,W,H,t,k=1){const m=W*.075,y0=H*.135,y1=H*.735,L=W*.09;g.strokeStyle=`rgba(255,255,255,${.92*k})`;g.lineWidth=W*.0065;g.beginPath();for(const[x,y,a,c]of[[m,y0,1,1],[W-m,y0,-1,1],[m,y1,1,-1],[W-m,y1,-1,-1]]){g.moveTo(x,y+c*L);g.lineTo(x,y);g.lineTo(x+a*L,y)}g.stroke();if(k>.5&&(t*1.2)%1<.62){g.fillStyle=LED;g.beginPath();g.arc(W-m-L*.55,y0+L*.55,W*.013,0,7);g.fill()}}};
export {T,RED,ON_RED,INK,PAPER,DARK,LIGHT,LED,cl,mix,ss,eo,V,hash,R,M,mesh,box,cyl,canvasTex,stage,cam,look,lerp3,hand,F,PH,POINT,pen,phone,alpha,rr,keypad,page,folder,ccam,lips,mouth,tile,wr,wsm,writer,OV,blend};
