import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import './style.css';

const $=id=>document.getElementById(id);
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;
renderer.outputEncoding=THREE.sRGBEncoding;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x7e929b);
scene.fog=new THREE.FogExp2(0x7e929b,.0038);
const cam=new THREE.PerspectiveCamera(60,1,.1,400);
function resize(){renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
scene.add(new THREE.HemisphereLight(0xdce4e6,0x40483f,1.05));
const sun=new THREE.DirectionalLight(0xffe1b6,1.65);sun.position.set(-35,75,42);sun.castShadow=true;
sun.shadow.mapSize.set(1536,1536);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;
sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;sun.shadow.bias=-.00025;scene.add(sun);
const fillLight=new THREE.DirectionalLight(0xa8bdc6,.35);fillLight.position.set(50,35,-55);scene.add(fillLight);

// ---- Disaster town (hidden truth the drone has to discover)
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=rng(21),real=new THREE.Group(),targets=[];scene.add(real);
const fractureLayer=new THREE.Group();fractureLayer.name='Ground_Fractures';real.add(fractureLayer);
const reg=(m,cls,id)=>{m.userData={cls,id};(cls==='fracture'?fractureLayer:real).add(m);targets.push(m);return m};
const makeTexture=(base,seed=1)=>{
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');
 ctx.fillStyle=base;ctx.fillRect(0,0,256,256);let v=seed|0;
 for(let i=0;i<11500;i++){v=(v*1664525+1013904223)|0;const x=(v>>>8)&255;v=(v*1664525+1013904223)|0;const y=(v>>>8)&255;const a=.025+((v>>>16)&31)/1000;const light=(v&1)?255:0;ctx.fillStyle=`rgba(${light},${light},${light},${a})`;ctx.fillRect(x,y,1+(v&3),1+(v&3));}
 const tex=new THREE.CanvasTexture(canvas);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;tex.encoding=THREE.sRGBEncoding;return tex;
};
const grassTex=makeTexture('#66745c',44);grassTex.repeat.set(8,8);
const asphaltTex=makeTexture('#343a3d',91);asphaltTex.repeat.set(3,1);
const concreteTex=makeTexture('#85837b',73);concreteTex.repeat.set(1.5,1.5);
const lam=c=>new THREE.MeshStandardMaterial({color:c,roughness:.92});
const groundMat=new THREE.MeshStandardMaterial({color:0xffffff,map:grassTex,roughness:1});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(120,120,64,64),groundMat);
ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;reg(ground,'ground');
const terrainPos=ground.geometry.attributes.position;
for(let i=0;i<terrainPos.count;i++){const x=terrainPos.getX(i),z=terrainPos.getY(i);
 terrainPos.setZ(i,Math.sin(x*.16)*.18+Math.cos(z*.13)*.16);}
ground.geometry.computeVertexNormals();
const boundary=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([
 new THREE.Vector3(-60,.12,-60),new THREE.Vector3(60,.12,-60),new THREE.Vector3(60,.12,60),new THREE.Vector3(-60,.12,60)
]),new THREE.LineBasicMaterial({color:0x8f9c91,transparent:true,opacity:.34}));real.add(boundary);
const roadMat=new THREE.MeshStandardMaterial({color:0xffffff,map:asphaltTex,roughness:1});
const rdA=new THREE.Mesh(new THREE.BoxGeometry(120,.09,5.8),roadMat);rdA.position.set(0,.045,-18);rdA.receiveShadow=true;reg(rdA,'road');
const rdB=new THREE.Mesh(new THREE.BoxGeometry(5.8,.09,120),roadMat);rdB.position.set(22,.045,0);rdB.receiveShadow=true;reg(rdB,'road');
const laneMat=new THREE.MeshStandardMaterial({color:0xb7b1a0,roughness:1});
for(let z=-55;z<56;z+=9){const dash=new THREE.Mesh(new THREE.BoxGeometry(.13,.025,3.7),laneMat);dash.position.set(22,.105,z);real.add(dash);}
for(let x=-55;x<56;x+=9){const dash=new THREE.Mesh(new THREE.BoxGeometry(3.7,.025,.13),laneMat);dash.position.set(x,.105,-18);real.add(dash);}
const edgeMat=new THREE.MeshStandardMaterial({color:0x777b78,roughness:1});
for(const x of [-2.72,2.72]){const e=new THREE.Mesh(new THREE.BoxGeometry(120,.12,.13),edgeMat);e.position.set(0,.07,-18+x);real.add(e);}
for(const z of [-2.72,2.72]){const e=new THREE.Mesh(new THREE.BoxGeometry(.13,.12,120),edgeMat);e.position.set(22+z,.07,0);real.add(e);}
const bld=[];
for(let i=0;i<600&&bld.length<30;i++){
  const w=6+R()*7,d=6+R()*7,x=(R()-.5)*96,z=(R()-.5)*96;
  if(Math.abs(x)>54-w/2||Math.abs(z)>54-d/2||Math.abs(z+18)<7+d/2||Math.abs(x-22)<7+w/2||Math.hypot(x+50,z-50)<12)continue;
  if(bld.some(b=>Math.abs(x-b.x)<(w+b.w)/2+4&&Math.abs(z-b.z)<(d+b.d)/2+4))continue;
  const r=R(),cls=r<.24?'intact':r<.59?'partial':'collapsed';
  const h=cls==='collapsed'?1.5+R()*2:8+R()*12;
  const shellMat=new THREE.MeshStandardMaterial({color:{intact:0x5d7487,partial:0x8a6a4f,collapsed:0x4a403a}[cls],map:concreteTex,roughness:.97});
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),shellMat);
  m.position.set(x,h/2,z);m.castShadow=true;m.receiveShadow=true;
  if(cls!=='intact'){const k=cls==='partial'?.12:.35;m.rotation.z=(R()-.5)*k;m.rotation.x=(R()-.5)*k}
  const buildingId=bld.length;
  reg(m,cls,buildingId);bld.push({id:buildingId,x,z,w,d,h,cls,hits:0,mesh:m});
  m.castShadow=true;m.receiveShadow=true;
  const footing=new THREE.Mesh(new THREE.BoxGeometry(w+.55,.42,d+.55),lam(cls==='collapsed'?0x625e55:0x77756b));
  footing.position.set(x,.21,z);footing.receiveShadow=true;real.add(footing);
  if(cls!=='collapsed'){
    const roofMat=lam(cls==='partial'?0x5b5147:0x4c5d62);
    const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.35,.32,d+.35),roofMat);
    roof.position.set(x,h+.14,z);roof.castShadow=true;roof.receiveShadow=true;real.add(roof);
    const frameMat=lam(0x303c40);
    const winMat=new THREE.MeshStandardMaterial({color:cls==='partial'?0x665e52:0x8da7ab,roughness:.42,metalness:.1});
    const floors=Math.max(1,Math.floor((h-2)/3.2));
    for(let side=-1;side<=1;side+=2){
      for(let yy=2.4;yy<h-1;yy+=3.2){
        for(let xx=-w/2+1.35;xx<w/2-1;xx+=2.75){
          const win=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.18,.11),winMat);
          win.position.set(x+xx,yy,z+side*(d/2+.06));real.add(win);
          const sill=new THREE.Mesh(new THREE.BoxGeometry(1.18,.09,.16),frameMat);
          sill.position.set(x+xx,yy-.64,z+side*(d/2+.08));real.add(sill);
        }
      }
    }
    // Rooftop ventilation and utility boxes make each block read as a building, not a cube.
    const unitCount=1+(buildingId%2);
    for(let u=0;u<unitCount;u++){
      const unit=new THREE.Mesh(new THREE.BoxGeometry(1.25,.72,1.05),lam(0x667074));
      unit.position.set(x+(u?1.7:-1.7),h+.65,z-.9);unit.castShadow=true;real.add(unit);
      const vent=new THREE.Mesh(new THREE.BoxGeometry(.75,.08,.68),lam(0x303a3d));vent.position.set(unit.position.x,h+1.05,unit.position.z);real.add(vent);
    }
    const parapetMat=lam(0x59666a);
    for(const side of [-1,1]){const wall=new THREE.Mesh(new THREE.BoxGeometry(w+.15,.34,.18),parapetMat);wall.position.set(x,h+.34,z+side*(d/2));real.add(wall);}
    if(cls==='partial'){
      const brokenSlab=new THREE.Mesh(new THREE.BoxGeometry(w*.62,.42,d*.46),lam(0x777267));
      brokenSlab.position.set(x+w*.22,h*.69,z-d*.12);brokenSlab.rotation.set(.08,0,.16);brokenSlab.castShadow=true;real.add(brokenSlab);
      for(let q=0;q<3;q++){const crack=new THREE.Mesh(new THREE.BoxGeometry(.09,2.4,.09),lam(0x352f2c));crack.position.set(x-w*.3+q*.7,h*.72,z+d/2+.13);crack.rotation.z=(q-1)*.13;real.add(crack);}
    }
  }else{
    // Irregular floor plates and fractured concrete around a partially pancaked structure.
    for(let q=0;q<13;q++){
      const rw=.75+R()*3.2,rh=.35+R()*1.35,rd=.75+R()*2.7;
      const rubble=new THREE.Mesh(new THREE.BoxGeometry(rw,rh,rd),lam([0x625e55,0x777064,0x4a4b48,0x8a8376][q%4]));
      rubble.position.set(x+(R()-.5)*w*1.12,rh/2,z+(R()-.5)*d*1.1);rubble.rotation.set((R()-.5)*.62,R()*3,(R()-.5)*.62);rubble.castShadow=true;rubble.receiveShadow=true;real.add(rubble);
    }
    for(let q=0;q<3;q++){
      const floorPlate=new THREE.Mesh(new THREE.BoxGeometry(w*(.48+R()*.32),.36,d*(.42+R()*.3)),lam(q%2?0x77736b:0x898276));
      floorPlate.position.set(x+(R()-.5)*2,1.25+q*.7,z+(R()-.5)*2);floorPlate.rotation.set((R()-.5)*.24,R()*1.5,.18+(R()-.5)*.36);floorPlate.castShadow=true;floorPlate.receiveShadow=true;real.add(floorPlate);
    }
    // Broken column stubs and short exposed reinforcing bars; deliberately non-graphic structural detail.
    for(let q=0;q<5;q++){
      const col=new THREE.Mesh(new THREE.BoxGeometry(.38,1.1+R()*1.2,.42),lam(0x827c70));
      col.position.set(x+(R()-.5)*w*.8,.55,z+(R()-.5)*d*.8);col.rotation.set((R()-.5)*.16,0,(R()-.5)*.28);col.castShadow=true;real.add(col);
      const rebar=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1.1+R()*.8,5),new THREE.MeshStandardMaterial({color:0x4b5150,metalness:.45,roughness:.7}));
      rebar.position.set(col.position.x+.08,1.1,col.position.z+.05);rebar.rotation.z=(R()-.5)*.32;real.add(rebar);
    }
    const slab=new THREE.Mesh(new THREE.BoxGeometry(w*.9,.45,d*.62),lam(0x77736b));
    slab.position.set(x+.5,2,z-.2);slab.rotation.z=.22;slab.rotation.x=-.12;slab.castShadow=true;real.add(slab);
    for(let q=0;q<4;q++){
      const panel=new THREE.Mesh(new THREE.BoxGeometry(.16,1.5+R()*2.2,1.8+R()*2),lam(q%2?0x6b6b64:0x817b70));
      panel.position.set(x+(R()-.5)*w,1+R()*1.3,z+(R()-.5)*d);panel.rotation.set((R()-.5)*.6,R()*2,(R()-.5)*.9);panel.castShadow=true;real.add(panel);
    }
  }
}

