/* Accessory pictures for ma_shelf.html. Units are meters, X along the row, Z towards the viewer.
   Shapes follow the Promet assembly guide and brochures; the part itself is blue, the rack is grey.
   Usage: load three-r160.js and this file in a page, call drawPart(name) from partNames(), and save the
   returned canvas as an 800x600 WebP into PART_PICTURES. */
(function(){
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const paint=(c,r=.5,m=.05)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:THREE.DoubleSide});
const M={steel:paint(0xe3e6e8,.5),inner:paint(0xc6cbcf,.6),part:paint(0x2f74ea,.4),slot:paint(0x4b545c,.9),zinc:paint(0xb9bec4,.3,.75),dark:paint(0x23282d,.55),black:paint(0x15181b,.4),wood:paint(0xc79a5e,.6),paper:paint(0xf7f7f4,.9),ply:paint(0x8f6636,.7),cover:[0x2b3036,0xe4e6e8,0x7c868f].map(c=>paint(c,.65))};
let root;
const add=(geo,mat,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;root.add(m);return m};
const box=(mat,x0,x1,y0,y1,z0,z1)=>add(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),mat,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
const rod=(mat,a,b,r,seg=28)=>{const d=b.clone().sub(a),m=add(new THREE.CylinderGeometry(r,r,d.length(),seg),mat);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m};
// A closed outline in the plane (u,v), pulled along the third axis.
const plate=(mat,pts,t,bevel=0)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1]))),m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2}),mat);m.castShadow=m.receiveShadow=true;root.add(m);return m};
const T=.0015;
// Solid upright with 20 mm perforation along both edges.
function upright(x,y0,y1,z0,z1,mat=M.steel){
  box(mat,x-.001,x+.001,y0,y1,z0,z1);[z0,z1].forEach((z,i)=>{const s=i?-1:1;box(mat,x-.014,x+.014,y0,y1,z-(i?T:0),z+(i?0:T))});
  const n=Math.floor((y1-y0-.04)/.02),slots=new THREE.InstancedMesh(new THREE.BoxGeometry(.0032,.005,.016),M.slot,n*2),m=new THREE.Matrix4();
  for(let i=0;i<n;i++)[z0+.045,z1-.045].forEach((z,k)=>slots.setMatrixAt(i*2+k,m.makeTranslation(x,y0+.03+i*.02,z)));root.add(slots);
}
// Shelf tray: top sheet with 30 mm folded edges. y is the top surface.
function shelf(x0,x1,y,z0,z1,mat=M.steel,h=.03){
  const g=.002;x0+=g;x1-=g;box(mat,x0,x1,y-T,y,z0,z1);box(mat,x0,x1,y-h,y,z1-T,z1);box(mat,x0,x1,y-h,y,z0,z0+T);box(mat,x0,x0+T,y-h,y,z0,z1);box(mat,x1-T,x1,y-h,y,z0,z1);
  box(mat,x0,x1,y-h,y-h+T,z1-.014,z1);box(mat,x0,x1,y-h,y-h+T,z0,z0+.014);box(mat,x0,x1,y-.02,y,(z0+z1)/2-.02,(z0+z1)/2+.02);
}
let spine;
function spineTexture(){
  if(spine)return spine;const make=(bg,fg)=>{const c=document.createElement('canvas');c.width=96;c.height=400;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,96,400);g.fillStyle='#f6f6f2';g.fillRect(14,70,68,170);g.strokeStyle='#9aa3ab';g.lineWidth=2;for(let y=110;y<230;y+=24){g.beginPath();g.moveTo(22,y);g.lineTo(74,y);g.stroke()}g.fillStyle='#4b5560';g.fillRect(22,84,52,8);g.beginPath();g.arc(48,320,17,0,7);g.fillStyle='#0d0f11';g.fill();g.lineWidth=5;g.strokeStyle=fg;g.stroke();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.MeshStandardMaterial({map:t,roughness:.6})};
  return spine=[make('#2b3036','#b9c0c7'),make('#e4e6e8','#8b949c'),make('#7c868f','#dfe3e6')];
}
// Lever arch folders; dir = 1 faces the viewer, -1 faces away.
function folders(x0,count,y,zFront,dir=1,tones=[0,1,0,0,2,1]){
  const w=.072,h=.318,d=.285;for(let i=0;i<count;i++){const k=tones[i%tones.length],a=x0+i*(w+.003),z=zFront-dir*.004,body=M.cover[k],zc=z-dir*d/2;
    [a,a+w-.003].forEach(x=>box(body,x,x+.003,y,y+h,Math.min(z,z-dir*d),Math.max(z,z-dir*d)));
    const s=new THREE.Mesh(new THREE.PlaneGeometry(w,h),spineTexture()[k]);s.position.set(a+w/2,y+h/2,z);if(dir<0)s.rotation.y=Math.PI;s.castShadow=s.receiveShadow=true;root.add(s);
    box(M.paper,a+.006,a+w-.006,y+.006,y+h-.012,Math.min(z-dir*.01,z-dir*(d-.008)),Math.max(z-dir*.01,z-dir*(d-.008)))}
}
// Spring clip from the guide: seat on top, hook into the slot, tongue below. Faces +X.
function clip(x,y,z,mat=M.part){
  const w=.017,t=.0013,strip=(pts,z0,z1)=>{const c=pts.map(p=>V(p[0],p[1],0)),out=[],inn=[];c.forEach((p,i)=>{const a=c[Math.max(0,i-1)],b=c[Math.min(c.length-1,i+1)],d=b.clone().sub(a).normalize(),n=V(-d.y,d.x,0);out.push([p.x+n.x*t/2,p.y+n.y*t/2]);inn.unshift([p.x-n.x*t/2,p.y-n.y*t/2])});const m=plate(mat,[...out,...inn],z1-z0);m.position.set(x,y,z+z0)};
  const curve=(cx,cy,r,a0,a1)=>Array.from({length:9},(_,i)=>{const a=(a0+(a1-a0)*i/8)*Math.PI/180;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]});
  strip([[.018,.0012],[.0062,0],...curve(.0062,-.002,.002,90,180),[.0042,-.006]],-w/2,w/2);
  [[-w/2,-w/2+.005],[w/2-.005,w/2]].forEach(s=>strip([[.0042,-.006],[.0042,-.015],...curve(.0012,-.015,.003,0,-180),[-.0018,-.008],[-.005,-.004]],...s));
  strip([[-.005,-.009],[.002,-.009],...curve(.002,-.011,.002,90,0),[.004,-.021]],-.0032,.0032);
}
// Soft handwheel (390 mm) with a folding chrome handle; the lock and the brake lever are below it, as in the designer's model.
function handwheel(x,y,z,R=.195){
  const t=.0155,p=.055,spoke=(a,b)=>{const m=rod(M.black,a,b,.02);m.scale.z=.45;return m};
  add(new THREE.TorusGeometry(R-t,t,24,100),M.black,x,y,z+p);[30,150,270].forEach(d=>{const a=d*Math.PI/180;spoke(V(x+Math.cos(a)*.02,y+Math.sin(a)*.02,z+.048),V(x+Math.cos(a)*(R-t),y+Math.sin(a)*(R-t),z+p))});
  rod(M.black,V(x,y,z),V(x,y,z+.03),.02,40);rod(M.black,V(x,y,z+.026),V(x,y,z+.062),.04,48);add(new THREE.SphereGeometry(.04,40,24),M.black,x,y,z+.06).scale.z=.45;
  const a=284*Math.PI/180,hx=x+Math.cos(a)*(R-.02),hy=y+Math.sin(a)*(R-.02);rod(M.zinc,V(hx,hy,z+p-.006),V(hx,hy,z+p+.022),.013);rod(M.zinc,V(hx,hy,z+p+.02),V(hx,hy,z+.138),.0095);
  const k=y-.235;rod(M.zinc,V(x,k,z),V(x,k,z+.007),.0165);rod(M.zinc,V(x,k,z+.007),V(x,k,z+.012),.009);box(M.zinc,x-.0015,x+.0015,k-.009,k+.009,z+.012,z+.036);rod(M.zinc,V(x,k-.05,z),V(x,k-.05,z+.022),.01);rod(M.zinc,V(x-.006,k-.05,z+.017),V(x+.05,k-.05,z+.017),.0055);
}
// End panel of a row with corners cut at 45 degrees, turned to the viewer (+Z).
function endPanel(x0,x1,y0,y1,z,mat){
  const r=.027,s=[[x0,-.11],[x0,-r],[x0+r,0],[x1-r,0],[x1,-r],[x1,-.11]];
  const inner=s.map(p=>[p[0]+(p[0]<(x0+x1)/2?.002:-.002),p[1]-.002]).reverse(),m=plate(mat,[...s,...inner],y1-y0);m.rotation.x=-Math.PI/2;m.position.set(0,y0,z);m.scale.y=-1;
}
// End view of a mobile row: uprights of both halves behind the panel, base and rail.
function rowBehind(x0,x1,y0,y1,z,len=1.1){
  const c=(x0+x1)/2;[[x0+.02,c-.006],[c+.006,x1-.02]].forEach(([a,b],k)=>{
    [z-.1,z-len].forEach(q=>box(M.steel,a,b,y0,y1,q-.0015,q+.0015));for(let y=y0+.03;y<=y1+.01;y+=.37){box(M.steel,a,b,Math.min(y,y1)-.0015,Math.min(y,y1),z-len,z-.1);const e=k?b:a;box(M.steel,e-.001,e+.001,Math.min(y,y1)-.03,Math.min(y,y1),z-len,z-.1);
      if(y<y1-.3)for(let i=0;i<11;i++){const q=z-.14-i*.082,o=k?-1:1;box(M.cover[[0,1,0,2,0,1][i%6]],Math.min(e+o*.012,e+o*.29),Math.max(e+o*.012,e+o*.29),y,y+.318,q-.074,q)}}});
}
const S={};
// ---- scenes: camera [position, target, field of view] ----
S.clip=()=>{upright(0,-.2,.2,-.17,.17);[.125,-.125].forEach(z=>clip(.001,-.0375+.001,z));shelf(.004,.42,.052,-.155,.155,M.steel);return[V(.27,.0,.36),V(.022,-.026,.112),19]};
S.shelf=()=>{const w=1,d=.3;[0,w].forEach(x=>upright(x,-.46,.62,0,d));shelf(0,w,-.4,0,d);shelf(0,w,.5,0,d);folders(.03,12,-.4,d);shelf(0,w,.03,0,d,M.part);[.045,d-.045].forEach(z=>{clip(.002,.0,z)});return[V(-.55,.95,2.35),V(.5,.05,.12),25]};
S.rear=()=>{const w=1,d=.3;[0,w].forEach(x=>upright(x,-.46,.86,0,d));[-.4,-.03,.34,.71].forEach(y=>shelf(0,w,y,0,d));[-.4,-.03,.34].forEach(y=>folders(.03,12,y,d-.005));
  box(M.part,.008,w-.008,-.05,.32,-.008,-.006);box(M.part,.008,w-.008,.306,.32,-.02,-.006);box(M.part,.008,w-.008,-.05,-.038,-.02,-.006);[.03,w-.03].forEach(x=>[.26,.01].forEach(y=>rod(M.zinc,V(x,y,-.008),V(x,y,-.013),.007)));return[V(1.55,.85,-2.3),V(.5,.13,.1),25]};
