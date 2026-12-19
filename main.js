import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=s=>document.querySelector(s), scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.05,90),renderer=new T.WebGLRenderer({antialias:true,alpha:true})
document.body.prepend(renderer.domElement)
scene.background=new T.Color(0xffbe88)
const pi=Math.PI, gold=0xffb85d, cream=0xffe2ab, wood=0x87452b,dark=0x422123,black=0x231a24
const group=(p,x=0,y=0,z=0)=>{let g=new T.Group;p.add(g);g.position.set(x,y,z);return g}
const mats=new Map()
function mesh(p,geo,c,x,y,z){
 if(!mats.has(c))mats.set(c,c.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.72}))
 let o=new T.Mesh(geo,mats.get(c));o.position.set(x,y,z);p.add(o);return o
}
function b(p,c,x,y,z,w,h,d,r=0){return mesh(p,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z)}
const sphere=new T.SphereGeometry(1,16,12),simple=new T.SphereGeometry(1,10,7)
function e(p,c,x,y,z,w,h=w,d=w){let o=mesh(p,building?simple:sphere,c,x,y,z);o.scale.set(w,h,d);return o}
function cy(p,c,x,y,z,r,h,t=r){return mesh(p,new T.CylinderGeometry(t,r,h,16),c,x,y,z)}
const lit=color=>new T.MeshBasicMaterial({color}),light=lit(0xffe5a3)
function paint(w,h,draw){
 let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h)
 let m=new T.CanvasTexture(a);m.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:m})
}
function plane(p,c,x,y,z,w,h){return mesh(p,new T.PlaneGeometry(w,h),c,x,y,z)}
let seed=875
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
function landscape(sign){return paint(1280,720,(q,w,h)=>{
 let g=q.createLinearGradient(0,0,0,h)
 ;['#9a5973','#ff9667','#ffd38a','#ff9273','#6a4959'].forEach((v,i)=>g.addColorStop(i/4,v))
 q.fillStyle=g;q.fillRect(0,0,w,h)
 q.fillStyle='#ffedb0';q.beginPath();q.arc(sign?905:375,296,108,0,7);q.fill()
 for(let i=0;i<110;i++){q.fillStyle='#fff1be55';q.fillRect(rand()*w,rand()*380,rand()*130,rand()*4)}
 for(let i=0;i<4;i++){
 q.fillStyle=['#ce7364','#995467','#693e56','#392c43'][i]
 for(let x=0;x<w;x+=3){
 let y=417+i*82+Math.sin(x*.006+i*3)*55+Math.sin(x*.012+i)*25-rand()*8
 q.fillRect(x,y,4,h-y)
 if(i>1&&rand()<.23){let t=rand()*100;q.beginPath();q.moveTo(x-13,y+15);q.lineTo(x,y-t);q.lineTo(x+13,y+15);q.fill()}
 }}
 if(sign){
 q.fillStyle='#fff4d7';q.textAlign='center';q.shadowColor='#86342466';q.shadowBlur=16;q.font='italic bold 152px Georgia';q.fillText('Mơ Café',620,370)
 q.font='bold 25px Arial';q.fillText('S U N S E T     •     S E S S I O N S',628,440)
 q.beginPath();q.arc(640,552,42,0,7);q.strokeStyle='#fff4d7';q.lineWidth=3;q.stroke();q.beginPath();q.moveTo(631,534);q.lineTo(631,570);q.lineTo(660,552);q.fill()
 }
})}
let building=true
const room=group(scene),sky=landscape(false)
const shade=paint(128,128,q=>{let g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#17060aca');g.addColorStop(1,'#17060a00');q.fillStyle=g;q.fillRect(0,0,128,128)})
shade.transparent=true;shade.depthWrite=false
function shadow(p,x,z,w,d){plane(p,shade,x,.012,z,w,d).rotation.x=-pi/2}
function plant(x,y,z,size){
 let p=group(room,x,y,z);p.scale.setScalar(size)
 cy(p,0xbf623f,0,.28,0,.28,.56,.4);cy(p,cream,0,.52,0,.411,.06)
 for(let i=0;i<18;i++){
 let branch=group(p,0,.51,0);branch.rotation.y=i*2.4
 let leaf=e(branch,[0x285239,0x467046,0x688641][i%3],0,.38+rand()*.45,.14+rand()*.4,.16,.5+rand()*.33,.081);leaf.rotation.x=.2+rand()*.96
 }
}
function cup(p,x,y,z,c){
 cy(p,c,x,y+.135,z,.108,.27,.156);cy(p,dark,x,y+.274,z,.135,.01)
 mesh(p,new T.TorusGeometry(.082,.024,8,20),c,x+.154,y+.155,z)
 e(p,cream,x,y+.284,z,.063,.005,.04)
}
const screen=plane(scene,landscape(true),0,4,-11.5,10.4,5.85)
const poster=screen.material,mask=new T.ShaderMaterial({fragmentShader:'void main(){gl_FragColor=vec4(0.0);}',blending:T.NoBlending})
const seats=[],tables=[],fans=[]
const grain=paint(1024,1024,q=>{
 for(let i=0;i<16;i++){
 q.fillStyle=['#9e5835','#87462d','#975232','#aa6843'][i%4];q.fillRect(64*i,0,64,1024)
 for(let j=0;j<150;j++){q.fillStyle=rand()<.5?'#461b120e':'#ffe8b111';q.fillRect(i*64+rand()*64,rand()*1024,rand()*2,rand()*270)}
 q.fillStyle='#3a1925';q.fillRect(i*64,0,2,1024);q.fillRect(i*64,Math.floor(rand()*1024),64,2)
 }
}).map
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(5,6);grain.anisotropy=4
plane(room,new T.MeshStandardMaterial({map:grain,roughness:.48}),0,0,6,34,38).rotation.x=-pi/2
b(room,0x321d26,0,8.5,6,34,.2,38)
for(let z=-12;z<25;z+=3)b(room,wood,0,8.1,z,34,.55,.36)
for(let x=-16;x<=16;x+=4)b(room,dark,x,8.28,6,.34,.38,38)
for(let s of [-1,1]){
 let wall=group(room,16*s,0,6);wall.rotation.y=-s*pi/2
 for(let i=-1;i<=1;i++)plane(wall,sky,i*12,4,0,12,8.5)
 for(let i=-18;i<=18;i+=2)b(wall,dark,i,4,.1,.14,8,.23)
 for(let y of [1,5.9,7.7])b(wall,wood,0,y,.1,36,.18,.25)
 for(let z=-9;z<=21;z+=6){
 b(room,dark,s*14.9,4,z,.45,8,.46)
 b(room,gold,s*14.9,2,z,.48,.06,.49)
 plant(s*14.4,0,z,1.67)
 }
 for(let x of [3.85,10.1]){b(room,light,s*x,7.91,6,.054,.1,35)}
}
for(let z of [-12,24]){
 b(room,dark,0,4,z,33,8.4,.25)
 for(let i=-60;i<=60;i++)b(room,i%2?wood:0x6c3225,i*.265,4,z+(z<0?.16:-.16),.18,8,.15)
}
b(room,gold,0,4,-11.7,10.84,6.28,.15,.06)
b(room,black,0,4,-11.6,10.72,6.19,.14,.06)
b(room,wood,0,.41,-11,12,.82,1.64,.09);b(room,light,0,.76,-10.16,11.9,.05,.04)
for(let s of [-1,1]){
 plant(s*6.56,0,-10.43,1.76)
 for(let i=0;i<3;i++){
 let x=s*(7.85+i*3)
 mesh(room,new T.TorusGeometry(1.31,.054,8,36,pi),gold,x,5.3,-11.53)
 for(let k of [-1,1])b(room,gold,x+k*1.31,2.65,-11.53,.1,5.3,.08)
 for(let j=0;j<4;j++){
 let y=1.25+j*1.15
 b(room,wood,x,y,-11.32,2.53,.14,.58);b(room,light,x,y-.09,-11.16,2.4,.036,.05)
 for(let k=-3;k<=3;k++){
 let c=[0x224f44,0x87392b,0x314544,0xad6528][Math.floor(rand()*4)],xx=x+k*.31,h=.32+rand()*.31
 cy(room,c,xx,y+.08+h/2,-11.3,.106,h);cy(room,c,xx,y+.14+h,-11.3,.049,.19);cy(room,cream,xx,y+.28,-11.3,.11,.136)
 }
 }
 }
}
const menu=paint(768,320,q=>{
 q.fillStyle='#163736';q.fillRect(0,0,768,320);q.fillStyle='#ffd598';q.font='italic bold 70px Georgia';q.fillText('Mơ • Coffee Bar',105,96)
 q.font='30px Georgia';q.fillText('Espresso   •   Latte   •   Bạc xỉu   •   Matcha',94,187);q.fillText('HẠT RANG MỘC     /     ĐÀ LẠT',153,259)
})
for(let s of [-1,1]){
 let bar=group(room,10.85*s,0,-8.45)
 b(bar,dark,0,.71,0,7.85,1.42,1.24)
 for(let i=-24;i<=24;i++)b(bar,wood,i*.16,.68,.63,.115,1.3,.1)
 b(bar,light,0,1.28,.72,7.9,.053,.04);b(bar,cream,0,1.5,0,8.1,.16,1.56,.06)
 for(let i=-3;i<=3;i++)cup(bar,i,1.59,.4,cream)
 b(bar,0x426966,1,2,0,1.9,.82,.9,.12);b(bar,black,1,2,.46,1.6,.52,.08)
 for(let i=0;i<4;i++){cup(bar,.35+i*.39,2.42,-.16,cream);cy(bar,gold,.35+i*.39,1.95,.54,.06,.26)}
 plane(bar,menu,0,5.78,-1.4,5,2.08)
 plant(8*s,1.58,-8.5,.62)
}
const glowMap=paint(128,128,q=>{let g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff9cf');g.addColorStop(.2,'#ffae4f77');g.addColorStop(1,'#ff823000');q.fillStyle=g;q.fillRect(0,0,128,128)}).map
const halo=new T.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
function lamp(x,z,y){
 cy(room,black,x,(8+y)/2,z,.023,8-y)
 cy(room,0xa1542c,x,y,z,.62,.58,.183)
 for(let i=0;i<5;i++)cy(room,gold,x,y-.28+i*.11,z,.633-i*.083,.032)
 e(room,light,x,y-.3,z,.42,.21,.42)
 let o=new T.Sprite(halo);o.position.set(x,y-.39,z);o.scale.setScalar(2.45);scene.add(o)
}
for(let s of [-1,1])for(let i=0;i<49;i++){
 let z=i*.68-10,y=6.65-.94*Math.abs(Math.sin(i*pi/12))
 e(room,light,2.78*s,y,z,.087);b(room,black,2.78*s,y+.08,z,.033,.033,.72).rotation.x=.36*Math.cos(i*pi/12)*Math.sign(Math.sin((i+.01)*pi/12))
}
for(let z of [-4,6,16]){
 let f=group(scene,0,6.72,z);fans.push(f)
 cy(f,gold,0,.7,0,.067,1.4);cy(f,black,0,0,0,.31,.36)
 for(let i=0;i<5;i++){let a=group(f);a.rotation.y=i*pi*.4;b(a,wood,1.27,0,0,2.26,.09,.34,.04)}
}
function batch(root){
 root.updateMatrixWorld(true)
 let batches=new Map()
 root.traverse(o=>{
 if(!o.isMesh)return
 if(!batches.has(o.material))batches.set(o.material,[])
 let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 batches.get(o.material).push(g.applyMatrix4(o.matrixWorld))
 })
 root.clear()
 for(let [material,geos] of batches)root.add(new T.Mesh(mergeGeometries(geos),material))
}
const set=group(scene)
shadow(set,0,0,5,5)
cy(set,black,0,.52,0,.126,1.05);cy(set,gold,0,.06,0,.54,.09)
cy(set,wood,0,1.09,0,.99,.14);cy(set,gold,0,1.15,0,1,.032)
cy(set,0xdfa774,0,1.19,0,1,.06)
cy(set,0x316860,0,1.38,0,.14,.34,.084)
for(let i=-2;i<=2;i++){cy(set,0x356134,i*.048,1.65,0,.012,.39);e(set,i%2?cream:0xff8654,i*.079,1.82+rand()*.12,0,.083)}
for(let i=0;i<4;i++){
 let a=group(set);a.rotation.y=i*pi/2
 let c=group(a,0,0,1.63)
 for(let s of [-1,1])for(let k of [-1,1])cy(c,wood,s*.34,.28,k*.31,.048,.57)
 b(c,0x22554e,0,.58,0,.99,.22,.96,.1)
 b(c,0x27594f,0,1.01,.439,1,1.04,.171,.08)
 for(let j=-2;j<=2;j++)b(c,0x397567,j*.182,1.11,.34,.185,.8,.13,.065)
 b(c,gold,0,1.52,.43,.96,.038,.18)
 shadow(c,0,0,1.63,1.53)
 cy(a,cream,0,1.24,.66,.234,.035);cup(a,0,1.26,.66,i%2?0x467674:cream)
}
batch(set)
for(let x of [-10,-4,4,10,0])for(let z of x?[ -3,1.9,6.8,11.7,16.6,21.5 ]:[20]){
 tables.push({x,z});lamp(x,z,4.4+rand()*.7)
 for(let i=0;i<4;i++){
 let y=i*pi/2
 seats.push({x:x+Math.sin(y)*1.63,z:z+Math.cos(y)*1.63,y:y+pi,id:seats.length+1})
 }
}
const furniture=[]
for(let part of set.children){
 let inst=new T.InstancedMesh(part.geometry,part.material,25)
 tables.forEach(({x,z},i)=>inst.setMatrixAt(i,new T.Matrix4().makeTranslation(x,0,z)))
 inst.frustumCulled=false;furniture.push(inst);scene.add(inst)
}
scene.remove(set)
batch(room)
scene.fog=new T.FogExp2(0xfdb486,.017)
scene.add(new T.HemisphereLight(0xffece3,0xffb694,1.39))
let sun=new T.DirectionalLight(0xffe0bd,2.15);sun.position.set(7,10,5);scene.add(sun)
for(let x of [-8,8]){let l=new T.PointLight(0xff9944,72,15);l.position.set(x,4,-7);scene.add(l)}
const motes=new T.BufferGeometry(),coords=[]
for(let i=0;i<640;i++)coords.push(rand()*30-15,rand()*7,rand()*34-11)
motes.setAttribute('position',new T.Float32BufferAttribute(coords,3))
const dust=new T.Points(motes,new T.PointsMaterial({map:glowMap,size:.12,transparent:true,opacity:.78,depthWrite:false,blending:T.AdditiveBlending}))
scene.add(dust)
building=false
const player=group(scene,0,0,0),body=group(player),wear=$('#wear'),tv=$('#tv'),box=$('#box'),input=$('input')
shadow(player,0,0,2.35,1.16)
const looks=[
 ['Đào sữa',0xfc8298,0xffefd8,0x592d33],
 ['Midnight DJ',0x252036,0x43e9ed,0xb1a1ee],
 ['Matcha',0x498263,0xffdd94,0x382228],
 ['Tiểu thư',0x8d1639,0xffc05b,0x251929],
 ['Mây tuyết',0xe4f6ff,0x7594e4,0xf5b479],
 ['Sao băng',0x6549af,0xff97dc,0x241b49]]
let legs,arms,head,eyes
function dress(n){

 let [,coat,trim]=looks[n],skin=0xffc599,hair=[0x592d33,0x231b24,0xf1ce98,0xa783cc,0xfa8390][style.tint],trousers=[coat,0x254362,0xad815e,black,cream][style.pants]
 let hat=style.hat
 body.traverse(o=>{if(o.isMesh&&o.geometry!==sphere)o.geometry.dispose()});body.clear()
 legs=[];arms=[];eyes=[];head=group(body,0,1.99,0)
 let skirt=style.pants===0
 for(let s of [-1,1]){
 let leg=group(body,s*.172,.86,0);legs.push(leg)
 cy(leg,skirt?skin:trousers,0,-.213,0,.125,.426,.15)
 let shin=group(leg,0,-.413,0);leg.userData.shin=shin
 let foot=group(shin,0,.413,0)
 cy(foot,skirt?trim:trousers,0,-.48,0,.127,.33)
 cy(foot,coat,0,-.37,0,.13,.036)

 let shoe=[cream,black,0xbc693c,0x54242a][style.shoe]
 if(style.shoe===1)cy(foot,black,0,-.496,0,.151,.38)
 b(foot,style.shoe===2?skin:shoe,0,-.681,.063,.32,.247,.49,.1)
 b(foot,style.shoe===2?shoe:trim,0,-.79,.063,.325,.108,.5,.05)
 if(style.shoe===2)b(foot,coat,0,-.622,.13,.335,.116,.121,.03)
 if(style.shoe===0)for(let y of [-.63,-.59])b(foot,coat,0,y,.24,.19,.026,.047)
 let arm=group(body,s*.33,1.43,0);arms.push(arm);arm.rotation.z=s*.19
 e(arm,coat,0,-.24,0,.169,.36,.18);cy(arm,trim,0,-.486,0,.15,.125)
 e(arm,skin,0,-.6,0,.12,.135,.11)
 }
 if(skirt){
 cy(body,coat,0,.9,0,.51,.46,.28)
 for(let i=0;i<18;i++){let fold=group(body,0,.9,0);fold.rotation.y=i*pi/9
 b(fold,i%2?coat:trim,0,0,.395,.126,.47,.05,.02).rotation.x=-.44}
 cy(body,trim,0,.69,0,.52,.055,.5)
 }
 b(body,coat,0,1.26,0,.71,.62,.51,.16)
 cy(body,trim,0,1.04,0,.381,.088)
 b(body,trim,0,1.26,.258,.034,.43,.03)
 for(let i=0;i<3;i++)e(body,gold,0,1.12+i*.105,.288,.033)
 for(let s of [-1,1])e(body,trim,s*.101,1.465,.3,.127,.062,.061).rotation.z=s*.4
 e(body,gold,0,1.465,.36,.059)
 e(head,hair,0,.055,-.071,.594,.585,.51)
 e(head,skin,0,-.035,.056,.532,.49,.488)
 for(let s of [-1,1]){
 let x=s*.206
 let eye=group(head,x,-.062,0);eyes.push(eye)
 e(eye,black,0,0,.502,.066,.102,.033)
 e(eye,0x8d4433,0,-.037,.531,.044,.046,.013)
 e(eye,litWhite,-.018,.038,.533,.023)
 e(head,0xfc8e81,s*.32,-.16,.417,.083,.038,.026).rotation.y=s*.63
 e(head,hair,s*.477,.039,.218,.104,.36,.15).rotation.z=s*.16
 e(head,hair,s*.225,.339,.384,.33,.164,.141).rotation.z=-s*.49
 if(style.hair===0){
 e(head,hair,s*.548,-.184,-.21,.201,.472,.23).rotation.z=s*.31
 e(head,trim,s*.525,.162,-.114,.163,.12,.174)
 }
 }
 mesh(head,new T.TorusGeometry(.059,.011,8,20,1.75),0x9a4341,0,-.16,.53).rotation.z=-2.45
 if(hat===1){
 mesh(head,new T.TorusGeometry(.61,.059,12,40,pi),trim,0,.023,0)
 for(let s of [-1,1]){
 e(head,coat,s*.578,0,.035,.127,.228,.21);e(head,trim,s*.65,0,.075,.077,.162,.14)
 cy(head,coat,s*.382,.534,.022,.175,.319,.016).rotation.z=-s*.31
 }}
 if(hat===2){
 e(head,coat,0,.488,0,.635,.218,.549).rotation.z=.12
 cy(head,trim,0,.695,0,.048,.096)
 e(head,trim,-.361,.471,.427,.094)
 if(n===3)for(let s of [-1,1])e(head,gold,s*.49,-.273,.287,.045,.09,.045)
 }
 if(hat===3){for(let s of [-1,1]){e(head,coat,s*.27,.71,0,.142,.366,.13).rotation.z=-s*.24;e(head,trim,s*.27,.72,.076,.074,.27,.06).rotation.z=-s*.24}e(head,coat,0,.43,0,.59,.25,.525)}
 if(hat===4){
 cy(head,gold,0,.61,0,.28,.14,.33)
 for(let i=0;i<7;i++){let a=i*2*pi/7;cy(head,gold,.28*Math.cos(a),.758,.28*Math.sin(a),.111,.23,.008)}
 for(let s of [-1,1])for(let j=0;j<3;j++)e(body,trim,s*(.65-j*.08),1.38-j*.148,-.32,.42,.105,.104).rotation.z=s*(.76-j*.33)
 }
 if(style.hair===1)for(let i=-3;i<=3;i++)e(head,hair,i*.112,.45,.24,.135,.236,.22).rotation.z=-.62
 if(style.hair===2)for(let i=-3;i<=3;i++)e(head,hair,i*.135,-.21,-.318,.17,.7,.21).rotation.z=i*.053
 if(style.hair===3)for(let i=0;i<26;i++)e(head,hair,.44*Math.sin(i*2.4),.32+Math.sin(i)*.127,.35*Math.cos(i*2.4),.19)
 if(style.hair===4)e(head,hair,0,.585,-.234,.28)
 if(style.glasses){
 let g=style.glasses,c=g===1?gold:g===2?black:0xff7788
 b(head,c,0,-.045,.598,.109,.022,.025)
 for(let s of [-1,1]){
 let o=mesh(head,new T.TorusGeometry(.169,.018,8,32),c,s*.212,-.053,.584);o.scale.y=.84
 if(g!==1)e(head,g===2?0x201e2f:0xae455e,s*.212,-.053,.577,.17,.144,.015)
 b(head,c,s*.39,-.053,.385,.024,.023,.418)
 if(g!==1)e(head,cream,s*.21-.06,-.012,.596,.013,.048,.006).rotation.z=-.6
 }}
 if(style.sex){
 for(let s of [-1,1])e(head,hair,s*.205,.089,.512,.097,.021,.017).rotation.z=s*.15
 b(body,coat,0,1.33,0,.819,.424,.525,.12)
 }
 if(n===1||n===2){
 e(body,coat,0,1.44,-.263,.422,.272,.22)
 for(let s of [-1,1])cy(body,trim,.128*s,1.35,.29,.014,.254)
 b(body,trim,0,1.144,.269,.37,.088,.029,.012)
 }
 if(n===4||n===3)for(let s of [-1,1])b(body,trim,s*.112,1.357,.29,.096,.347,.037).rotation.z=-s*.46
 localStorage.moFit=JSON.stringify(style)
}
const litWhite=lit(0xffffff)
const choices={
 sex:['Nữ','Nam'],
 hair:['Tóc đôi','Undercut','Sóng dài','Tóc xoăn','Búi cao'],
 tint:['Nâu hạt dẻ','Đen','Bạch kim','Khói tím','Hồng đào'],
 hat:['Không','Tai nghe','Beret','Tai thỏ','Vương miện'],
 glasses:['Không','Gọng vàng','Kính đen','Hồng khói'],
 top:looks.map(l=>l[0]),
 pants:['Váy xếp ly','Jeans','Kaki','Da đen','Quần trắng'],
 shoe:['Sneaker','Boots','Dép quai','Giày da']
}
const titles=['Nhân vật','Kiểu tóc','Màu tóc','Phụ kiện','Mắt kính','Áo','Quần & váy','Giày dép']
let style={sex:0,hair:0,tint:0,hat:1,glasses:0,top:0,pants:0,shoe:0,...JSON.parse(localStorage.moFit||'{}')}
let tab=0
function closet(){
 wear.innerHTML='<h2>Phòng thử đồ</h2><div class="tabs"></div><div class="items"></div>'
 Object.keys(choices).forEach((key,i)=>{
 let btn=document.createElement('button');btn.textContent=titles[i];btn.onclick=()=>{tab=i;closet()};btn.classList.toggle('active',tab===i);$('.tabs').append(btn)
 if(tab!==i)return
 choices[key].forEach((name,j)=>{
 let o=document.createElement('button');o.textContent=name;o.classList.toggle('active',style[key]===j)
 o.onclick=()=>{style[key]=j;if(key==='sex')Object.assign(style,j?{hair:1,top:1,pants:1,hat:0}:{hair:0,top:0,pants:0,hat:1});dress(style.top);closet()}
 $('.items').append(o)
 })
 })
}
closet();dress(style.top)
let mode='room',pan=0,keys={},drag=null,playing=false
const clamp=T.MathUtils.clamp
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight)
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
}
onresize=resize;resize()
function change(m){
 mode=m;keys={};body.rotation.y=0;$('#sit').hidden=m!=='room'
 wear.hidden=m!=='wear';$('#pad').hidden=$('#hint').hidden=m!=='room'
 $('#view span').textContent=m==='tv'?'Về quán':'Góc xem'
 $('#fashion').classList.toggle('active',m==='wear')
 player.visible=m!=='tv'
}
$('#fashion').onclick=()=>change(mode==='wear'?'room':'wear')
$('#view').onclick=()=>change(mode==='tv'?'room':'tv')
$('#video').onclick=()=>box.showModal()
$('#help').onclick=()=>$('#guide').showModal()
document.querySelectorAll('.close').forEach(o=>o.onclick=()=>o.closest('dialog').close())
$('#stop').onclick=()=>{playing=false;tv.hidden=true;tv.src='about:blank';$('a').hidden=true;input.value='';$('#note').textContent='';box.close();change('room')}
$('form').onsubmit=ev=>{
 ev.preventDefault()
 try{
 let raw=input.value.trim(),url=new URL(/^https?:/i.test(raw)?raw:'https://'+raw)
 let host=url.hostname.replace(/^(www|m|music)\./,''),[,path,id]=url.pathname.split('/')
 let code=host==='youtu.be'?path:['youtube.com','youtube-nocookie.com'].includes(host)?path==='watch'?url.searchParams.get('v'):['shorts','embed','live'].includes(path)?id:null:null
 if(!code||!/^[-\w]{11}$/.test(code))throw Error()
 tv.src='https://www.youtube.com/embed/'+code+'?autoplay=1&playsinline=1&rel=0'
 $('a').href='https://youtu.be/'+code;$('a').hidden=false;playing=true;box.close();change('tv')
 $('#note').textContent='Nếu chủ video tắt tính năng nhúng, hãy mở trực tiếp trên YouTube.'
 }catch{$('#note').textContent='Link chưa hợp lệ. Hãy dán đường dẫn đến một video YouTube.'}
}
onkeydown=e=>{if(!$('dialog[open]')){if(e.code==='KeyE'&&!e.repeat&&mode==='room')sit();keys[e.key.toLowerCase()]=true}}
onkeyup=e=>keys[e.key.toLowerCase()]=false
onblur=()=>keys={}
document.querySelectorAll('[data-k]').forEach(el=>{
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys[el.dataset.k]=true}
 el.onlostpointercapture=()=>keys[el.dataset.k]=false
})
import {CSS3DRenderer,CSS3DObject} from 'three/addons/renderers/CSS3DRenderer.js'
let canvas=renderer.domElement
const css=new CSS3DRenderer(),web=new T.Scene(),panel=new CSS3DObject(tv)
panel.position.copy(screen.position);panel.scale.setScalar(10.4/1280);web.add(panel)
Object.assign(tv.style,{width:'1280px',height:'720px',border:'0'})
Object.assign(css.domElement.style,{position:'fixed',inset:0,pointerEvents:'none'})
document.body.prepend(css.domElement)
canvas.style.position='relative'
function scaleWeb(){css.setSize(innerWidth,innerHeight)}
scaleWeb();css.render(web,cam);addEventListener('resize',scaleWeb)
let seated=null,exitPos,tilt=.15,zoom=5.53,nearest
function sit(chair=nearest){
 if(seated){
 player.position.copy(exitPos);seated=null
 }else{
 exitPos=player.position.clone();seated=chair;player.position.set(chair.x,0,chair.z);body.rotation.y=chair.y
 pan=chair.y+1.16;tilt=.29
 }
}
$('#sit').onclick=()=>sit()
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,mode==='wear'?body.rotation.y:pan,e.clientY,tilt]}
canvas.onpointermove=e=>{
 if(!drag)return
 let dx=e.clientX-drag[0]
 if(mode==='wear')body.rotation.y=drag[1]+dx*.017
 else if(mode==='room'){pan=drag[1]-dx*.007;tilt=clamp(drag[3]+(e.clientY-drag[2])*.005,-.12,.86)}
}
canvas.onwheel=e=>zoom=clamp(zoom+e.deltaY*.004,2.55,7.7)
canvas.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[2])<6&&mode!=='wear'){
 let ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 let hit=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-.83),new T.Vector3())
 let chair=hit&&seats.find(s=>Math.hypot(s.x-hit.x,s.z-hit.z)<.69)
 if(chair&&mode==='room'&&!seated)sit(chair)
 else if(ray.intersectObject(screen).length)$('#video').click()
 }
 drag=null
}
canvas.onpointercancel=()=>drag=null
const studio=group(scene,45,0,0)
cy(studio,wood,0,-.14,0,2.2,.28);cy(studio,gold,0,-.043,0,2.22,.045)
b(studio,0x204746,0,2,-2,18,12,.2)
mesh(studio,new T.TorusGeometry(1.66,.023,8,96),light,0,1.56,-1.73)
let saved
function clearPath(x,z){
 return Math.abs(x)<13.68&&z<23.24&&z> -9.58&&!(Math.abs(x)>6.15&&z< -7.15)&&
 !tables.some(a=>Math.hypot(a.x-x,a.z-z)<1.39)&&!seats.some(a=>Math.hypot(a.x-x,a.z-z)<.89)
}
let audio
function soundIcon(on){$('#sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z'+(on?' M16 8q4 4 0 8M19 5q7 7 0 14':' M16 10l5 5m0-5-5 5')+'"/></svg>'}
soundIcon(false)
$('#sound').onclick=async()=>{
 if(!audio){
 audio=new AudioContext()
 let buf=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),data=buf.getChannelData(0),v=0
 for(let i=0;i<data.length;i++)data[i]=v=.968*v+(Math.random()-.5)*.04
 let node=audio.createBufferSource();node.buffer=buf;node.loop=true;node.connect(audio.destination);node.start()
 }else if(audio.state==='running')await audio.suspend();else await audio.resume()
 soundIcon(audio.state==='running')
}
const steamGeometry=new T.BufferGeometry()
let steamCoords=new Float32Array(tables.length*15)
steamGeometry.setAttribute('position',new T.BufferAttribute(steamCoords,3))
const vapor=new T.Points(steamGeometry,new T.PointsMaterial({map:glowMap,transparent:true,opacity:.18,size:.29,depthWrite:false,blending:T.AdditiveBlending}))
vapor.frustumCulled=false;scene.add(vapor)
function animateSteam(t){
 tables.forEach(({x,z},i)=>{
 for(let j=0;j<5;j++){
 let k=i*15+j*3,h=(t*.48+j*.2+i*.32)%1
 steamCoords[k]=x+Math.sin(h*6+t+i)*h*.124
 steamCoords[k+1]=1.49+h*.61
 steamCoords[k+2]=z+.66+Math.cos(h*5+t+i)*.054
 }
 })
 steamGeometry.attributes.position.needsUpdate=true
}
const frustum=new T.Frustum(),vp=new T.Matrix4(),tableBounds=new T.Sphere(new T.Vector3(),2.56)
function visibleTables(){
 frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 let index=0
 for(let {x,z} of tables){
 tableBounds.center.set(x,1,z)
 if(!frustum.intersectsSphere(tableBounds))continue
 vp.makeTranslation(x,0,z)
 for(let m of furniture)m.setMatrixAt(index,vp)
 index++
 }
 for(let m of furniture){m.count=index;m.instanceMatrix.needsUpdate=true}
}
let last=0,step=0,pose=0
const target=new T.Vector3(),orbit=new T.Vector3()
function frame(ms){
 let dt=Math.min(.06,(ms-last)*.001),t=ms*.001;last=ms
 let p=player.position,a=cam.aspect
 if(mode==='wear'&&!saved){saved=p.clone();p.set(45,0,0)}
 if(mode!=='wear'&&saved){p.copy(saved);saved=null;if(seated)body.rotation.y=seated.y}
 let dx=+!!(keys.d||keys.arrowright)-!!(keys.a||keys.arrowleft),dz=+!!(keys.s||keys.arrowdown)-!!(keys.w||keys.arrowup)
 let move=mode==='room'&&!seated&&(dx||dz)
 if(move){
 let speed=dt*(keys.shift?6:3.15)/Math.hypot(dx,dz)
 let angle=Math.atan2(dx,dz)+pan
 let x=p.x+Math.sin(angle)*speed,z=p.z+Math.cos(angle)*speed
 if(clearPath(x,p.z))p.x=x
 if(clearPath(p.x,z))p.z=z
 body.rotation.y+=Math.atan2(Math.sin(angle-body.rotation.y),Math.cos(angle-body.rotation.y))*Math.min(1,dt*14)
 step+=dt*(keys.shift?14:9)
 }else if(mode==='room'&&seated)body.rotation.y=seated.y
 pose=T.MathUtils.damp(pose,seated&&mode==='room'?1:0,12,dt)
 legs.forEach((o,i)=>{o.userData.shin.rotation.x=pose*1.49;o.rotation.x=move?Math.sin(step+i*pi)*.65:-pose*1.53;arms[i].rotation.x=move?-o.rotation.x*.85:-pose*.82+.059*Math.sin(t*2)})
 eyes.forEach(eye=>eye.scale.y=1-.96*Math.max(0,1-Math.abs((t%4.1)-2)*10))
 head.position.y=1.99+Math.sin(t*2)*.019;head.rotation.y=Math.sin(t*.86)*.065
 body.position.y=(move?Math.abs(Math.sin(step))*.068:0)+pose*.116
 body.rotation.x=move&&keys.shift?.16:0
 player.scale.setScalar(mode==='wear'?1:.755)
 fans.forEach(f=>f.rotation.y=t*1.3);dust.position.set(.36*Math.sin(t*.24),.36*Math.sin(t*.63),.26*Math.cos(t*.32))
 if(mode==='tv'){
 cam.position.set(0,4,-11.5+Math.max(8.15,10.9/a));cam.rotation.set(0,0,0)
 }else if(mode==='wear'){
 cam.position.set(45+(a>1.15?.76:0),a>1.15?1.43:1.04,Math.max(3.98,2.2/a));cam.rotation.set(0,0,0)
 }else{
 target.copy(p);target.y=1.44
 let dist=zoom+(a<.9?1.15:0)
 orbit.set(Math.sin(pan)*Math.cos(tilt),Math.sin(tilt),Math.cos(pan)*Math.cos(tilt))
 for(let [axis,lo,hi] of [['x',-15.8,15.8],['z',-11.23,23.68],['y',.45,7.59]]){
 let dir=orbit[axis];if(Math.abs(dir)>.001)dist=Math.min(dist,((dir>0?hi:lo)-target[axis])/dir)
 }
 cam.position.copy(target).addScaledVector(orbit,dist);cam.lookAt(target)
 nearest=seats.reduce((n,s)=>Math.hypot(s.x-p.x,s.z-p.z)<Math.hypot(n.x-p.x,n.z-p.z)?s:n)
 let label=seated?'Đứng dậy · '+seated.id:'Ngồi ghế '+nearest.id
 if($('#sit').textContent!==label)$('#sit').textContent=label
 }
 tv.hidden=!playing||mode==='wear'
 screen.material=tv.hidden?poster:mask
 canvas.style.pointerEvents=playing&&mode==='tv'?'none':'auto'
 tv.style.pointerEvents=mode==='tv'?'auto':'none'
 cam.updateMatrixWorld();if(!tv.hidden)css.render(web,cam)
 cam.updateMatrixWorld()
 room.visible=mode!=='wear'
 studio.visible=mode==='wear'
 fans.forEach(f=>f.visible=mode==='room')
 if(mode==='room'){visibleTables();animateSteam(t)}
 furniture.forEach(m=>m.visible=mode==='room')
 vapor.visible=dust.visible=mode==='room'
 renderer.render(scene,cam)
}
renderer.setAnimationLoop(frame)