// Seismic ground rupture and surface cracking. These are deliberately exaggerated
// demonstration features so they remain legible from the aerial survey camera.
const fractures=[];
const crackCoreMat=new THREE.MeshStandardMaterial({color:0x292824,roughness:1});
const crackEdgeMat=new THREE.MeshStandardMaterial({color:0x756b59,roughness:1});
function addRupturePath(id,label,points,width=.18){
 const centre=points.reduce((a,p)=>({x:a.x+p.x/points.length,z:a.z+p.z/points.length}),{x:0,z:0});
 const record={id,label,x:centre.x,z:centre.z,hits:0,points};fractures.push(record);
 for(let i=0;i<points.length-1;i++){
  const a=points[i],b=points[i+1],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
  const angle=-Math.atan2(dz,dx),mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;
  const edge=new THREE.Mesh(new THREE.BoxGeometry(len+.12,.035,width*2.15),crackEdgeMat);
  edge.position.set(mx,.105,mz);edge.rotation.y=angle;fractureLayer.add(edge);
  const seam=new THREE.Mesh(new THREE.BoxGeometry(len+.16,.065,width),crackCoreMat);
  seam.position.set(mx,.132,mz);seam.rotation.y=angle;seam.castShadow=true;reg(seam,'fracture',id);
  // Small displaced fragments along the rupture shoulders.
  if(i%2===0){
   const chip=new THREE.Mesh(new THREE.BoxGeometry(.28+R()*.35,.08,.2+R()*.22),lam(0x8a806f));
   chip.position.set(mx+(R()-.5)*.8,.13,mz+(R()-.5)*.65);chip.rotation.y=angle+(R()-.5)*.8;chip.castShadow=true;fractureLayer.add(chip);
  }
 }
}
const primaryRupture=[];
for(let i=0;i<=22;i++){
 const x=-55+i*(110/22),z=-29+x*.22+Math.sin(i*.83)*1.65+Math.sin(i*1.91)*.55;
 primaryRupture.push({x,z});
}
addRupturePath(0,'Primary ground rupture',primaryRupture,.22);
addRupturePath(1,'Secondary ground cracking',[
 {x:-30,z:47},{x:-24,z:38},{x:-21,z:29},{x:-13,z:22},{x:-9,z:12},{x:-3,z:7}
],.14);
addRupturePath(2,'Road surface fracture',[
 {x:-48,z:-18},{x:-39,z:-17.5},{x:-30,z:-18.3},{x:-20,z:-17.4},{x:-10,z:-18.2},{x:1,z:-17.8},{x:12,z:-18.5}
],.19);
addRupturePath(3,'Branching ground fracture',[{x:-23,z:-22},{x:-18,z:-27},{x:-17,z:-34},{x:-12,z:-39},{x:-8,z:-46}],.105);
addRupturePath(4,'Secondary ground fracture',[{x:24,z:34},{x:31,z:29},{x:34,z:22},{x:41,z:18},{x:47,z:12}],.12);
addRupturePath(5,'Surface fissure',[{x:8,z:51},{x:4,z:45},{x:5,z:40},{x:1,z:35}],.085);
addRupturePath(6,'Surface fissure',[{x:-48,z:8},{x:-42,z:5},{x:-37,z:1},{x:-34,z:-4}],.085);

const deb=[];
for(let i=0,g=0;i<25&&g<700;g++){
  const onRoad=i<7;let x,z;
  if(onRoad){if(i%2){x=-55+R()*110;z=-18+(R()-.5)*3}else{z=-55+R()*110;x=22+(R()-.5)*3}}
  else{x=(R()-.5)*100;z=(R()-.5)*100}
  if(Math.abs(x)>56||Math.abs(z)>56||bld.some(b=>Math.abs(x-b.x)<b.w/2+2&&Math.abs(z-b.z)<b.d/2+2))continue;
  const s=.65+R()*1.25,geo=i%3===0?new THREE.DodecahedronGeometry(s,0):new THREE.BoxGeometry(s*1.45,s*.72,s*1.1);
  const tone=[0x77766e,0x918b7d,0x5d6260,0xaaa091][i%4];const m=new THREE.Mesh(geo,lam(tone));
  m.position.set(x,s*.34,z);m.rotation.set((R()-.5)*.65,R()*3,(R()-.5)*.65);m.castShadow=true;reg(m,'debris',i);deb.push({x,z,onRoad,hits:0});i++;
}

// Street furniture and small props add scale and make the district feel inhabited.
const propMat=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.9});
const trunkMat=propMat(0x625143),leafMat=propMat(0x526b56),lampMat=propMat(0x3c4649);
let propCount=0;
for(let i=0;i<34&&propCount<18;i++){
 const x=(R()-.5)*96,z=(R()-.5)*96;
 if(Math.abs(z+18)<9||Math.abs(x-22)<9||bld.some(b=>Math.abs(x-b.x)<b.w/2+4&&Math.abs(z-b.z)<b.d/2+4))continue;
 const tree=new THREE.Group();tree.position.set(x,0,z);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.2,.28,2.5,7),trunkMat);trunk.position.y=1.25;trunk.castShadow=true;tree.add(trunk);
 const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.35,1),leafMat);crown.position.y=3.15;crown.scale.set(1,1.05,.95);crown.castShadow=true;tree.add(crown);real.add(tree);propCount++;
}
function addStreetLight(x,z,rot=0){
 const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,5.3,8),lampMat);pole.position.y=2.65;pole.castShadow=true;g.add(pole);
 const arm=new THREE.Mesh(new THREE.BoxGeometry(.13,.13,1.3),lampMat);arm.position.set(0,5.05,-.58);g.add(arm);
 const head=new THREE.Mesh(new THREE.BoxGeometry(.42,.18,.72),propMat(0xb8b2a0));head.position.set(0,4.98,-1.1);g.add(head);real.add(g);
}
for(let z=-52;z<=50;z+=26){addStreetLight(18.4,z,0);}
for(let x=-48;x<=48;x+=24){addStreetLight(x,-14.6,Math.PI/2);}
function addVehicle(x,z,rotation=0,bodyColor=0x7b776b){
 const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;
 const body=new THREE.Mesh(new THREE.BoxGeometry(2.35,.75,4.1),propMat(bodyColor));body.position.y=.8;body.castShadow=true;g.add(body);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(2.05,.78,1.95),propMat(0x64777a));cabin.position.set(0,1.48,-.18);cabin.castShadow=true;g.add(cabin);
 const glass=new THREE.Mesh(new THREE.BoxGeometry(1.82,.52,.08),propMat(0x303f44));glass.position.set(0,1.51,-1.17);g.add(glass);
 const wheelMat=propMat(0x24292b);
 for(const side of [-1,1])for(const zz of [-1.25,1.25]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,10),wheelMat);wheel.rotation.z=Math.PI/2;wheel.position.set(side*1.16,.42,zz);g.add(wheel);}
 real.add(g);
}
addVehicle(10,-21,.15,0x77756a);addVehicle(27,9,Math.PI/2,0x777b78);addVehicle(-17,-14,Math.PI/2,0x8b745f);
function addBarrier(x,z,rotation=0){
 const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;
 const base=new THREE.Mesh(new THREE.BoxGeometry(3.8,.72,.72),propMat(0x7b766b));base.position.y=.38;base.castShadow=true;g.add(base);
 for(let i=0;i<5;i++){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.34,.73,.75),propMat(i%2?0x292d2f:0xc18b49));stripe.position.set(-1.5+i*.75,.39,0);g.add(stripe);}real.add(g);
}
addBarrier(-8,-18,.1);addBarrier(22,26,Math.PI/2);
function addFallenPole(x,z,angle){
 const g=new THREE.Group();g.position.set(x,.18,z);g.rotation.y=angle;
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.085,.12,5.8,8),lampMat);pole.rotation.z=Math.PI/2-.12;pole.position.set(0,.18,0);pole.castShadow=true;g.add(pole);
 const head=new THREE.Mesh(new THREE.BoxGeometry(.48,.2,.8),propMat(0xb8b2a0));head.position.set(2.7,.48,0);head.rotation.z=-.1;g.add(head);
 for(let k=0;k<3;k++){const ins=new THREE.Mesh(new THREE.BoxGeometry(.4,.13,.22),propMat(0x77766e));ins.position.set(-2.2+k*.55,.18,.2);ins.rotation.y=.5+k*.4;g.add(ins);}
 real.add(g);
}
addFallenPole(-35,8,.35);addFallenPole(43,37,-.55);