const pair=(body)=>{const w=.92,d=.3,g=.012;[-1,1].forEach(s=>{const z=[s*g,s*(g+d)].sort((a,b)=>a-b);upright(w,-.08,.42,...z);[0,.4].forEach((y,i)=>{if(i===0)shelf(.04,w,y,...z)});folders(.36,7,0,s*(g+d),s,s>0?[0,1,0,0,2,1]:[2,0,1,0])});body(w);return[V(-1.15,.78,1.02),V(.44,.13,0),25]};
S.middle=()=>pair(w=>{box(M.part,.04,w-.004,0,.37,-.001,.001);box(M.part,.04,w-.004,.358,.37,-.011,.001)});
S.strip=()=>pair(w=>{[-1,1].forEach(s=>{const a=s*.018,b=s*.0165;box(M.part,.04,w-.004,0,.085,Math.min(a,b),Math.max(a,b));box(M.part,.04,w-.004,.083,.085,Math.min(a,s*.03),Math.max(a,s*.03))})});
S.divider=()=>{const w=1,d=.4;[0,w].forEach(x=>upright(x,-.12,.44,0,d));shelf(0,w,0,0,d);[.03,.405,.63].forEach((x,i)=>{const p=plate(M.part,[[.02,0],[.375,0],[.375,.14],[.3,.215],[.02,.215]],.0018);p.rotation.y=-Math.PI/2;p.position.set(x+[.232,0,.156][i],0,0);box(M.part,x+[.232,0,.156][i]-.001,x+[.232,0,.156][i]+.06,.0005,.002,.02,.375)});folders(.03,3,0,d-.01);folders(.41,1,0,d-.01,1,[1]);folders(.485,1,0,d-.01);folders(.56,1,0,d-.01,1,[2]);folders(.635,2,0,d-.01,1,[0,1]);return[V(.98,.62,1.75),V(.47,.12,.2),25]};
S.hanger=()=>{const w=1,d=.6;[0,w].forEach(x=>upright(x,-.55,.42,0,d));shelf(0,w,.4,0,d);const y=.27,z=d/2;rod(M.part,V(.006,y,z),V(w-.006,y,z),.0125);[.002,w-.008].forEach(x=>rod(M.part,V(x,y,z),V(x+.006,y,z),.03));
  [.3,.4,.55,.7].forEach((x,i)=>{const hook=new THREE.CatmullRomCurve3([V(x,y-.02,z+.016),V(x,y+.008,z+.018),V(x,y+.0165,z),V(x,y+.006,z-.02),V(x,y-.03,z-.004),V(x,y-.07,z)]);add(new THREE.TubeGeometry(hook,40,.0022,10),M.zinc);
    const arm=new THREE.CatmullRomCurve3([V(x,y-.165,z-.21),V(x,y-.11,z-.12),V(x,y-.068,z-.02),V(x,y-.068,z+.02),V(x,y-.11,z+.12),V(x,y-.165,z+.21)]);const a=add(new THREE.TubeGeometry(arm,60,.011,14),M.wood);rod(M.wood,V(x,y-.158,z-.2),V(x,y-.158,z+.2),.005)});return[V(-.62,.12,1.95),V(.5,.12,.28),26]};
