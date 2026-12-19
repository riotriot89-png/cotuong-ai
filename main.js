import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=s=>document.querySelector(s), scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.05,90),renderer=new T.WebGLRenderer({antialias:true})
document.body.prepend(renderer.domElement)
scene.background=new T.Color(0xffbe88)
const pi=Math.PI, gold=0xffb85d, cream=0xffe2ab, wood=0x87452b,dark=0x422123,black=0x231a24
const group=(p,x=0,y=0,z=0)=>{let g=new T.Group;p.add(g);g.position.set(x,y,z);return g}
const mats=new Map()
function mesh(p,geo,c,x,y,z){
 if(!mats.has(c))mats.set(c,c.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.72}))
 let o=new T.Mesh(geo,mats.get(c));o.position.set(x,y,z);p.add(o);return o
}
function b(p,c,x,y,z,w,h,d,r=0){return mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z)}
const sphere=new T.SphereGeometry(1,22,16)
function e(p,c,x,y,z,w,h=w,d=w){let o=mesh(p,sphere,c,x,y,z);o.scale.set(w,h,d);return o}
function cy(p,c,x,y,z,r,h,t=r){return mesh(p,new T.CylinderGeometry(t,r,h,32),c,x,y,z)}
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
const room=group(scene),sky=landscape(false)
const shade=paint(128,128,q=>{let g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#17060aca');g.addColorStop(1,'#17060a00');q.fillStyle=g;q.fillRect(0,0,128,128)})
shade.transparent=true;shade.depthWrite=false
function shadow(p,x,z,w,d){plane(p,shade,x,.012,z,w,d).rotation.x=-pi/2}
for(let j=0;j<31;j++)for(let k=-2;k<3;k++)b(room,[0xb76b40,0xa15a37,0xb46743,0xc07a50][Math.floor(rand()*4)],k*4+(j%2)*2,-.06,-5+j*.58,3.984,.12,.57)
b(room,dark,0,6,2,17,.3,16)
for(let i=-14;i<=14;i++)b(room,i%2?0x77402d:0x84492e,i*.254,2.95,-5,.244,6,.25)
for(let s of [-1,1]){
 let wall=group(room,5.93*s,0,-5)
 plane(wall,sky,0,3,0,4.6,6)
 for(let i=-2;i<=2;i++)b(wall,dark,i*1.12,3,.08,.095,6,.16)
 for(let y of [1,4.55])b(wall,wood,0,y,.1,4.65,.14,.25)
 let side=group(room,s*8,0,1);side.rotation.y=-s*pi/2;plane(side,sky,0,3,0,13,6)
 for(let i=-6;i<=6;i+=2)b(side,dark,i,3,.08,.14,6,.18)
 for(let x of [3.65,7.83])b(room,dark,s*x,3,-4.9,.24,6,.5)
}
for(let i=-3;i<=3;i++)b(room,wood,i*2.4,5.75,1,.25,.3,14)
b(room,gold,0,3.46,-4.76,6.14,3.56,.19,.09)
b(room,black,0,3.46,-4.62,6.05,3.47,.19,.08)
const screen=plane(scene,landscape(true),0,3.46,-4.51,5.84,3.285)
function lamp(x,z,y){
 cy(room,black,x,(6+y)/2,z,.02,6-y)
 cy(room,0x34504a,x,y,z,.53,.44,.15);cy(room,gold,x,y-.22,z,.54,.048);e(room,light,x,y-.26,z,.24,.17,.24)
 let l=new T.PointLight(0xffad54,7,5);l.position.set(x,y-.45,z);scene.add(l)
}
for(let s of [-1,1]){lamp(s*4.35,-2,4.1);lamp(s*5.8,2.4,4.45)}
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
for(let s of [-1,1]){
 plant(3.43*s,0,-3.69,1.43);shadow(room,3.43*s,-3.69,2,1.6)
 for(let x of [1.85,2.56]){let p=group(room,x*s,0,-3.96);cy(p,wood,0,.36,0,.32,.72);cy(p,0xbf5939,0,.76,0,.34,.14);cup(p,0,.83,0,cream)}
}
b(room,wood,0,.44,-4.39,6,.88,.78);b(room,light,0,.87,-3.98,5.9,.045,.05)
for(let z of [-2,1.15,4.3]){
 let p=group(room,4.95,0,z)
 shadow(p,0,0,5,3)
 b(p,0x214440,.8,.46,0,2.35,.92,2.4,.19)
 b(p,0x347067,1.7,1.12,0,.64,1.72,2.42,.2)
 for(let j=-2;j<=2;j++)b(p,0x39695b,1.38,1.45,j*.455,.28,.94,.45,.13)
 b(p,0xefac59,1,1.27,-.65,.45,.74,.76,.16).rotation.x=.18
 cy(p,black,-1.12,.48,0,.12,.96);cy(p,gold,-1.12,.05,0,.47,.06)
 cy(p,wood,-1.12,.97,0,.93,.16);cy(p,0xf6bd7b,-1.12,1.064,0,.94,.04)
 cup(p,-1,1.09,0,cream);cup(p,-1.57,1.09,.26,0x448476)
 plant(6.8,0,z,1.5)
}
let bar=group(room,-5,0,0);bar.rotation.y=pi/2
b(bar,dark,0,.81,0,8,1.62,2)
for(let i=-19;i<=19;i++)b(bar,wood,i*.204,.81,1,.16,1.54,.1)
b(bar,light,0,1.51,1.07,8,.05,.06);b(bar,0xdf985e,0,1.69,0,8.3,.19,2.5,.07)
for(let i=-3;i<=3;i++){cup(bar,i,1.79,.78,cream);cy(bar,black,i,.51,1.82,.07,1);cy(bar,0xbc5636,i,1.04,1.82,.38,.18)}
b(bar,0x426966,1,2.2,-.2,1.9,.82,.9,.12);b(bar,black,1,2.24,.26,1.6,.52,.08)
for(let i=0;i<4;i++){cup(bar,.35+i*.39,2.62,-.16,cream);cy(bar,gold,.35+i*.39,2.15,.34,.06,.26)}
plant(-4.8,1.8,-3.5,.88);plant(-4.8,1.8,3,.72)
for(let i=0;i<33;i++){
 let x=(i-16)*.48,y=5.6-.58*Math.abs(Math.sin(x*.74))
 e(room,light,x,y,-4.22,.055);b(room,dark,x,y+.055,-4.22,.49,.018,.02).rotation.z=-.42*Math.cos(x*.74)*Math.sign(Math.sin(x*.74))
}
scene.add(new T.HemisphereLight(0xffe7cf,0xffc0a2,1.56))
let sun=new T.DirectionalLight(0xffe6c1,2);sun.position.set(6,9,4);scene.add(sun)
// Batch fixed decor by material.
room.updateMatrixWorld(true)
let batches=new Map()
room.traverse(o=>{
 if(!o.isMesh)return
 if(!batches.has(o.material))batches.set(o.material,[])
 let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 batches.get(o.material).push(g.applyMatrix4(o.matrixWorld))
})
room.clear()
for(let [material,geos] of batches)room.add(new T.Mesh(mergeGeometries(geos),material))
batches.clear()
const player=group(scene,innerWidth>innerHeight?-1.94:0,0,2.2),body=group(player),wear=$('#wear'),tv=$('#tv'),box=$('#box'),input=$('input')
shadow(player,0,0,2.35,1.16)
const looks=[
 ['Đào sữa',0xfc8298,0xffefd8,0x592d33],
 ['Midnight DJ',0x252036,0x43e9ed,0xb1a1ee],
 ['Matcha',0x498263,0xffdd94,0x382228],
 ['Tiểu thư',0x8d1639,0xffc05b,0x251929],
 ['Mây tuyết',0xe4f6ff,0x7594e4,0xf5b479],
 ['Sao băng',0x6549af,0xff97dc,0x241b49]]
let legs,arms,head
function dress(n){
 let [,coat,trim,hair]=looks[n],skin=0xffc599
 body.traverse(o=>{if(o.isMesh&&o.geometry!==sphere)o.geometry.dispose()});body.clear()
 legs=[];arms=[];head=group(body,0,1.99,0)
 let skirt=[0,3,5].includes(n)
 for(let s of [-1,1]){
 let leg=group(body,s*.172,.86,0);legs.push(leg)
 cy(leg,skirt?skin:coat,0,-.32,0,.125,.63,.15)
 cy(leg,trim,0,-.48,0,.127,.33)
 cy(leg,coat,0,-.37,0,.13,.036)
 b(leg,n===0?cream:black,0,-.681,.063,.32,.29,.49,.11)
 b(leg,trim,0,-.79,.063,.325,.108,.5,.05)
 for(let y of [-.62,-.58])b(leg,coat,0,y,.24,.19,.026,.047)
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
 e(head,black,x,-.062,.502,.066,.102,.033)
 e(head,0x8d4433,x,-.099,.531,.044,.046,.013)
 e(head,litWhite,x-.018,-.024,.533,.023)
 e(head,0xfc8e81,s*.32,-.16,.417,.083,.038,.026).rotation.y=s*.63
 e(head,hair,s*.477,.039,.218,.104,.36,.15).rotation.z=s*.16
 e(head,hair,s*.225,.339,.384,.33,.164,.141).rotation.z=-s*.49
 if(skirt){
 e(head,hair,s*.548,-.184,-.21,.201,.472,.23).rotation.z=s*.31
 e(head,trim,s*.525,.162,-.114,.163,.12,.174)
 }
 }
 mesh(head,new T.TorusGeometry(.059,.011,8,20,1.75),0x9a4341,0,-.16,.53).rotation.z=-2.45
 if(n===0||n===1){
 mesh(head,new T.TorusGeometry(.61,.059,12,40,pi),trim,0,.023,0)
 for(let s of [-1,1]){
 e(head,coat,s*.578,0,.035,.127,.228,.21);e(head,trim,s*.65,0,.075,.077,.162,.14)
 cy(head,coat,s*.382,.534,.022,.175,.319,.016).rotation.z=-s*.31
 }}
 if(n===2||n===3){
 e(head,coat,0,.488,0,.635,.218,.549).rotation.z=.12
 cy(head,trim,0,.695,0,.048,.096)
 e(head,trim,-.361,.471,.427,.094)
 if(n===3)for(let s of [-1,1])e(head,gold,s*.49,-.273,.287,.045,.09,.045)
 }
 if(n===4){for(let s of [-1,1]){e(head,coat,s*.27,.71,0,.142,.366,.13).rotation.z=-s*.24;e(head,trim,s*.27,.72,.076,.074,.27,.06).rotation.z=-s*.24}e(head,coat,0,.43,0,.59,.25,.525)}
 if(n===5){
 cy(head,gold,0,.61,0,.28,.14,.33)
 for(let i=0;i<7;i++){let a=i*2*pi/7;cy(head,gold,.28*Math.cos(a),.758,.28*Math.sin(a),.111,.23,.008)}
 for(let s of [-1,1])for(let j=0;j<3;j++)e(body,trim,s*(.65-j*.08),1.38-j*.148,-.32,.42,.105,.104).rotation.z=s*(.76-j*.33)
 }
 ;[...wear.querySelectorAll('button')].forEach((el,i)=>el.classList.toggle('active',i===n))
 localStorage.moLook=n
}
const litWhite=lit(0xffffff)
looks.forEach(([name,c,t],i)=>{
 let el=document.createElement('button');el.innerHTML='<i style="background:linear-gradient(135deg,#'+c.toString(16)+' 50%,#'+t.toString(16)+' 50%)"></i>'+name
 el.onclick=()=>dress(i);wear.append(el)
})
dress(looks[+localStorage.moLook]?+localStorage.moLook:0)
let mode='room',pan=0,keys={},drag=null,playing=false
const clamp=T.MathUtils.clamp
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight)
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
}
onresize=resize;resize()
function change(m){
 mode=m;pan=0;keys={};body.rotation.y=0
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
onkeydown=e=>{if(!$('dialog[open]'))keys[e.key.toLowerCase()]=true}
onkeyup=e=>keys[e.key.toLowerCase()]=false
onblur=()=>keys={}
document.querySelectorAll('[data-k]').forEach(el=>{
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys[el.dataset.k]=true}
 el.onlostpointercapture=()=>keys[el.dataset.k]=false
})
let canvas=renderer.domElement
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,mode==='wear'?body.rotation.y:pan]}
canvas.onpointermove=e=>{
 if(!drag)return
 let dx=e.clientX-drag[0]
 if(mode==='wear')body.rotation.y=drag[1]+dx*.017
 else if(mode==='room')pan=clamp(drag[1]-dx*.008,-2,2)
}
canvas.onpointerup=e=>{
 if(drag&&Math.abs(e.clientX-drag[0])<6&&mode!=='wear'){
 let ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 if(ray.intersectObject(screen).length)box.showModal()
 }
 drag=null
}
canvas.onpointercancel=()=>drag=null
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
let last=0
function frame(ms){
 let dt=Math.min(.06,(ms-last)*.001),t=ms*.001;last=ms
 let p=player.position,a=cam.aspect
 let dx=+!!(keys.d||keys.arrowright)-!!(keys.a||keys.arrowleft),dz=+!!(keys.s||keys.arrowdown)-!!(keys.w||keys.arrowup)
 let move=mode==='room'&&(dx||dz)
 if(move){
 let speed=dt*2.6/Math.hypot(dx,dz)
 p.x=clamp(p.x+dx*speed,-2.02,2.23);p.z=clamp(p.z+dz*speed,-2.83,3.5)
 body.rotation.y=Math.atan2(dx,dz)
 }
 legs.forEach((o,i)=>{o.rotation.x=move?Math.sin(t*10+i*pi)*.55:0;arms[i].rotation.x=-o.rotation.x*.8})
 head.position.y=1.99+Math.sin(t*2)*.016
 body.position.y=move?Math.abs(Math.sin(t*10))*.056:0
 if(mode==='tv')cam.position.set(0,3.46,-4.51+Math.max(6.4,7.42/a))
 else if(mode==='wear')cam.position.set(p.x+(a>1?.52:0),1.34,p.z+Math.max(4.48,2.62/a))
 else {
 let narrow=a<.88
 cam.position.set(p.x*(narrow?.8:.14)+pan,narrow?2.67:2.02,p.z+(narrow?9.2:6.94))
 }
 player.scale.setScalar(mode==='wear'?1:playing?.55:a<.88?.69:.88)
 cam.updateMatrixWorld()
 tv.hidden=!playing||mode==='wear'
 if(!tv.hidden){
 let dest=new T.Vector3(0,3.46,-4.51).project(cam),w=innerHeight*2.92/(Math.tan(23*pi/180)*(cam.position.z+4.51))
 Object.assign(tv.style,{width:w+'px',height:w*9/16+'px',left:((dest.x+1)*innerWidth-w)/2+'px',top:((1-dest.y)*innerHeight-w*9/16)/2+'px'})
 }
 renderer.render(scene,cam)
}
renderer.setAnimationLoop(frame)