// Non-graphic scale figures represent people who may require assistance.
// They are synthetic scene props, not depictions of injuries or confirmed casualties.
const people=[];
function linkLimb(group,a,b,r,mat){
 const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),delta=new THREE.Vector3().subVectors(bv,av);
 const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,delta.length(),7),mat);
 mesh.position.copy(av).add(bv).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());mesh.castShadow=true;group.add(mesh);return mesh;
}
function addPerson(x,z,id,pose='standing'){
 const group=new THREE.Group();group.position.set(x,0,z);group.rotation.y=(id*1.17)%6.28;
 const jacket=new THREE.MeshStandardMaterial({color:id%2?0xc07842:0x9c6b3c,roughness:.9});
 const trousers=new THREE.MeshStandardMaterial({color:0x3d4748,roughness:1});
 const skin=new THREE.MeshStandardMaterial({color:0x9d806b,roughness:1});
 const boot=new THREE.MeshStandardMaterial({color:0x252b2c,roughness:1});
 const torso=new THREE.Mesh(new THREE.CylinderGeometry(.19,.25,pose==='crouched'?.56:.76,8),jacket);
 torso.position.y=pose==='crouched'?.82:1.02;torso.rotation.z=pose==='crouched'?.22:0;torso.castShadow=true;group.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),skin);head.position.set(0,pose==='crouched'?1.2:1.57,-.025);head.castShadow=true;group.add(head);
 const shoulderY=pose==='crouched'?.95:1.24;
 linkLimb(group,[-.19,shoulderY,0],[-.3,shoulderY-.35,-.12],.075,jacket);
 linkLimb(group,[.19,shoulderY,0],[.3,shoulderY-.35,-.12],.075,jacket);
 if(pose==='crouched'){
  linkLimb(group,[-.12,.58,0],[-.2,.22,.24],.09,trousers);linkLimb(group,[.12,.58,0],[.24,.22,.2],.09,trousers);
  linkLimb(group,[-.2,.22,.24],[-.22,.12,.5],.065,boot);linkLimb(group,[.24,.22,.2],[.38,.12,.45],.065,boot);
 }else{
  linkLimb(group,[-.12,.68,0],[-.14,.18,.02],.09,trousers);linkLimb(group,[.12,.68,0],[.14,.18,-.02],.09,trousers);
  linkLimb(group,[-.14,.18,.02],[-.14,.09,-.18],.065,boot);linkLimb(group,[.14,.18,-.02],[.14,.09,-.18],.065,boot);
 }
 const reflective=new THREE.Mesh(new THREE.BoxGeometry(.32,.07,.025),new THREE.MeshBasicMaterial({color:0xd7c69b}));reflective.position.set(0,pose==='crouched'?.9:1.08,.217);group.add(reflective);
 real.add(group);
 const targetPart=torso;targetPart.userData={cls:'person',id};targets.push(targetPart);
 head.userData={cls:'person',id};targets.push(head);
 people.push({id,x,z,hits:0,group,pose});
}
const collapsedForPeople=bld.filter(b=>b.cls==='collapsed').slice(0,4);
collapsedForPeople.forEach((b,i)=>{
 const sign=i%2?1:-1;
 addPerson(b.x+sign*(b.w/2+1.2),b.z+(i%3-1)*1.6,i,i===1?'crouched':'standing');
});

const dustVolumes=[];
for(const b of bld.filter(v=>v.cls==='collapsed').slice(0,5)){
 for(let i=0;i<3;i++){
  const mat=new THREE.MeshBasicMaterial({color:0x9b9488,transparent:true,opacity:.045,depthWrite:false});
  const puff=new THREE.Mesh(new THREE.SphereGeometry(1,8,7),mat);
  puff.position.set(b.x+(R()-.5)*b.w,1.2+R()*2.3,b.z+(R()-.5)*b.d);
  puff.scale.set(1.1+R()*1.5,.45+R()*.45,1+R()*1.4);real.add(puff);
  dustVolumes.push({mesh:puff,base:puff.position.clone(),phase:R()*6.28,material:mat});
 }
}