const slides=(w,d,y,out)=>[.006,w-.016].forEach(x=>{box(M.zinc,x,x+.01,y-.05,y-.012,.01,d);box(M.zinc,x+.002,x+.008,y-.045,y-.017,d-.02,d+out-.02)});
S.pullout=()=>{const w=1,d=.4,out=.27;[0,w].forEach(x=>upright(x,-.5,.52,0,d));shelf(0,w,-.42,0,d);shelf(0,w,.44,0,d);folders(.03,12,-.42,d-.02);slides(w,d,.05,out);shelf(.016,w-.016,.05,out,d+out,M.part,.045);return[V(-.7,.85,2.35),V(.48,.02,.34),26]};
S.drawer=()=>{const w=1,d=.4,out=.29,z0=out,z1=d+out,y=-.02,h=.1;[0,w].forEach(x=>upright(x,-.5,.52,0,d));shelf(0,w,-.42,0,d);shelf(0,w,.44,0,d);shelf(0,w,.1,0,d);folders(.03,12,-.42,d-.02);slides(w,d,y+.07,out);
  const a=.02,b=w-.02;box(M.part,a,b,y-.001,y+.001,z0,z1);[a,b].forEach(x=>box(M.part,x-.001,x+.001,y,y+h-.02,z0,z1));box(M.part,a,b,y,y+h-.02,z0,z0+.002);box(M.part,.004,w-.004,y-.012,y+h,z1,z1+.018);box(M.zinc,.36,.64,y+.05,y+.062,z1+.034,z1+.04);[.37,.63].forEach(x=>rod(M.zinc,V(x,y+.056,z1+.016),V(x,y+.056,z1+.036),.005));
  for(let i=0;i<3;i++)box(M.paper,.1+i*.28,.1+i*.28+.21,y+.002,y+.03+i*.012,z0+.08,z1-.035);return[V(-.6,.98,2.3),V(.48,-.02,.36),26]};
