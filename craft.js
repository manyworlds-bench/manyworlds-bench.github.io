import * as T from './three.module.min.js'
const cream=0xffe8b6,red=0xc84221,gold=0xffb636,wood=0x713a23,green=0x326550,blue=0x20867e,white=0xfffae4
export function build(type,mini=false){
let root=new T.Group(),g=new T.Group();root.add(g);g.rotation.x=.32;g.rotation.y=-.28
let positions=[],colors=[],normals=[]
function add(geo,c,x,y,z,w,h,d,rz=0,ry=0){
geo.deleteAttribute('normal');geo.deleteAttribute('uv');let q=geo.index?geo.toNonIndexed():geo;q.scale(w,h,d);q.rotateY(ry);q.rotateZ(rz);q.translate(x,y,z);q.computeVertexNormals();positions.push(q.attributes.position.array);normals.push(q.attributes.normal.array);let col=new T.Color(c),rgb=new Float32Array(q.attributes.position.array.length);for(let i=0;i<rgb.length;i+=3)rgb[i]=col.r,rgb[i+1]=col.g,rgb[i+2]=col.b;colors.push(rgb)}
const box=(...a)=>add(new T.BoxGeometry(),...a),ball=(...a)=>add(new T.IcosahedronGeometry(1,0),...a),cyl=(c,x,y,z,r,h,t=r,n=10)=>add(new T.CylinderGeometry(t,r,h,n),c,x,y,z,1,1,1),cone=(c,x,y,z,r,h,n=7)=>cyl(c,x,y,z,r,h,0,n)
function tree(x,z,s,c=green){cyl(wood,x,.33*s,z,.046*s,.66*s);for(let i=0;i<3;i++)cone(i==1?0x51815a:c,x,(.44+i*.23)*s,z,(.29-.044*i)*s,.54*s)}
function flower(x,z,s){cyl(wood,x,.34*s,z,.055*s,.68*s);for(let i=0;i<6;i++)ball([0xf49986,0xfbc4ae,0xdf6961][i%3],x+Math.cos(i*2)*s*.21,s*(.74+.14*Math.sin(i*2)),z+Math.sin(i)*.14,.24*s,.22*s,.2*s)}
function hut(x,z,s){cyl(cream,x,.26*s,z,.36*s,.52*s);cone(0xd78a35,x,.73*s,z,.53*s,.55*s,12);box(wood,x,.18*s,z+.35*s,.18*s,.36*s,.04)}
function house(x,z,s,c){box(c,x,.35*s,z,.72*s,.7*s,.58*s);for(let a of [-1,1]){box(red,x+a*.22*s,.81*s,z,.58*s,.09*s,.79*s,-a*.59);box(blue,x+a*.22*s,.44*s,z+.3*s,.12*s,.16*s,.04)}box(wood,x,.2*s,z+.3*s,.17*s,.4*s,.05)}
if(type!='boat'&&type!='mountain'&&type!='forest'){
cyl(0xae7742,0,-.068,0,1.02,.14,1.07,13);cyl(cream,0,.012,0,1.08,.055,1.04,13);cyl(0xa9b963,0,.053,0,.98,.035,.99,13)}
const ink=0x222d38,rose=0xd53d64,sea=0x117b96,navy=0x194685,clay=0xaa5437,orange=0xf5822c
const ring=(c,x,y,z,r,t,rx=0)=>add(new T.TorusGeometry(r,t,mini?3:6,mini?10:28).rotateX(rx),c,x,y,z,1,1,1)
const band=(c,y,r,t=.022)=>ring(c,0,y,0,r,t,Math.PI/2)
const orb=(c,x,y,z,w,h=w,d=w)=>add(new T.SphereGeometry(1,mini?7:18,mini?5:12),c,x,y,z,w,h,d)
const tube=(c,r,...p)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v))),mini?6:24,r,mini?4:7,false),c,0,0,0,1,1,1)
function panel(c,p,z=.1,d=.04){let s=new T.Shape(p.map(([x,y])=>new T.Vector2(x,y)));s.closePath();add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),c,0,0,z,1,1,1)}
function around(n,cb){for(let i=0;i<n;i++)cb(Math.sin(i*2*Math.PI/n),Math.cos(i*2*Math.PI/n),i)}
function diamonds(y,r,c,n=12){around(n,(x,z,i)=>box(i%2?c:cream,x*r,y,z*r,.115,.115,.085,.785,i*2*Math.PI/n))}
switch(type){
case 'chullo':
cyl(red,0,.58,0,.67,.96,.46,24);cyl(rose,0,1.31,0,.46,.54,.22,24);cone(red,0,1.72,0,.22,.34);orb(orange,0,1.91,0,.13)
for(let [y,c] of [[.19,navy],[.26,white],[.34,blue],[.56,gold],[.64,navy],[.92,white],[1,sea],[1.18,orange]])band(c,y,.69-y*.215,.039)
diamonds(.45,.60,gold,18);diamonds(.79,.53,blue,14);diamonds(1.33,.35,gold,10);break
case 'angisa':
orb(rose,0,.66,0,.75,.57,.66);for(let i=0;i<5;i++)band(i%2?orange:rose,.32+i*.097,.65+.03*i,.063)
for(let a of [-1,1]){panel(a==1?sea:navy,[[0,.6],[a*.98,1.49],[a*.79,.65],[a*.32,.49]],.17,.19);panel(gold,[[0,.62],[a*.87,1.29],[a*.65,.91]],.38);for(let i=0;i<4;i++)ball(cream,a*(.22+.14*i),.68+i*.115,.48,.05,.05,.06)}
orb(gold,0,.74,.69,.21,.17,.15);break
case 'bread':
for(let i=-1;i<=1;i++){let x=i*.46;add(new T.CapsuleGeometry(.19,1.35-i*.19,6,14),i?0xcb7328:0xe39336,x,1,.03,1,1,1,-i*.19);for(let j=0;j<5;j++)box(cream,x+i*.19*(j-2)*.24,.59+j*.24,.21,.29,.047,.038,.44-i*.19)}
cyl(0xc48647,0,.43,0,.45,.72,.74,8);band(wood,.72,.72,.045);break
case 'kiosk':
box(red,0,.96,0,.86,1.83,.86);box(ink,0,.11,0,.98,.12,.98);orb(red,0,1.86,0,.64,.26,.64);box(red,0,1.78,0,1,.1,1)
for(let a of [-1,1]){box(cream,0,1.63,.44*a,.71,.15,.035);box(cream,.44*a,1.63,0,.035,.15,.71);for(let i=-1;i<=1;i++)for(let j=0;j<6;j++){let y=.4+.197*j;box(0x86bbb7,.227*i,y,.434*a,.18,.153,.024);box(0x86bbb7,.434*a,y,.227*i,.024,.153,.18)}}break
case 'jazz':
tube(gold,.056,[-.97,1.31,0],[.55,1.31,0],[.66,1,0],[.48,.78,0],[-.6,.78,0],[-.7,1.04,0],[.52,1.04,0])
for(let i=-1;i<=1;i++){cyl(0xc17b23,i*.22,1.05,.035,.083,.83);cyl(white,i*.22,1.51,.035,.09,.05)}
add(new T.CylinderGeometry(.42,.074,.52,24,1,true),gold,.72,1.04,0,1,1,1,-1.57);add(new T.CylinderGeometry(.36,.36,.02,24),0xa45820,.93,1.04,0,1,1,1,-1.57);box(wood,0,.36,0,.07,.6,.08);break
case 'drum':
for(let a of [-1,1]){cyl(clay,1*0,.91+a*.36,0,a>0?.26:.56,.74,a>0?.56:.26);cyl(cream,0,.91+a*.75,0,.61,.1);band(red,.91+a*.68,.58,.046)}
around(18,(x,z)=>tube(gold,.018,[x*.58,.24,z*.58],[x*.4,.91,z*.4],[x*.58,1.58,z*.58]));band(ink,.9,.40,.04);tube(wood,.045,[.8,.16,.2],[.79,1.1,.2],[.59,1.33,.22]);break
case 'basket':
cyl(cream,0,.55,0,.32,.93,.69,32);cone(cream,0,1.46,0,.73,.93,32)
for(let i=0;i<30;i++){let y=.12+i*.058;band([3,4,11,14,15,19,22,24].includes(i)?wood:0xdcb673,y,y<1?.29+y*.4:.73-(y-1)*.78,.022)}
diamonds(.56,.52,wood,16);diamonds(1.28,.52,wood,16);orb(wood,0,1.91,0,.075);break
case 'stool':
for(let y of [.18,1.23]){cyl(wood,0,y,0,.79,.19,.8,24);band(clay,y,.8,.028)}
around(10,(x,z,i)=>{for(let s of [-1,1]){let a=i*.628+s*.314;tube(0x854526,.068,[x*.65,.25,z*.65],[Math.sin(a)*.48,.71,Math.cos(a)*.48],[x*.65,1.16,z*.65])}});band(wood,.71,.5,.055);break
case 'jebena':
orb(0x432e29,0,.68,0,.62,.64,.62);cyl(0x432e29,0,1.46,0,.235,.78,.116);band(clay,1.85,.15,.052);for(let y of [.69,.79,.89])band(clay,y,.62-(y-.69)*.16)
tube(0x432e29,.08,[.42,.78,0],[.85,.97,0],[.78,1.43,0],[.14,1.35,0]);tube(0x432e29,.103,[-.41,.8,0],[-.71,1.16,0],[-.87,1.44,0]);break
case 'felucca':
add(new T.CylinderGeometry(1,.65,.31,14),wood,0,.3,0,1,1,.39);box(wood,0,1,0,.065,1.64,.065);box(wood,0,1.23,0,2.33,.05,.05,.71)
panel(white,[[-.86,.54],[.83,1.9],[.76,.59]],.055);panel(sea,[[-.87,.55],[.77,.59],[.76,.68]],.105);break
case 'sema':
cone(white,0,.56,0,.94,1.1,32);cyl(white,0,1.09,0,.21,.52,.28);band(ink,.92,.25,.077);orb(0xac603d,0,1.5,0,.19,.22,.19);cyl(0x986037,0,1.85,0,.21,.48,.16)
for(let a of [-1,1]){box(white,.53*a,1.28+.14*a,0,.86,.2,.2,.32);orb(0xac603d,.95*a,1.28+.29*a,0,.085)}break
case 'falcon':
cyl(wood,0,.31,0,.14,.49);box(wood,0,.58,0,1.2,.13,.17);orb(cream,0,1.13,0,.42,.6,.39);orb(wood,0,1.66,0,.32,.32,.32);for(let a of [-1,1]){orb(gold,.17*a,.68,.13,.15,.083,.16);orb(wood,.34*a,1.09,-.11,.15,.52,.32);orb(ink,.17*a,1.73,.265,.061);for(let j=0;j<3;j++)box(clay,.107*a,1+j*.14,.375,.105,.033,.03,a*.44)}
panel(gold,[[-.1,1.64],[.1,1.64],[0,1.47]],.29,.19);break
case 'plate':
for(let [r,z,c] of [[.91,0,navy],[.84,.06,white],[.73,.09,sea],[.66,.12,cream]])add(new T.CylinderGeometry(r,r,.08,40).rotateX(1.5708),c,0,1,z,1,1,1.0,0,0)
ring(navy,0,1,.17,.88,.045);around(12,(x,y,i)=>{add(new T.SphereGeometry(1,mini?6:10,mini?4:7),i%2?blue:navy,x*.43,1+y*.43,.19,.085,.225,.04,-i*Math.PI/6);orb(white,x*.765,1+y*.765,.18,.043)});orb(gold,0,1,.2,.14);break
case 'taj':
box(white,0,.16,0,1.57,.15,1.51);box(cream,0,.62,0,1.05,.83,1);orb(white,0,1.27,0,.437,.44,.437);cone(gold,0,1.76,0,.064,.34)
for(let a of [-1,1]){box(white,0,.68,a*.51,.55,.94,.075);box(wood,0,.51,a*.56,.34,.56,.025);orb(wood,0,.79,a*.56,.17,.17,.02);for(let b of [-1,1]){cyl(white,a*.69,.82,b*.67,.087,1.26,.056);orb(gold,a*.69,1.49,b*.67,.086,.12,.086);for(let y of [.65,1,1.37])cyl(cream,a*.69,y,b*.67,.1,.06)}}break
case 'yurt':
cyl(white,0,.53,0,.85,.92,.85,32);cone(cream,0,1.25,0,.91,.58,32);cyl(wood,0,1.5,0,.17,.07);for(let y of [.18,.34,.86,.97])band(red,y,.85,.035);diamonds(.59,.852,red,24);box(red,0,.49,.85,.46,.81,.087);box(gold,0,.48,.91,.35,.68,.046);break
case 'wayang':
box(wood,0,.85,0,.045,1.61,.055);panel(red,[[-.57,.22],[.53,.22],[.14,.86],[.29,1.27],[-.15,1.29],[-.17,.75]],.025)
panel(gold,[[-.14,1.18],[-.27,1.36],[-.62,1.48],[-.32,1.57],[-.17,1.79],[.32,2],[.42,1.65],[.17,1.28]],.08);orb(ink,-.205,1.58,.15,.058);ring(red,.17,1.72,.15,.176,.041)
for(let a of [-1,1]){tube(gold,.045,[.14*a,1.2,.13],[a*.62,.78,.14],[a*.84,1.08,.17]);box(wood,a*.84,.57,.17,.026,1,.026);for(let j=0;j<3;j++)ball(cream,a*(.13+j*.1),.4,.13,.05,.05,.05)}break
case 'dragon':
for(let i=0;i<16;i++){let x=i*.108-.86,y=1+.29*Math.cos(i*.53);orb(i%2?red:orange,x,y,0,.164,.172,.16);cone(gold,x,y+.19,0,.092,.19);if(i%5==0)cyl(wood,x,y/2,0,.019,y)}
orb(red,-.69,1.37,.08,.36,.34,.31);box(red,-.83,1.26,.34,.41,.16,.32);for(let a of [-1,1]){orb(white,-.7+a*.18,1.5,.35,.117);orb(ink,-.71+a*.18,1.51,.443,.055);cone(gold,-.67+a*.19,1.78,0,.085,.43)}break
case 'songkran':{
const bronze=0xbf6919,light=0xffce58,lotus=0xff8fa3
cyl(bronze,0,.18,0,.83,.19,.77,32);band(light,.25,.79,.035)
around(18,(x,z,i)=>ball(i%2?lotus:rose,.73*x,.33,.73*z,.128,.155,.116))
cyl(gold,0,.425,0,.69,.077,.69,32)
orb(gold,0,.56,.045,.702,.179,.428)
for(let a of [-1,1]){orb(light,.245*a,.641,.24,.353,.109,.15);orb(gold,a*.295,.63,.35,.22,.066,.1)}
orb(gold,0,.93,-.035,.36,.495,.235);orb(light,0,1.189,0,.405,.207,.213)
cyl(gold,0,1.406,0,.132,.268,.123,18)
tube(bronze,.078,[-.272,1.307,.062],[-.18,1.19,.19],[.036,1.02,.209],[.309,.932,.064])
for(let i=0;i<3;i++)tube(0xe89321,.024,[-.33,1.204-i*.074,.08],[-.12,1.047-i*.074,.211],[.23,.915-i*.081,.142])
for(let a of [-1,1]){
tube(gold,.088,[a*.315,1.212,0],[a*.397,1.005,.11],[a*.421,.847,.22],[a*.247,.813,.37],[a*.063,.806,.4])
orb(light,a*.063,.821,.403,.142,.052,.076)}
orb(gold,0,1.665,0,.279,.335,.252);orb(light,0,1.642,.059,.252,.3,.226)
for(let a of [-1,1]){orb(gold,a*.268,1.578,.01,.05,.146,.056);tube(wood,.009,[a*.046,1.647,.286],[a*.108,1.635,.27],[a*.154,1.653,.233]);tube(bronze,.013,[a*.038,1.697,.286],[a*.097,1.727,.265],[a*.169,1.704,.218])}
orb(gold,0,1.598,.286,.033,.064,.036);tube(bronze,.009,[-.057,1.514,.255],[0,1.505,.265],[.057,1.514,.255])
orb(bronze,0,1.855,-.036,.294,.211,.27)
if(!mini)for(let j=0;j<6;j++)around(20,(x,z)=>{let r=.276*Math.cos(j*.226);orb(0xf5aa29,x*r,1.815+j*.041,z*r-.028,.041)})
orb(gold,0,2.055,-.028,.125,.136,.121);cone(light,0,2.238,-.028,.081,.221,12)
function blossom(x,y,z,s,c){around(5,(u,v)=>ball(c,x+u*s,y,z+v*s,s*.83,s*.58,s*.86));ball(gold,x,y+.018,z,s*.54,s*.54,s*.54)}
for(let i=-3;i<=3;i++)blossom(i*.212,.34,.868-Math.abs(i)*.081,.07,i%2?white:rose)
blossom(-.283,1.342,.099,.049,lotus);blossom(.103,2.041,.137,.043,rose)
let rot=-1.97
for(let [y,r,t,h,c] of [[0,.195,.29,.33,0xe48d15],[.16,.29,.29,.041,light],[-.14,.211,.211,.04,bronze],[.06,.257,.257,.029,cream]])add(new T.CylinderGeometry(t,r,h,24),c,-.96-y*Math.sin(rot),1.687+y*Math.cos(rot),.064,1,1,1,rot)
tube(0x89d6eb,.031,[-.706,1.393,.063],[-.56,1.399,.076],[-.45,1.34,.094],[-.394,1.246,.102])
for(let i=0;i<4;i++)orb(0xb8e9ef,-.513-i*.018,1.241-.155*i,.14,.024,.048,.026)
break}
case 'parol':
around(5,(x,y,i)=>{let a=(i+.5)*2*Math.PI/5,b=(i-.5)*2*Math.PI/5;for(let [ang,c] of [[a,red],[b,gold]])panel(c,[[0,1.2],[.93*x,1.2+.93*y],[.38*Math.sin(ang),1.2+.38*Math.cos(ang)]],-.08,.18)})
ring(blue,0,1.2,0,.73,.038);orb(cream,0,1.2,.13,.16);for(let a of [-1,1])for(let i=-1;i<=1;i++)box(i?red:gold,a*.55+i*.075,.27,0,.064,.45,.06,.17*i);break
case 'fan':
for(let i=0;i<18;i++){let a=(i-9)*.137,b=a+.137;let pt=(u,r)=>[r*Math.sin(u),.18+r*Math.cos(u)];panel(i%2?0xf8cca3:cream,[pt(a,.58),pt(a,1.17),pt(b,1.17),pt(b,.58)],i%2*.02,.035);box(wood,...[Math.sin(a)*.36,.18+Math.cos(a)*.36],.078,.024,.76,.024,-a);orb(red,...pt(a,.98),.084,.05,.046,.03)}
orb(gold,0,.18,.1,.077);break
case 'opera':
box(clay,0,.21,0,1.87,.29,1.21);for(let a of [-1,1])for(let j=0;j<3;j++){let x=-.88+j*.48,h=[.73,1.21,1.58][j];let shape=new T.Shape();shape.moveTo(x,.34);shape.quadraticCurveTo(x+.04,h,x+.82,h);shape.quadraticCurveTo(x+.49,.62,x+.52,.34);add(new T.ExtrudeGeometry(shape,{depth:.41,bevelThickness:.028,bevelSize:.03,bevelSegments:2}),j%2?cream:white,0,0,a*.31-.21,1,1,1)}break
default:throw Error(type)}
let geo=new T.BufferGeometry();for(let [name,parts] of Object.entries({position:positions,color:colors,normal:normals})){let array=new Float32Array(parts.reduce((n,p)=>n+p.length,0)),k=0;for(let p of parts){array.set(p,k);k+=p.length}geo.setAttribute(name,new T.BufferAttribute(array,3))};let mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));g.add(mesh);return root}