// ---- Drone + scanner: detailed quadcopter with landing gear, gimbal and rotating propellers.
const drone=new THREE.Group();drone.rotation.order='YXZ';scene.add(drone);
const droneBodyMat=new THREE.MeshStandardMaterial({color:0xd9ddda,metalness:.32,roughness:.42});
const droneDarkMat=new THREE.MeshStandardMaterial({color:0x39444a,metalness:.48,roughness:.4});
const droneBody=new THREE.Mesh(new THREE.BoxGeometry(1.45,.36,1.5),droneBodyMat);droneBody.castShadow=true;drone.add(droneBody);
const topShell=new THREE.Mesh(new THREE.BoxGeometry(1.08,.16,1.12),new THREE.MeshStandardMaterial({color:0x8f9a98,metalness:.35,roughness:.4}));topShell.position.y=.24;drone.add(topShell);
const armGroups=[],rot=[];
[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([a,b],idx)=>{
 const arm=new THREE.Mesh(new THREE.BoxGeometry(1.9,.13,.19),droneDarkMat);arm.position.set(a*.73,.04,b*.73);arm.rotation.y=a===b?-.78:.78;arm.castShadow=true;drone.add(arm);
 const motor=new THREE.Mesh(new THREE.CylinderGeometry(.23,.27,.24,12),droneDarkMat);motor.position.set(a*1.38,.19,b*1.38);drone.add(motor);
 const prop=new THREE.Group();prop.position.set(a*1.38,.34,b*1.38);
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.08,10),new THREE.MeshStandardMaterial({color:0x252c30,metalness:.5,roughness:.3}));prop.add(hub);
 for(let blade=0;blade<2;blade++){const wing=new THREE.Mesh(new THREE.BoxGeometry(.16,.035,1.18),new THREE.MeshStandardMaterial({color:0x253036,transparent:true,opacity:.82,roughness:.55}));wing.rotation.y=blade*Math.PI/2;wing.rotation.z=.03;wing.position.y=.035;prop.add(wing);}
 drone.add(prop);rot.push(prop);armGroups.push(arm);
 const led=new THREE.Mesh(new THREE.SphereGeometry(.085,8,8),new THREE.MeshBasicMaterial({color:idx%2?0xd7a35a:0x8baea6}));led.position.set(a*1.38,.06,b*1.38);drone.add(led);
});
// Landing skids.
for(const side of [-1,1]){
 const leg=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,.65,8),droneDarkMat);leg.position.set(side*.48,-.42,.2);leg.rotation.z=side*.18;drone.add(leg);
 const skid=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,1.08,8),droneDarkMat);skid.rotation.z=Math.PI/2;skid.position.set(0,-.73,.2);drone.add(skid);
}
// Nose camera and gimbal.
const nose=new THREE.Mesh(new THREE.BoxGeometry(.46,.2,.34),new THREE.MeshStandardMaterial({color:0xb77e44,metalness:.35,roughness:.35}));nose.position.set(0,-.03,-.85);drone.add(nose);
const gimbal=new THREE.Group();gimbal.position.set(0,-.28,-.78);drone.add(gimbal);
const camHousing=new THREE.Mesh(new THREE.BoxGeometry(.42,.36,.42),droneDarkMat);gimbal.add(camHousing);
const lens=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.09,16),new THREE.MeshStandardMaterial({color:0x182a33,metalness:.7,roughness:.18}));lens.rotation.x=Math.PI/2;lens.position.z=-.24;gimbal.add(lens);
const lensGlass=new THREE.Mesh(new THREE.CircleGeometry(.095,16),new THREE.MeshBasicMaterial({color:0x6c9295}));lensGlass.position.z=-.291;gimbal.add(lensGlass);
const cone=new THREE.Mesh(new THREE.CylinderGeometry(0,9.32,10,24,1,true),new THREE.MeshBasicMaterial({color:0xc8b17f,wireframe:true,transparent:true,opacity:.055,depthWrite:false}));cone.position.y=-5;drone.add(cone);
const scanBeam=new THREE.Mesh(new THREE.CylinderGeometry(.035,.24,9.5,12,1,true),new THREE.MeshBasicMaterial({color:0xd8c18e,transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false}));scanBeam.position.y=-5;drone.add(scanBeam);
const scanRing=new THREE.Mesh(new THREE.RingGeometry(2.7,2.82,64),new THREE.MeshBasicMaterial({color:0xd5b783,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false}));
scanRing.rotation.x=-Math.PI/2;scanRing.position.y=-9.5;drone.add(scanRing);
const MAX=70000,P=new Float32Array(MAX*3),C=new Float32Array(MAX*3);let n=0;
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(P,3));pg.setAttribute('color',new THREE.BufferAttribute(C,3));pg.setDrawRange(0,0);
const cloud=new THREE.Points(pg,new THREE.PointsMaterial({size:.78,vertexColors:true,sizeAttenuation:true}));cloud.frustumCulled=false;scene.add(cloud);
// The final reconstruction is generated as a dense, coloured point set sampled from
// the simulated surveyed surfaces. It is kept separate from the solid reference scene.
let reconstructionCloud=null,fracturePointCloud=null;
let reconstructionPositions=null,reconstructionColors=null,reconstructionPointCount=0;
let fracturePositions=null,fractureColors=null,fracturePointCount=0;
const COL={ground:[.52,.57,.48],road:[.67,.68,.64],fracture:[.25,.22,.19],debris:[.83,.62,.34],intact:[.48,.7,.64],partial:[.82,.58,.34],collapsed:[.72,.35,.3],person:[.95,.68,.36]};
const PR={ground:1,road:2,fracture:3,debris:4,intact:5,partial:6,collapsed:7,person:8};
const MC=['#18252a','#596d5d','#7b8584','#4b4035','#b58c53','#6e9c8e','#c18a4b','#b95f55','#d9b77f'];
const CS=4,NC=30,cell=new Uint8Array(NC*NC),vox=new Uint8Array(141*141*50);
const ray=new THREE.Raycaster();ray.far=80;const dir=new THREE.Vector3();
function scan(){
  for(let i=0;i<48;i++){
    const th=Math.random()*6.283,ph=Math.random()*.75;
    dir.set(Math.sin(ph)*Math.cos(th),-Math.cos(ph),Math.sin(ph)*Math.sin(th));
    ray.set(pos,dir);const h=ray.intersectObjects(targets,false)[0];if(!h)continue;
    const p=h.point,u=h.object.userData,cls=u.cls;
    const cx=Math.floor((p.x+60)/CS),cz=Math.floor((p.z+60)/CS);
    if(cx>=0&&cx<NC&&cz>=0&&cz<NC&&PR[cls]>cell[cx+cz*NC])cell[cx+cz*NC]=PR[cls];
    if(cls==='fracture'&&fractures[u.id])fractures[u.id].hits++;
    else if(cls==='debris'&&deb[u.id])deb[u.id].hits++;
    else if(cls==='person'&&people[u.id])people[u.id].hits+=1;
    else if(['intact','partial','collapsed'].includes(cls)&&bld[u.id])bld[u.id].hits++;
    const ix=Math.floor(p.x+70),iz=Math.floor(p.z+70),iy=Math.min(49,Math.max(0,Math.floor(p.y)));
    if(ix<0||ix>140||iz<0||iz>140)continue;
    const k=ix+141*(iz+141*iy);if(vox[k]||n>=MAX)continue;vox[k]=1;
    const c=COL[cls],s=.75+.25*Math.min(1,p.y/16);
    P[n*3]=p.x;P[n*3+1]=p.y;P[n*3+2]=p.z;C[n*3]=c[0]*s;C[n*3+1]=c[1]*s;C[n*3+2]=c[2]*s;n++;
  }
  // A simulated thermal/visual footprint helps register small human silhouettes that
  // would otherwise be under-sampled by sparse geometric ray returns.
  const sensorRadius=Math.max(4.5,Math.min(18,pos.y*.42));
  for(const person of people){
    if(pos.y>4&&Math.hypot(pos.x-person.x,pos.z-person.z)<sensorRadius){
      person.hits=Math.min(100,person.hits+2.4);
      person.detected=person.hits>=10;
    }
  }
  const pointSegmentDistance=(px,pz,a,b)=>{
    const vx=b.x-a.x,vz=b.z-a.z,wx=px-a.x,wz=pz-a.z;
    const t=Math.max(0,Math.min(1,(wx*vx+wz*vz)/(vx*vx+vz*vz||1)));
    return Math.hypot(px-(a.x+t*vx),pz-(a.z+t*vz));
  };
  for(const f of fractures){
    if(pos.y<=4)continue;
    let nearest=Infinity;
    for(let j=0;j<f.points.length-1;j++)nearest=Math.min(nearest,pointSegmentDistance(pos.x,pos.z,f.points[j],f.points[j+1]));
    if(nearest<sensorRadius)f.hits=Math.min(100,f.hits+.38);
  }
  pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;pg.setDrawRange(0,n);
}


// Build a dense surface reconstruction from the portions of the synthetic scene
// covered by the survey grid. This is a simulated reconstruction, not real LiDAR data.
function pointCloudFromRoot(root, density, excludedRoot=null, forcedColor=null, maxPoints=420000){
  real.updateMatrixWorld(true);
  root.updateMatrixWorld(true);
  const triangles=[];let totalArea=0;
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),ab=new THREE.Vector3(),ac=new THREE.Vector3();
  const baseColor=new THREE.Color();
  const isInsideExcluded=(obj)=>{let p=obj;while(p){if(p===excludedRoot)return true;p=p.parent;}return false;};
  const covered=(x,z)=>{const gx=Math.floor((x+60)/CS),gz=Math.floor((z+60)/CS);return gx>=0&&gx<NC&&gz>=0&&gz<NC&&cell[gx+gz*NC]!==0;};
  root.traverse(obj=>{
    if(!obj.isMesh||!obj.geometry||!obj.geometry.attributes.position|| (excludedRoot&&isInsideExcluded(obj)))return;
    const geo=obj.geometry,posAttr=geo.attributes.position,index=geo.index;
    const start=geo.drawRange.start||0;
    const available=index?index.count:posAttr.count;
    const end=Math.min(available,geo.drawRange.count===Infinity?available:start+geo.drawRange.count);
    if(forcedColor!==null)baseColor.setHex(forcedColor);
    else if(obj===ground)baseColor.setHex(0x68765f);
    else if(obj===rdA||obj===rdB)baseColor.setHex(0x42484a);
    else if(obj.userData&&obj.userData.cls&&COL[obj.userData.cls])baseColor.setRGB(...COL[obj.userData.cls]);
    else{
      const mat=Array.isArray(obj.material)?obj.material[0]:obj.material;
      if(mat&&mat.color)baseColor.copy(mat.color);else baseColor.setHex(0x89877e);
    }
    for(let i=start;i+2<end;i+=3){
      const ia=index?index.getX(i):i,ib=index?index.getX(i+1):i+1,ic=index?index.getX(i+2):i+2;
      a.fromBufferAttribute(posAttr,ia).applyMatrix4(obj.matrixWorld);
      b.fromBufferAttribute(posAttr,ib).applyMatrix4(obj.matrixWorld);
      c.fromBufferAttribute(posAttr,ic).applyMatrix4(obj.matrixWorld);
      const cx=(a.x+b.x+c.x)/3,cz=(a.z+b.z+c.z)/3;
      if(cx < -61 || cx > 61 || cz < -61 || cz > 61 || !covered(cx,cz))continue;
      ab.subVectors(b,a);ac.subVectors(c,a);
      const area=ab.cross(ac).length()*.5;
      if(area<.0008)continue;
      triangles.push({a:a.clone(),b:b.clone(),c:c.clone(),area,color:baseColor.clone()});
      totalArea+=area;
    }
  });
  if(!triangles.length||totalArea<=0)return {positions:new Float32Array(0),colors:new Float32Array(0),count:0};
  const wanted=Math.min(maxPoints,Math.max(1,Math.round(totalArea*density)));
  const positions=new Float32Array(wanted*3),colors=new Float32Array(wanted*3);
  const cumulative=new Float64Array(triangles.length);let sum=0;
  for(let i=0;i<triangles.length;i++){sum+=triangles[i].area;cumulative[i]=sum;}
  let count=0,attempts=0;
  while(count<wanted&&attempts<wanted*5){
    attempts++;
    const pick=Math.random()*sum;let lo=0,hi=cumulative.length-1;
    while(lo<hi){const mid=(lo+hi)>>1;if(cumulative[mid]<pick)lo=mid+1;else hi=mid;}
    const tri=triangles[lo],r1=Math.sqrt(Math.random()),r2=Math.random();
    const wa=1-r1,wb=r1*(1-r2),wc=r1*r2;
    const x=tri.a.x*wa+tri.b.x*wb+tri.c.x*wc;
    const y=tri.a.y*wa+tri.b.y*wb+tri.c.y*wc;
    const z=tri.a.z*wa+tri.b.z*wb+tri.c.z*wc;
    if(!covered(x,z))continue;
    const noise=.91+Math.random()*.18,offset=count*3;
    positions[offset]=x;positions[offset+1]=y;positions[offset+2]=z;
    colors[offset]=Math.min(1,tri.color.r*noise);colors[offset+1]=Math.min(1,tri.color.g*noise);colors[offset+2]=Math.min(1,tri.color.b*noise);
    count++;
  }
  return {positions:positions.slice(0,count*3),colors:colors.slice(0,count*3),count};
}
function makePointObject(positions,colors,size){
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
  const material=new THREE.PointsMaterial({size,vertexColors:true,sizeAttenuation:true,transparent:false,fog:false});
  const points=new THREE.Points(geometry,material);points.frustumCulled=false;return points;
}
function buildDenseReconstruction(){
  [reconstructionCloud,fracturePointCloud].forEach(obj=>{if(obj){scene.remove(obj);obj.geometry.dispose();obj.material.dispose();}});
  reconstructionCloud=null;fracturePointCloud=null;
  // Main town surfaces exclude the fracture group; fractures are sampled as a
  // separate layer so users can independently show/hide the seismic rupture data.
  const main=pointCloudFromRoot(real,26,fractureLayer,null,850000);
  const cracks=pointCloudFromRoot(fractureLayer,180,null,0x4b4034,180000);
  const scanExtra=n;
  reconstructionPointCount=main.count+scanExtra;
  reconstructionPositions=new Float32Array(reconstructionPointCount*3);
  reconstructionColors=new Float32Array(reconstructionPointCount*3);
  reconstructionPositions.set(main.positions,0);reconstructionColors.set(main.colors,0);
  if(scanExtra){reconstructionPositions.set(P.subarray(0,scanExtra*3),main.count*3);reconstructionColors.set(C.subarray(0,scanExtra*3),main.count*3);}
  fracturePositions=cracks.positions;fractureColors=cracks.colors;fracturePointCount=cracks.count;
  reconstructionCloud=makePointObject(reconstructionPositions,reconstructionColors,.34);scene.add(reconstructionCloud);
  fracturePointCloud=makePointObject(fracturePositions,fractureColors,.42);scene.add(fracturePointCloud);
}