S.doors=()=>{const w=1,d=.4,H=1.95;[0,w].forEach(x=>upright(x,0,H,0,d));for(let i=0;i<6;i++){const y=.06+i*.37;shelf(0,w,Math.min(y,H-.005),0,d);if(i<5)folders(.03,12,y,d-.03)}box(M.steel,0,w,0,.05,0,d);
  const leaf=(hx,dir,ang)=>{const g=new THREE.Group(),keep=root;root=g;box(M.part,0,.497,.01,H-.005,-.009,.009);root=keep;const L=root;g.children[0].castShadow=true;g.position.set(hx,0,d+.012);g.scale.x=dir;g.rotation.y=ang;L.add(g);return g};
  const l=leaf(0,1,0),r=leaf(w,-1,1.92);const keep=root;root=l;rod(M.zinc,V(.455,.98,.008),V(.455,.98,.024),.014);box(M.zinc,.449,.461,.93,.99,.024,.03);root=keep;return[V(-1.15,1.75,4.5),V(.63,.95,.3),28]};
S.frame=()=>{const y0=.75,y1=1.95;rowBehind(0,.633,y0,y1,.0);endPanel(0,.633,y0,y1,0,M.steel);handwheel(.317,1.12,0);const x0=.21,x1=.424,a=1.45,b=1.6,t=.016;[[x0-t,x1+t,b,b+t],[x0-t,x1+t,a-t,a],[x0-t,x0,a,b],[x1,x1+t,a,b]].forEach(r=>box(M.part,...r,.0,.009));
  const c=document.createElement('canvas');c.width=856;c.height=600;const g=c.getContext('2d');g.fillStyle='#fbfbf9';g.fillRect(0,0,856,600);g.fillStyle='#1d242b';g.font='700 104px Arial';g.textAlign='center';g.fillText('Договоры',428,250);g.font='400 78px Arial';g.fillText('2024, А–Д',428,400);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;add(new THREE.PlaneGeometry(x1-x0,b-a),new THREE.MeshStandardMaterial({map:tx,roughness:.8}),(x0+x1)/2,(a+b)/2,.003);return[V(-.5,1.72,1.75),V(.36,1.38,-.05),27]};