// ---- Survey state
let st='ready',bat=100,yaw=-.785,az=.8,el=.7,dist=130,scanView=false,paused=false;
// Airframe attitude: radians, smoothed so the aircraft banks into movement rather than snapping.
let flightPitch=0,flightRoll=0;
const pos=new THREE.Vector3(),vel=new THREE.Vector3(),keys={},marks=new THREE.Group();scene.add(marks);
const targetGroup=new THREE.Group();scene.add(targetGroup);
let inspected=new Set(),currentTarget=null,cameraMode=0,inspectionLog=[];
let findings=[],selectedFindingIndex=-1,resultFocus=new THREE.Vector3(0,3,0),cameraMove=null,locationFocused=false;
const seen=()=>bld.filter(b=>b.hits>=12);
function setView(s){scanView=s;real.visible=true;cloud.visible=s;$('vw').textContent=s?'Survey view':'Point-cloud view';}
function inspectBuilding(b){
  if(!b)return;
  inspected.add(b.id);
  const label=b.cls==='collapsed'?'COLLAPSED':b.cls==='partial'?'PARTIALLY DAMAGED':'APPEARS INTACT';
  const priority=b.cls==='collapsed'?'CRITICAL':b.cls==='partial'?'HIGH':'ROUTINE';
  $('inspectTitle').textContent='Structure '+String(b.id+1).padStart(2,'0');
  $('inspectStatus').textContent=priority+' PRIORITY';
  $('inspectText').innerHTML=`<b>${label}</b><br>Footprint: ${b.w.toFixed(0)} × ${b.d.toFixed(0)} m<br>Estimated height: ${b.h.toFixed(0)} m<br>Scan returns: ${b.hits}<br>Grid reference: ${Math.round(b.x)}, ${Math.round(b.z)}<span class="note">Visual classification only. Confirm conditions on site.</span>`;
  $('inspectPanel').style.display='block';
  inspectionLog=inspectionLog.filter(x=>x.id!==b.id);inspectionLog.unshift({id:b.id,priority,label});
  toast('STRUCTURE '+(b.id+1)+' OBSERVATION RECORDED');
}
function toggleCamera(){cameraMode=(cameraMode+1)%3;$('cameraBtn').textContent=['Chase cam','Cockpit','Top-down'][cameraMode];}
function pickBuilding(e){
  if(st!=='fly')return;
  const rect=$('c').getBoundingClientRect(),mouse=new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);
  ray.setFromCamera(mouse,cam);
  const hit=ray.intersectObjects(bld.map(b=>b.mesh),false)[0];
  if(hit){const b=bld.find(x=>x.mesh===hit.object);if(b)inspectBuilding(b);}
}
function pickFindingMarker(e){
 const rect=$('c').getBoundingClientRect(),mouse=new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);
 ray.setFromCamera(mouse,cam);const hit=ray.intersectObjects(marks.children,true)[0];if(!hit)return;
 let node=hit.object;while(node&&node.userData.findingIndex===undefined)node=node.parent;
 if(node)locateFinding(node.userData.findingIndex);
}

function reset(){
  n=0;pg.setDrawRange(0,0);vox.fill(0);cell.fill(0);cloud.visible=true;marks.visible=true;fractureLayer.visible=true;real.visible=true;cameraMove=null;locationFocused=false;[reconstructionCloud,fracturePointCloud].forEach(obj=>{if(obj){scene.remove(obj);obj.geometry.dispose();obj.material.dispose();}});reconstructionCloud=null;fracturePointCloud=null;reconstructionPositions=null;reconstructionColors=null;reconstructionPointCount=0;fracturePositions=null;fractureColors=null;fracturePointCount=0;bld.forEach(b=>b.hits=0);deb.forEach(d=>d.hits=0);people.forEach(p=>{p.hits=0;p.detected=false;});fractures.forEach(f=>f.hits=0);inspected.clear();inspectionLog=[];findings=[];resultFocus.set(0,3,0);currentTarget=null;while(targetGroup.children.length)targetGroup.remove(targetGroup.children[0]);$('inspectPanel').style.display='none';
  while(marks.children.length)marks.remove(marks.children[0]);
  bat=100;yaw=-.785;vel.set(0,0,0);flightPitch=0;flightRoll=0;pos.set(-50,22,50);paused=false;$('pause').textContent='Pause';setView(false);
  $('report').style.display='none';$('results').style.display='none';$('reconPanel').style.display='none';$('reconBar').style.display='none';$('showFindings').style.display='none';$('acts').style.display='flex';$('leftPanel').style.display='flex';$('rightPanel').style.display='flex';$('tele').style.display='block';$('bottomCenter').style.display='flex';$('extra').style.display='none';$('controls').style.display='';$('areaPanel').style.display='block';$('surveyStatusPanel').style.display='block';$('reticle').style.display='block';$('flightStatus').textContent='Aircraft ready';$('aircraftStatus').textContent='STANDBY · SURVEY ZONE';
}
function begin(){reset();st='fly';$('flightStatus').textContent='Survey active';$('aircraftStatus').textContent='SURVEY IN PROGRESS';$('overlay').style.display='none'}
$('overlay').style.display='flex';
$('card').innerHTML=`<h1>Earthquake<br>survey system</h1><p>Conduct a simulated aerial survey of an earthquake-damaged town. The system records sensor returns and produces an interactive 3D reconstruction of the surveyed sector, with identified locations for later inspection in Unity AR/VR.</p>
<div class="subhead">Flight controls</div>
<div class="keys"><div><b>W A S D / ARROWS</b>Forward, reverse and strafe · airframe banks into motion</div><div><b>SPACE / SHIFT</b>Climb and descend</div><div><b>Q / E</b>Yaw left and right</div><div><b>M</b>Toggle scan overlay</div><div><b>CLICK STRUCTURE</b>Record visual observation</div><div><b>WHEEL</b>Zoom in 3D review</div></div>
<p>The survey boundary contains the complete town model; no background buildings are included outside the sector. After ending the survey, review the 3D reconstruction, select identified locations and export the model and sensor data for the Unity AR/VR stage. All detections are simulated.</p><button id="go" class="primary">Begin survey</button>`;
$('go').onclick=begin;$('go').focus();
let finalizing=false;
function finalizeSurvey(exportUnity=false){
 if(st!=='fly'||finalizing)return;
 finalizing=true;$('fin').disabled=true;$('finishExport').disabled=true;
 toast(exportUnity?'FINALIZING SCAN FOR UNITY EXPORT':'FINALIZING SURVEY');
 requestAnimationFrame(()=>{
  try{
   if(st==='fly')analyze();
   if(exportUnity&&st==='result')exportSurveyGLB();
  }catch(err){
   console.error('Survey finalization failed:',err);
   toast('SURVEY FINALIZATION FAILED · SEE CONSOLE');
  }finally{
   finalizing=false;$('fin').disabled=false;$('finishExport').disabled=false;
  }
 });
}
$('fin').onclick=()=>finalizeSurvey();
$('finishExport').onclick=()=>finalizeSurvey(true);

$('hideFindings').onclick=()=>{$('results').style.display='none';$('showFindings').style.display='block';};
$('showFindings').onclick=()=>{$('results').style.display='flex';$('showFindings').style.display='none';};
$('newSurvey').onclick=()=>begin();
function downloadFile(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);}
function findingsCSV(){
 const rows=[['ID','Finding type','Description','Priority','X (m)','Z (m)','Simulated confidence (%)','Evidence','Source']];
 findings.forEach(f=>rows.push([f.id,f.type,f.label,f.severity,f.x.toFixed(2),f.z.toFixed(2),f.confidence,f.evidence,f.source]));
 return rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
}
$('exportFindings').onclick=()=>downloadFile(new Blob([findingsCSV()],{type:'text/csv;charset=utf-8'}),'earthquake-survey-findings.csv');
$('exportCloud').onclick=()=>exportPointCloud();
$('exportModel').onclick=()=>exportSurveyGLB();
$('exportGLTF').onclick=()=>exportSurveyGLTF();
$('exportMetadata').onclick=()=>exportSurveyMetadata();
$('fitModel').onclick=()=>fitSurveyModel();
$('layerGeometry').onchange=e=>{real.visible=e.target.checked;};
$('layerPointCloud').onchange=e=>{if(st==='result'){if(reconstructionCloud)reconstructionCloud.visible=e.target.checked;cloud.visible=false;}else cloud.visible=e.target.checked;};
$('layerFractures').onchange=e=>{if(st==='result'){if(fracturePointCloud)fracturePointCloud.visible=e.target.checked;}else fractureLayer.visible=e.target.checked;};
$('layerFindings').onchange=e=>{marks.visible=e.target.checked;};

$('vw').onclick=()=>setView(!scanView);
addEventListener('keydown',e=>{keys[e.code]=1;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='KeyM'&&st!=='ready')setView(!scanView)});
addEventListener('keyup',e=>keys[e.code]=0);
addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
$('pause').onclick=()=>{if(st!=='fly')return;paused=!paused;$('pause').textContent=paused?'Resume':'Pause';$('flightStatus').textContent=paused?'Survey paused':'Survey active';$('aircraftStatus').textContent=paused?'SURVEY PAUSED':'SURVEY IN PROGRESS';toast(paused?'SURVEY PAUSED':'SURVEY RESUMED')};
function toast(msg){$('toast').textContent=msg;$('toast').style.opacity=1;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').style.opacity=0,950)}
$('ping').onclick=()=>{if(st!=='fly'||paused)return;for(let i=0;i<8;i++)scan();scanRing.scale.setScalar(1.8);toast('HIGH-DENSITY SCAN RECORDED');};

$('cameraBtn').onclick=toggleCamera;
$('c').addEventListener('pointerup',e=>{if(drag){const dx=e.clientX-drag[0],dy=e.clientY-drag[1];if(Math.hypot(dx,dy)<5){if(st==='fly'&&!scanView)pickBuilding(e);else if(st==='result')pickFindingMarker(e);}}});
document.querySelectorAll('#controls button[data-key]').forEach(btn=>{
 const key=btn.dataset.key;
 const down=e=>{e.preventDefault();keys[key]=1;};
 const up=e=>{e.preventDefault();keys[key]=0;};
 btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);
 btn.addEventListener('pointerleave',up);btn.addEventListener('pointercancel',up);
});
let drag=null;
$('c').addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];if(st==='result')cameraMove=null;});
addEventListener('pointerup',()=>drag=null);
addEventListener('pointermove',e=>{if(drag&&st==='result'){az-=(e.clientX-drag[0])*.007;el=Math.max(.15,Math.min(1.5,el+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY]}});
$('c').addEventListener('wheel',e=>{if(st==='result'){dist=Math.max(12,Math.min(230,dist+e.deltaY*.1));e.preventDefault()}},{passive:false});

function step(dt){
  let ax=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
  let az2=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
  // Prevent diagonal input from producing a higher cruise speed.
  const inputLength=Math.hypot(ax,az2)||1;ax/=inputLength;az2/=inputLength;
  const yawInput=(keys.KeyQ?1:0)-(keys.KeyE?1:0);
  const yawRate=yawInput*1.45;
  yaw+=yawRate*dt;
  const c=Math.cos(yaw),s=Math.sin(yaw);

  // Translational inertia and air resistance give the aircraft a little drift after releasing a key.
  vel.x+=(ax*c+az2*s)*17*dt;
  vel.z+=(-ax*s+az2*c)*17*dt;
  const drag=Math.exp(-1.75*dt);vel.x*=drag;vel.z*=drag;
  vel.y+=((((keys.Space?1:0)-(keys.ShiftLeft||keys.ShiftRight?1:0))*3.2)-vel.y)*Math.min(1,3.5*dt);

  // Body attitude follows the aircraft's local motion: right strafe banks right,
  // forward flight pitches the nose down, and turns add a small coordinated bank.
  const rightSpeed=vel.x*c-vel.z*s;
  const forwardSpeed=-(vel.x*s+vel.z*c);
  const targetRoll=THREE.MathUtils.clamp(-rightSpeed*.035+yawRate*forwardSpeed*.014,-.46,.46);
  const targetPitch=THREE.MathUtils.clamp(-forwardSpeed*.026,-.32,.32);
  const attitudeBlend=1-Math.exp(-5.2*dt);
  flightRoll+=(targetRoll-flightRoll)*attitudeBlend;
  flightPitch+=(targetPitch-flightPitch)*attitudeBlend;

  pos.addScaledVector(vel,dt);
  pos.x=Math.max(-56,Math.min(56,pos.x));pos.z=Math.max(-56,Math.min(56,pos.z));pos.y=Math.max(3,Math.min(45,pos.y));
  for(const b of bld){
    if(pos.y>b.h+1.5)continue;
    const dx=pos.x-b.x,dz=pos.z-b.z,px=b.w/2+1.4-Math.abs(dx),pz=b.d/2+1.4-Math.abs(dz);
    if(px>0&&pz>0){if(px<pz){pos.x+=Math.sign(dx)*px;vel.x=0}else{pos.z+=Math.sign(dz)*pz;vel.z=0}}
  }
  bat-=(.4+Math.hypot(vel.x,vel.z)*.02)*dt;
  scan();
  if(bat<=0){bat=0;analyze()}
}
function mark(x,z,h,color,r){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,10,1,true),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.45,depthWrite:false}));
  m.position.set(x,h/2,z);m.castShadow=true;m.receiveShadow=true;marks.add(m);
}
function buildFindings(){
 const out=[];
 const add=(type,severity,label,x,z,evidence,confidence,source)=>out.push({id:'DS-'+String(out.length+1).padStart(2,'0'),type,severity,label,x,z,evidence,confidence,source});
 seen().forEach(b=>{
  if(b.cls==='collapsed')add('Structural collapse','CRITICAL',`Structure ${String(b.id+1).padStart(2,'0')} — major collapse`,b.x,b.z,`${b.hits} returns from a low-profile structure and surrounding debris.`,Math.min(97,78+Math.round(b.hits*.16)),'3D surface returns');
  else if(b.cls==='partial')add('Structural damage','HIGH',`Structure ${String(b.id+1).padStart(2,'0')} — visible damage`,b.x,b.z,`${b.hits} returns from a structure with an irregular surface profile.`,Math.min(94,70+Math.round(b.hits*.18)),'3D surface returns');
 });
 people.filter(p=>p.hits>=10).forEach(p=>add('Possible human presence','HIGH',`Possible person near structure ${String((collapsedForPeople[p.id]?.id??p.id)+1).padStart(2,'0')}`,p.x,p.z,'A human-sized visual/thermal signature was registered within the sensor footprint. Ground teams should verify presence and condition.',Math.min(93,68+Math.round(p.hits*.16)),'Simulated visual / thermal cue'));
 deb.filter(d=>d.onRoad&&d.hits>=6).forEach((d,i)=>add('Road access obstruction','MODERATE',`Road obstruction ${String(i+1).padStart(2,'0')}`,d.x,d.z,`${d.hits} returns from debris intersecting a road corridor.`,Math.min(91,66+Math.round(d.hits*.7)),'Surface returns / road proximity'));
 // Report surveyed seismic ruptures and surface fractures.
 fractures.filter(f=>f.hits>=10).forEach(f=>{
  add('Ground surface rupture','HIGH',f.label,f.x,f.z,`${Math.round(f.hits)} simulated sensor observations along a visible surface discontinuity.`,Math.min(96,70+Math.round(f.hits*.2)),'3D surface geometry / scan footprint');
 });
 const rank={CRITICAL:0,HIGH:1,MODERATE:2};out.sort((a,b)=>rank[a.severity]-rank[b.severity]);
 out.forEach((f,i)=>f.id='DS-'+String(i+1).padStart(2,'0'));
 return out;
}
function markerColor(f){return f.type==='Possible human presence'?0xe0b56e:f.type==='Ground surface rupture'?0x8b765d:f.severity==='CRITICAL'?0xc96b5b:f.severity==='HIGH'?0xc28a55:0xa1a68a;}
function makeMarkerLabel(id,color){
 const cv=document.createElement('canvas');cv.width=128;cv.height=64;const cx=cv.getContext('2d');
 cx.fillStyle='rgba(20,28,32,.92)';cx.fillRect(2,2,124,60);cx.strokeStyle='#'+color.toString(16).padStart(6,'0');cx.lineWidth=3;cx.strokeRect(3,3,122,58);
 cx.fillStyle='#e9ece9';cx.font='bold 30px Arial';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(id,64,32);
 const texture=new THREE.CanvasTexture(cv);texture.encoding=THREE.sRGBEncoding;
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));sprite.scale.set(5.2,2.6,1);return sprite;
}
function addFindingMarkers(){
 while(marks.children.length)marks.remove(marks.children[0]);
 findings.forEach((f,i)=>{
  const group=new THREE.Group();group.userData.findingIndex=i;group.position.set(f.x,.08,f.z);
  const color=markerColor(f);
  const ring=new THREE.Mesh(new THREE.RingGeometry(2.2,2.8,40),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,opacity:.82,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;group.add(ring);
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,3.4,8),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.68,depthWrite:false}));stem.position.y=1.75;group.add(stem);
  const cap=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),new THREE.MeshBasicMaterial({color}));cap.position.y=3.5;group.add(cap);
  const label=makeMarkerLabel(f.id,color);label.position.set(0,5.6,0);group.add(label);
  marks.add(group);f.marker=group;
 });
}
function selectFinding(index){
 const f=findings[index];if(!f)return;selectedFindingIndex=index;
 document.querySelectorAll('.findingRow').forEach((el,i)=>el.classList.toggle('selected',i===index));
 findings.forEach((item,i)=>{if(item.marker)item.marker.scale.setScalar(i===index?1.28:1);});
 $('selectedFinding').innerHTML=`<b>${f.id} · ${f.type}</b><span>${f.label}</span><span>Local coordinates: X ${f.x.toFixed(1)} m / Z ${f.z.toFixed(1)} m</span><span>Priority: ${f.severity} · Simulated confidence: ${f.confidence}%</span><span>Evidence: ${f.evidence}</span><span>Source: ${f.source}</span>`;
}
function animateReconstructionCamera(target,targetAz,targetEl,targetDist,duration=1050){
 cameraMove={start:performance.now(),duration,fromFocus:resultFocus.clone(),toFocus:target.clone(),fromAz:az,toAz:targetAz,fromEl:el,toEl:targetEl,fromDist:dist,toDist:targetDist};
 locationFocused=true;
}
function fitSurveyModel(){
 animateReconstructionCamera(new THREE.Vector3(0,0,0),.88,.62,145,1250);locationFocused=false;
 toast('FULL SURVEY SECTOR IN VIEW');
}
function locateFinding(index){
 const f=findings[index];if(!f)return;
 selectFinding(index);
 const y=f.type==='Possible human presence'?1.2:f.type==='Ground surface rupture'?.35:f.type==='Road access obstruction'?.8:2.5;
 const targetDistance=f.type==='Possible human presence'?17:f.type==='Ground surface rupture'?23:f.type==='Road access obstruction'?22:27;
 animateReconstructionCamera(new THREE.Vector3(f.x,y,f.z),az,.78,targetDistance,1150);
 toast('FOCUSING '+f.id+' · '+f.type.toUpperCase());
}
function showResults(){
 const cov=cell.reduce((a,v)=>a+(v?1:0),0),coverage=Math.round(cov/9),structureCount=seen().length,detectedPeople=people.filter(p=>p.hits>=10).length;
 $('resCoverage').textContent=coverage+'%';$('resStructures').textContent=structureCount;$('resPeople').textContent=detectedPeople;$('resLocations').textContent=findings.length;
 $('modelPoints').textContent=(reconstructionPointCount+fracturePointCount).toLocaleString();$('modelStructures').textContent=bld.length;$('modelCoverage').textContent=coverage+'%';$('modelFindings').textContent=findings.length;
 $('findingCount').textContent=findings.length+' RECORDS';
 if(!findings.length){$('findingList').innerHTML='<div class="emptyFindings">No locations were classified from the recorded sensor coverage. This does not mean the area is unaffected. A wider or lower-altitude survey may be required.</div>';}
 else $('findingList').innerHTML=findings.map((f,i)=>`<article class="findingRow"><div class="findingId">${String(i+1).padStart(2,'0')}</div><div class="findingText"><b>${f.label}</b><span>${f.type} · X ${f.x.toFixed(0)} m / Z ${f.z.toFixed(0)} m</span><div class="findingMeta"><span class="severity ${f.severity.toLowerCase()}">${f.severity} priority</span><span>${f.confidence}% simulated confidence</span></div><button data-locate="${i}">Locate in 3D</button></div></article>`).join('');
 document.querySelectorAll('.findingRow').forEach((row,i)=>row.addEventListener('click',()=>locateFinding(i)));
 document.querySelectorAll('[data-locate]').forEach(btn=>btn.addEventListener('click',e=>{e.stopPropagation();locateFinding(Number(btn.dataset.locate));}));
 selectedFindingIndex=-1;if(findings.length)selectFinding(0);else $('selectedFinding').innerHTML='<b>No classified locations</b><span>Survey coverage is insufficient for hazard classification. Continue scanning additional areas.</span>';
 $('results').style.display='flex';$('reconPanel').style.display='block';$('reconBar').style.display='flex';$('showFindings').style.display='none';
}