S.tensioner=()=>{const y=0;[[-.4,-.006],[.006,.4]].forEach(([a,b])=>{box(M.steel,a,b,-.4,.4,-.03,-.028);const m=new THREE.Matrix4(),s=new THREE.InstancedMesh(new THREE.BoxGeometry(.016,.005,.003),M.slot,78);for(let i=0;i<39;i++)[a<0?-.045:.045,a<0?-.355:.355].forEach((x,k)=>s.setMatrixAt(i*2+k,m.makeTranslation(x,-.38+i*.02,-.0275)));root.add(s)});
  box(M.part,-.17,.17,-.085,.085,-.002,0);[-.085,.083].forEach(v=>box(M.part,-.17,.17,v,v+.002,-.026,0));[[-.145,.06],[.145,.06],[-.145,-.06],[.145,-.06]].forEach(([u,v])=>add(new THREE.CylinderGeometry(.0095,.0095,.007,6),M.zinc,u,v,.004).rotation.x=Math.PI/2);
  box(M.part,-.065,.065,-.06,.06,0,.002);box(M.part,-.055,.055,-.042,.042,0,.05);[[-.05,.052],[.05,.052],[-.05,-.052],[.05,-.052]].forEach(([u,v])=>rod(M.zinc,V(u,v,.002),V(u,v,.007),.006));
  const gear=(x,yy,z,r,n,mat)=>{const p=[];for(let i=0;i<n;i++)[[0,r*.84],[.3,r*.84],[.42,r],[.58,r],[.7,r*.84]].forEach(([k,q])=>{const a=(i+k)/n*Math.PI*2;p.push([Math.cos(a)*q,Math.sin(a)*q])});plate(mat,p,.007).position.set(x,yy,z)};gear(.025,0,.055,.034,11,M.zinc);rod(M.zinc,V(.025,0,.04),V(.025,0,.074),.009);gear(.0,-.27,.055,.075,24,M.dark);rod(M.zinc,V(0,-.27,-.02),V(0,-.27,.075),.014);
  // Chain: up from the drive sprocket, over the tensioner sprocket.
  const path=[];for(let i=0;i<=24;i++){const a=(180+i*180/24)*Math.PI/180;path.push(V(Math.cos(a)*.075,-.27+Math.sin(a)*.075,.0585))}path.push(V(.059,0,.0585),V(.072,.42,.0585));path.unshift(V(-.075,.42,.0585));const curve=new THREE.CurvePath();for(let i=1;i<path.length;i++)curve.add(new THREE.LineCurve3(path[i-1],path[i]));
  const len=curve.getLength(),n=Math.floor(len/.0127);for(let i=0;i<n;i++){const p=curve.getPointAt(i/n),q=curve.getPointAt(Math.min(1,(i+1)/n));rod(M.dark,p.clone().setZ(.052),p.clone().setZ(.066),.0042,12);[.0525,.0645].forEach(z=>{const m=box(M.dark,-.0085,.0085,-.0046,.0046,-.0008,.0008);m.position.set((p.x+q.x)/2,(p.y+q.y)/2,z);m.rotation.z=Math.atan2(q.y-p.y,q.x-p.x)})}return[V(-.42,.24,.82),V(.0,-.02,0),30]};