function analyze(){
 paused=false;setView(false);
 toast('GENERATING DENSE 3D POINT-CLOUD RECONSTRUCTION');
 buildDenseReconstruction();
 findings=buildFindings();addFindingMarkers();
 st='result';
 // Point cloud is the primary final output. Solid meshes are hidden by default;
 // the reference geometry remains optional as a comparison layer.
 real.visible=false;fractureLayer.visible=false;cloud.visible=false;
 if(reconstructionCloud)reconstructionCloud.visible=true;
 if(fracturePointCloud)fracturePointCloud.visible=true;
 marks.visible=true;drone.visible=false;
 $('layerGeometry').checked=false;$('layerPointCloud').checked=true;$('layerFractures').checked=true;$('layerFindings').checked=true;
 $('acts').style.display='none';$('leftPanel').style.display='none';$('rightPanel').style.display='none';$('tele').style.display='none';$('bottomCenter').style.display='none';$('extra').style.display='none';$('controls').style.display='none';$('reticle').style.display='none';
 $('flightStatus').textContent='3D reconstruction ready';$('aircraftStatus').textContent='3D RECONSTRUCTION READY';$('vw').textContent='Point-cloud view';
 fitSurveyModel();showResults();
}

function exportPointCloud(){
 const useDense=!!reconstructionPositions;
 const positions=useDense?reconstructionPositions:P,colors=useDense?reconstructionColors:C;
 const count=useDense?reconstructionPointCount:n;
 if(!count){toast('NO POINT RETURNS TO EXPORT');return;}
 const header=`ply\nformat ascii 1.0\nelement vertex ${count+fracturePointCount}\nproperty float x\nproperty float y\nproperty float z\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nend_header\n`;
 const lines=[];
 const writeRange=(pos,col,num)=>{for(let i=0;i<num;i++){
  const r=Math.max(0,Math.min(255,Math.round(col[i*3]*255))),g=Math.max(0,Math.min(255,Math.round(col[i*3+1]*255))),b=Math.max(0,Math.min(255,Math.round(col[i*3+2]*255)));
  lines.push(`${pos[i*3].toFixed(3)} ${pos[i*3+1].toFixed(3)} ${pos[i*3+2].toFixed(3)} ${r} ${g} ${b}`);
 }};
 writeRange(positions,colors,count);
 if(fracturePointCount)writeRange(fracturePositions,fractureColors,fracturePointCount);
 downloadFile(new Blob([header,lines.join('\n'),'\n'],{type:'application/octet-stream'}),'earthquake-survey-dense-point-cloud.ply');
 toast('DENSE POINT CLOUD EXPORTED · '+(count+fracturePointCount).toLocaleString()+' POINTS');
}
function exportSurveyGLB(){
 if(!GLTFExporter){toast('GLB EXPORTER UNAVAILABLE · CHECK INTERNET CONNECTION');return;}
 try{
  const exportRoot=new THREE.Group();exportRoot.name='Earthquake_Survey_Reconstruction';
  const town=real.clone(true);town.visible=true;town.name='Survey_Zone_Geometry';exportRoot.add(town);
  const hazardMarkers=new THREE.Group();hazardMarkers.name='Identified_Locations';
  findings.forEach(f=>{const group=new THREE.Group();group.position.set(f.x,.08,f.z);const color=markerColor(f);const mat=new THREE.MeshStandardMaterial({color,roughness:.55,metalness:.05});const ring=new THREE.Mesh(new THREE.RingGeometry(2.2,2.8,32),new THREE.MeshStandardMaterial({color,side:THREE.DoubleSide,roughness:.6}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;group.add(ring);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,3.4,8),mat);pole.position.y=1.75;group.add(pole);hazardMarkers.add(group);});exportRoot.add(hazardMarkers);
  if(reconstructionCloud){const pc=reconstructionCloud.clone();pc.name='Dense_Reconstructed_Point_Cloud';exportRoot.add(pc);}
  if(fracturePointCloud){const fc=fracturePointCloud.clone();fc.name='Ground_Fracture_Point_Cloud';exportRoot.add(fc);}
  exportRoot.updateMatrixWorld(true);
  const exporter=new GLTFExporter();
  exporter.parse(exportRoot,result=>{
   try{
    if(!(result instanceof ArrayBuffer))throw new TypeError('GLB exporter did not return an ArrayBuffer');
    const header=new DataView(result);
    if(result.byteLength<12||header.getUint32(0,true)!==0x46546c67||header.getUint32(4,true)!==2||header.getUint32(8,true)!==result.byteLength)throw new Error('GLB exporter returned an invalid binary file');
    const blob=new Blob([result],{type:'model/gltf-binary'});
    downloadFile(blob,'earthquake-survey-reconstruction.glb');toast('3D MODEL EXPORTED FOR UNITY');
   }catch(err){console.error(err);toast('GLB EXPORT FAILED · SEE CONSOLE');}
  },err=>{console.error(err);toast('GLB EXPORT FAILED · SEE CONSOLE');},{binary:true,onlyVisible:true});
 }catch(err){console.error(err);toast('3D MODEL EXPORT FAILED · SEE CONSOLE');}
}

function exportSurveyGLTF(){
 try{
  const exportRoot=new THREE.Group();exportRoot.name='Earthquake_Survey_Reconstruction';
  const town=real.clone(true);town.visible=true;town.name='Complete_Survey_Site';exportRoot.add(town);
  const pc=reconstructionCloud?reconstructionCloud.clone():null;
  if(pc){pc.name='Dense_Reconstructed_Point_Cloud';pc.visible=true;exportRoot.add(pc);}
  const fc=fracturePointCloud?fracturePointCloud.clone():null;
  if(fc){fc.name='Ground_Fracture_Point_Cloud';fc.visible=true;exportRoot.add(fc);}
  const markerGroup=new THREE.Group();markerGroup.name='Identified_Locations';
  findings.forEach(f=>{
   const group=new THREE.Group();group.position.set(f.x,.1,f.z);
   const color=markerColor(f);
   const ring=new THREE.Mesh(new THREE.RingGeometry(1.4,1.9,28),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));
   ring.rotation.x=-Math.PI/2;group.add(ring);
   const pole=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,2.8,8),new THREE.MeshStandardMaterial({color}));
   pole.position.y=1.4;group.add(pole);markerGroup.add(group);
  });
  exportRoot.add(markerGroup);exportRoot.updateMatrixWorld(true);
  const exporter=new GLTFExporter();
  exporter.parse(exportRoot,result=>{
   const blob=new Blob([JSON.stringify(result)],{type:'model/gltf+json'});
   downloadFile(blob,'earthquake-survey-reconstruction.gltf');
   toast('GLTF SCENE EXPORTED');
  },err=>{console.error(err);toast('GLTF EXPORT FAILED · SEE CONSOLE');},{binary:false,onlyVisible:true});
 }catch(err){console.error(err);toast('GLTF EXPORT FAILED · SEE CONSOLE');}
}

function exportSurveyMetadata(){
 const metadata={
  project:'Natural Disaster Survey System',scenario:'Earthquake damage assessment',
  coordinateSystem:'Local Cartesian coordinates; X and Z are horizontal metres; Y is elevation in metres; origin is the centre of the survey sector.',
  surveyBounds:{minX:-60,maxX:60,minZ:-60,maxZ:60,units:'metres'},
  survey:{coveragePercent:Math.round(cell.reduce((a,v)=>a+(v?1:0),0)/9),rawSensorReturns:n,reconstructedPointCount:reconstructionPointCount+fracturePointCount,structuresObserved:seen().length,structuresInModel:bld.length},
  findings:findings.map(f=>({id:f.id,type:f.type,label:f.label,priority:f.severity,position:{x:+f.x.toFixed(2),y:0,z:+f.z.toFixed(2)},simulatedConfidencePercent:f.confidence,evidence:f.evidence,source:f.source})),
  survivorCues:people.map((p,i)=>({id:'SURV-'+String(i+1).padStart(2,'0'),position:{x:+p.x.toFixed(2),y:0,z:+p.z.toFixed(2)},scanStatus:p.hits>=10?'POSSIBLE_CUE_REGISTERED':'NOT_CONFIRMED',simulatedSensorHits:+p.hits.toFixed(1),associatedStructure:collapsedForPeople[i]?.id!==undefined?`STRUCT-${String(collapsedForPeople[i].id+1).padStart(2,'0')}`:null})),
  disclaimer:'Synthetic demonstration data only. Findings are not real emergency intelligence or validated structural assessments.'
 };
 downloadFile(new Blob([JSON.stringify(metadata,null,2)],{type:'application/json'}),'earthquake-survey-metadata.json');toast('SURVEY METADATA EXPORTED');
}

const mc=$('map').getContext('2d');
function drawMap(){
  mc.clearRect(0,0,240,240);mc.fillStyle='#1a272c';mc.fillRect(0,0,240,240);
  for(let z=0;z<NC;z++)for(let x=0;x<NC;x++){mc.fillStyle=MC[cell[x+z*NC]];mc.fillRect(x*8,z*8,8,8)}
  mc.strokeStyle='rgba(220,225,220,.12)';mc.lineWidth=1;for(let i=0;i<=NC;i+=5){mc.beginPath();mc.moveTo(i*8,0);mc.lineTo(i*8,240);mc.stroke();mc.beginPath();mc.moveTo(0,i*8);mc.lineTo(240,i*8);mc.stroke();}
  if(currentTarget){mc.strokeStyle='#d6a35c';mc.lineWidth=2;mc.beginPath();mc.arc((currentTarget.x+60)*2,(currentTarget.z+60)*2,5,0,Math.PI*2);mc.stroke();}
  // Survivor cue layer: amber markers are simulated possible-person locations;
  // brighter markers indicate the scan footprint has registered that cue.
  for(const person of people){
    const x=(person.x+60)*2,z=(person.z+60)*2,found=person.hits>=10;
    mc.beginPath();mc.arc(x,z,found?5.2:3.8,0,Math.PI*2);
    mc.fillStyle=found?'#f0c36f':'rgba(225,184,113,.62)';mc.fill();
    mc.strokeStyle=found?'#fff0c7':'rgba(20,28,32,.9)';mc.lineWidth=found?1.8:1;mc.stroke();
    if(found){mc.fillStyle='#172027';mc.font='bold 8px Arial';mc.textAlign='center';mc.textBaseline='middle';mc.fillText('S',x,z+.2);}
  }
  mc.save();mc.translate((pos.x+60)*2,(pos.z+60)*2);mc.rotate(-yaw);mc.fillStyle='#e8ece8';mc.beginPath();mc.moveTo(0,-8);mc.lineTo(5,6);mc.lineTo(0,4);mc.lineTo(-5,6);mc.closePath();mc.fill();mc.restore();
  mc.strokeStyle='#829095';mc.lineWidth=2;mc.strokeRect(1,1,238,238);
}
let last=performance.now();
function loop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(st==='fly'&&!paused)step(dt);
  drone.position.set(pos.x,pos.y+Math.sin(now*.0032)*.025,pos.z);
  drone.rotation.set(flightPitch,yaw,flightRoll,'YXZ');
  // The camera gimbal compensates for most airframe movement, as a real survey payload would.
  gimbal.rotation.x=-flightPitch*.82;gimbal.rotation.z=-flightRoll*.82;
  drone.visible=st!=='result';
  rot.forEach((r,i)=>r.rotation.y+=(st==='fly'&&!paused?92:8)*dt*(i%2?1:-1));
  cone.rotation.y+=dt*.45;
  dustVolumes.forEach((d,i)=>{d.mesh.position.y=d.base.y+.18*Math.sin(now*.00055+d.phase);d.mesh.position.x=d.base.x+.12*Math.sin(now*.00032+d.phase);d.material.opacity=.025+.018*(.5+.5*Math.sin(now*.0007+d.phase));});
  const ringPulse=.88+.12*Math.sin(now*.0045);
  if(scanRing.scale.x<1.9)scanRing.scale.setScalar(Math.max(ringPulse,scanRing.scale.x*.985));else scanRing.scale.multiplyScalar(.965);
  scanRing.material.opacity=st==='fly'&&!paused?.32+.18*Math.sin(now*.007):.1;
  scanBeam.visible=st==='fly'&&!paused;
  if(currentTarget){const y=.5+Math.sin(now*.006)*.4;targetGroup.children[0]?.position.set(currentTarget.x,y,currentTarget.z);}
  if(st==='result'){
    if(cameraMove){
      const raw=Math.min(1,(now-cameraMove.start)/cameraMove.duration),t=raw*raw*(3-2*raw);
      resultFocus.lerpVectors(cameraMove.fromFocus,cameraMove.toFocus,t);
      az=THREE.MathUtils.lerp(cameraMove.fromAz,cameraMove.toAz,t);
      el=THREE.MathUtils.lerp(cameraMove.fromEl,cameraMove.toEl,t);
      dist=THREE.MathUtils.lerp(cameraMove.fromDist,cameraMove.toDist,t);
      if(raw>=1)cameraMove=null;
    }else if(!drag&&!locationFocused)az+=.055*dt;
    cam.position.set(resultFocus.x+Math.sin(az)*Math.cos(el)*dist,resultFocus.y+Math.sin(el)*dist,resultFocus.z+Math.cos(az)*Math.cos(el)*dist);
    cam.lookAt(resultFocus);
  }else{
    const c=Math.cos(yaw),s=Math.sin(yaw);
    let desired,look;
    if(cameraMode===1){desired=new THREE.Vector3(pos.x-s*1.4,pos.y+1.2,pos.z-c*1.4);look=new THREE.Vector3(pos.x-s*28,pos.y-1,pos.z-c*28);}
    else if(cameraMode===2){desired=new THREE.Vector3(pos.x,pos.y+34,pos.z+.1);look=new THREE.Vector3(pos.x,0,pos.z);}
    else{desired=new THREE.Vector3(pos.x+s*11,pos.y+6,pos.z+c*11);look=new THREE.Vector3(pos.x-s*4,pos.y-3,pos.z-c*4);}
    cam.position.lerp(desired,1-Math.exp(-5*dt));cam.lookAt(look);
  }
  let cov=0;for(const v of cell)if(v)cov++;
  $('cv').textContent=Math.round(cov/9)+'%';$('bn').textContent=seen().length;
  $('bt').textContent=Math.round(bat)+'%';$('batf').style.width=bat+'%';
  $('batf').style.background=bat<25?'#c96b5b':bat<50?'#c49a5a':'#88aa85';
  $('al').textContent=pos.y.toFixed(0);$('sp').textContent=Math.hypot(vel.x,vel.z).toFixed(1);$('pt').textContent=n.toLocaleString();
  const bankDeg=THREE.MathUtils.radToDeg(flightRoll),pitchDeg=THREE.MathUtils.radToDeg(flightPitch);
  $('attitudeHorizon').style.transform=`translateY(${pitchDeg*.22}px) rotate(${-bankDeg}deg)`;
  $('attitudeReadout').textContent=`${bankDeg>0?'+':''}${bankDeg.toFixed(0)}° BANK`;
  $('objBuildings').textContent=seen().length+'/'+bld.length;
  $('objCoverage').textContent=Math.round(cov/9)+'%';
  $('objInspected').textContent=inspected.size;
  $('objBattery').textContent=Math.round(bat)+'%';
  drawMap();renderer.render(scene,cam);requestAnimationFrame(loop);
}
reset();requestAnimationFrame(loop);