S.panel_mobile=()=>{rowBehind(0,.633,.09,1.98,0);box(M.steel,.02,.613,.024,.095,-1.1,-.1);endPanel(0,.633,.06,1.985,0,M.part);handwheel(.317,1.12,0);return[V(-1.9,1.55,3.6),V(.16,.97,-.4),29]};
S.panel_fixed=()=>{rowBehind(0,.633,.05,1.98,0);endPanel(0,.633,0,1.985,0,M.part);return[V(-1.9,1.55,3.6),V(.16,.97,-.4),29]};
S.panel_extra=()=>{rowBehind(0,.633,.09,2.72,0);box(M.steel,.02,.613,.024,.095,-1.1,-.1);endPanel(0,.633,.06,1.96,0,M.steel);endPanel(0,.633,1.964,2.725,0,M.part);handwheel(.317,1.12,0);return[V(-2.5,2.1,4.7),V(.16,1.34,-.4),30]};

// ---- rails and raised floor: cross-sections from the app's floor scheme, mm, X across the rail, Z along it ----
const arc=(cx,cy,r,a0,a1,n=14)=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]});
const bar=(mat,pts,x,y,z0,z1)=>plate(mat,pts.map(p=>[p[0]/1000,p[1]/1000]),z1-z0).position.set(x,y,z0);
const RAIL=[[-37.5,0],[-9.5,0],[-8,1.5],[-8,6],...arc(0,6,8,180,0).slice(1),[8,1.5],[9.5,0],[37.5,0],[37.5,2.6],[13,2.6],...arc(13,5,2.4,270,180,5),...arc(0,6.4,10.6,0,180),...arc(-13,5,2.4,0,-90,5),[-37.5,2.6]];
const PROFILE=[[-58,0],[38,0],[38,1.8],[-56.2,1.8],[-56.2,17.2],[-46,17.2],[-46,14],[-44.2,14],[-44.2,19],[-58,19]];
const RAMP=[[0,0],[12,0],[53,17],[66,17],[66,19],[52.6,19],[11.6,2],[0,2]],FLOOR_RAMP=[[0,0],[15,0],[131,41],[146,41],[146,43],[130.6,43],[14.6,2],[0,2]];
const bolts=(x,y,z0,z1,step=.2)=>{for(let z=z1-.06;z>z0;z-=step)[-.024,.024].forEach(d=>{add(new THREE.CylinderGeometry(.0065,.0065,.0045,6),M.zinc,x+d,y+.005,z);add(new THREE.CylinderGeometry(.009,.009,.0012,20),M.zinc,x+d,y+.0032,z)})};
function rail(x,y,z0,z1,o={}){if(o.profile)bar(o.profile===true?M.zinc:o.profile,PROFILE,x,y,z0,z1);const h=y+(o.profile?.0018:0);bar(o.mat||M.zinc,RAIL,x,h,z0,z1);bolts(x,h,z0,z1)}
// Grooved roller in the box of the mobile base, standing on the rail.
function roller(x,y,z){
  const R=.0375,p=[[.012,-.026],[R+.006,-.026],[R+.006,-.021],[R,-.018],[R,-.0125],...arc(R+.0015,0,.0112,250,110,12).map(q=>[q[0],q[1]]),[R,.0125],[R,.018],[R+.006,.021],[R+.006,.026],[.012,.026]].map(q=>new THREE.Vector2(q[0],q[1])),m=add(new THREE.LatheGeometry(p,64),M.black,x,y+.0168+.0265,z);m.rotation.z=Math.PI/2;
  rod(M.zinc,V(x-.045,y+.0433,z),V(x+.045,y+.0433,z),.0095);[-.036,.036].forEach(d=>box(M.steel,x+d-.001,x+d+.001,y+.026,y+.126,z-.3,z+.055));box(M.steel,x-.037,x+.037,y+.124,y+.126,z-.3,z+.055);
}
S.rail=()=>{rail(0,0,-1.6,.12,{mat:M.part});roller(0,0,-.19);return[V(-.3,.27,.62),V(.0,.03,-.06),24]};
// Channel beside the outer rail, 92 mm from its axis, section after the designer's model.
S.antitip=()=>{rail(0,0,-1.6,.12);const half=[[22.2,0],[21.4,2.2],[18.1,7.1],[12.2,12],[4.9,14.9],[4.5,12.3],[9.5,10.1],[12,5.1],[11.5,3.5]];bar(M.part,[...half,...half.map(([x,y])=>[-x,y]).reverse()],.092,0,-1.6,.12);roller(0,0,-.26);return[V(-.2,.3,.6),V(.04,.02,-.02),21]};
S.antitip_ramp=()=>{rail(0,0,-1.6,.12,{profile:true});roller(0,0,-.26);bar(M.part,RAMP,-.121,0,-1.6,.1);return[V(-.3,.27,.6),V(-.04,.022,-.03),24]};
// Rubber block in a steel channel, 10 mm beyond the rail end, bolted to the floor (sizes from the designer's model).
S.stop=()=>{rail(0,0,-1.6,.02);const z0=.03,z1=.15,m=(z0+z1)/2;box(M.zinc,-.012,.012,0,.002,z0,z1);[-1,1].forEach(s=>box(M.zinc,Math.min(s*.01,s*.012),Math.max(s*.01,s*.012),0,.033,z0+.012,z1-.012));box(M.part,-.01,.01,.003,.048,m-.04,m+.04);[-.02,.02].forEach(d=>rod(M.zinc,V(-.0165,.018,m+d),V(.0165,.018,m+d),.006,6));[z0+.006,z1-.006].forEach(z=>add(new THREE.CylinderGeometry(.0045,.0045,.004,6),M.dark,0,.004,z));return[V(-.24,.2,.44),V(0,.018,.05),24]};
// Raised floor cut across the rails; the upper layers start further back so that every layer shows.
function raised(blue={}){
  const y=.025,z0=-1.2,wood=blue.pad||M.wood,board=M.paper;[[-.159,.041],[.22,.42],[.6,.8]].forEach(([a,b])=>{box(wood,a,b,0,y,z0,.06);if(!blue.pad)[.0085,.0165].forEach(h=>box(M.ply,a-.0002,b+.0002,h-.0011,h+.0011,z0,.0603))});
  rail(0,y,z0,.0,{profile:true});rail(.702,y,z0,.0);const main=blue.main||board,side=blue.side||board;box(side,-.159,-.0595,y,y+.016,z0,-.06);box(main,.0395,.6635,y,y+.016,-.56,-.06);box(main,.0395,.6635,y,y+.016,z0,-.562);bar(blue.ramp||M.zinc,FLOOR_RAMP,-.29,0,z0,-.03);
}
S.floor_panel=()=>{raised({main:M.part});return[V(-.5,.66,1.05),V(.25,.0,-.3),29]};
S.floor_side=()=>{raised({side:M.part});return[V(-.42,.36,.55),V(-.07,.02,-.13),24]};
S.floor_ramp=()=>{raised({ramp:M.part});return[V(-.52,.34,.52),V(-.12,.02,-.13),25]};
S.floor_pad=()=>{raised({pad:M.part});return[V(-.42,.5,1.05),V(.25,.0,-.17),29]};

// ---- soft daylight: many shadowed light directions averaged in linear space ----
let renderer,env;
window.partNames=()=>Object.keys(S);
window.drawPart=(name,W=1280,H=960,N=90)=>{
  if(!renderer){renderer=new THREE.WebGLRenderer({antialias:false});renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
    const room=new THREE.Scene();room.background=new THREE.Color(0xaeb6bd);const glow=(x,y,z,w,h,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(k,k,k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)};glow(0,8,0,9,9,5);glow(-8,3,5,5,7,3);glow(8,2,3,3,7,1.6);env=new THREE.PMREMGenerator(renderer).fromScene(room,.03).texture}
  const scene=new THREE.Scene();scene.environment=env;root=new THREE.Group();scene.add(root);
  const [pos,target,fov]=S[name](),cam=new THREE.PerspectiveCamera(fov,W/H,.02,60);cam.position.copy(pos);cam.lookAt(target);cam.updateMatrixWorld();
  const bounds=new THREE.Box3().setFromObject(root),c=bounds.getCenter(V(0,0,0)),R=bounds.getSize(V(0,0,0)).length()/2+.02;
  Object.values(M).flat().forEach(m=>m.envMapIntensity=m.metalness>.5?1:.16);(spine||[]).forEach(m=>m.envMapIntensity=.16);
  const floorOn=/^(rail|antitip|stop|floor_)/.test(name)||['doors','panel_mobile','panel_fixed','panel_extra'].includes(name);let ground;if(floorOn){ground=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:.55}));ground.rotation.x=-Math.PI/2;ground.position.y=-.002;ground.receiveShadow=true;scene.add(ground)}
  const light=new THREE.DirectionalLight(0xffffff,1);light.castShadow=true;light.shadow.mapSize.set(2048,2048);light.shadow.bias=-.0002;light.shadow.normalBias=R*.0012;Object.assign(light.shadow.camera,{left:-R,right:R,top:R,bottom:-R,near:.01,far:R*4});scene.add(light,light.target,new THREE.HemisphereLight(0xffffff,0xc9ced2,.75));light.target.position.copy(c);
  renderer.setPixelRatio(1);renderer.setSize(W,H,false);const rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.FloatType}),buf=new Float32Array(W*H*4),sum=new Float32Array(W*H*4);renderer.setClearColor(0,0);
  const view=pos.clone().sub(target).setY(0).normalize(),side=V(-view.z,0,view.x);
  for(let i=0;i<N;i++){
    const key=i%3===0,u=((i*.61803398875)%1),v=(i+.5)/N;let dir;
    if(key){const a=(u-.5)*.55,b=.75+((i*.7548)%1-.5)*.4;dir=view.clone().multiplyScalar(Math.cos(a+.75)).addScaledVector(side,-Math.sin(a+.75)).multiplyScalar(Math.cos(b)).setY(Math.sin(b));light.intensity=5}
    else{const y=.06+.94*v,r=Math.sqrt(1-y*y),a=u*Math.PI*2;dir=view.clone().multiplyScalar(Math.cos(a)*r).addScaledVector(side,Math.sin(a)*r).setY(y);light.intensity=3}
    light.position.copy(c).addScaledVector(dir,R*2);cam.setViewOffset(W,H,((i*.7549)%1)-.5,((i*.5698)%1)-.5,W,H);
    renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam);renderer.readRenderTargetPixels(rt,0,0,W,H,buf);for(let k=0;k<buf.length;k++)sum[k]+=buf[k];
  }
  renderer.setRenderTarget(null);rt.dispose();
  const out=document.createElement('canvas');out.width=W;out.height=H;const g=out.getContext('2d'),im=g.createImageData(W,H),bg=[.879,.905,.93],curve=x=>{x=Math.max(0,x);x=x<.6?x:.6+.4*(1-Math.exp(-(x-.6)/.4));return 255*(x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055)};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const s=((H-1-y)*W+x)*4,d=(y*W+x)*4,a=Math.min(1,sum[s+3]/N);for(let k=0;k<3;k++)im.data[d+k]=curve(sum[s+k]/N+(1-a)*bg[k]);im.data[d+3]=255}
  g.putImageData(im,0,0);root.traverse(o=>o.geometry&&o.geometry.dispose());return out;
};
})();
