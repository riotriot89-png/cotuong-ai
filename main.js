import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import {createCharacter} from 'ara3d'
import {options,couture} from './fashion.js'
import {init,toast} from './ui.js'
import {atelier,runway} from './atelier.js'
import {posing} from './pose.js'
import {cafe} from './cafe.js'
const $=s=>document.querySelector(s),stage=$('#stage')
const clamp=T.MathUtils.clamp,damp=T.MathUtils.damp
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})
const canvas=renderer.domElement
stage.prepend(canvas)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const room=new T.Scene(),studio=new T.Scene(),camera=new T.PerspectiveCamera(27,1,.032,40)
const pmrem=new T.PMREMGenerator(renderer),env=new RoomEnvironment()
room.environment=studio.environment=pmrem.fromScene(env,.033).texture
pmrem.dispose();env.dispose()
studio.background=new T.Color('#3d1720')
studio.environmentIntensity=.48;room.environmentIntensity=.36
const lane=runway()
studio.add(atelier(),lane)
function light(color,power,x,y,z){
 let l=new T.DirectionalLight(color,power)
 l.position.set(x,y,z);studio.add(l);return l
}
const key=light(0xfff2e4,1.64,-2.25,3.35,3.7)
key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00025;key.shadow.normalBias=.012
key.target.position.set(0,.88,0);studio.add(key.target)
Object.assign(key.shadow.camera,{near:.2,far:10,left:-2,right:2,top:2,bottom:-2})
key.shadow.camera.updateProjectionMatrix()
const rim=light(0xffdeb2,2.46,1.65,2,-2.6);studio.add(rim.target)
light(0xffdfed,.41,3,.83,2)
for(let side of [-1,1]){
 let l=new T.PointLight(0xffc88b,1.8,3.5);l.position.set(side*1.16,1.74,-1.23);studio.add(l)
}
const platform=new T.Group(),player=new T.Group(),body=new T.Group()
studio.add(platform);player.add(body);room.add(player);player.scale.setScalar(1.15)
const contact=new T.Mesh(new T.PlaneGeometry(1.28,.64),new T.ShaderMaterial({
 transparent:true,depthWrite:false,vertexShader:'varying vec2 xy;void main(){xy=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 xy;void main(){gl_FragColor=vec4(.07,.018,.012,.45*pow(max(0.,1.-length(xy)),1.8));}'
}))
contact.rotation.x=-Math.PI/2;contact.position.y=.002;platform.add(contact)
let pose,poseBlend=1,seatBlend=0
let mode='wear',hero,mixer,clipName,playing,ui,current,pending,running=false,buildingTimer
let anchor=.93,distance=4.88,toY=anchor,toD=distance,angle=.27,spin=false,walking=false,drag,zoomLevel=0,clock=0
function changeMode(m){
 mode=m;drag=null;spin=false;$('#spin').classList.remove('on')
 if(walking)show(false)
 if(hero)(m==='wear'?platform:body).add(hero.scene)
 resize()
}
let quality=1,slow=0
const hall=cafe(room,canvas,player,body,changeMode)
function resize(){
 let w=stage.clientWidth,h=stage.clientHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2300000/(w*h)))*quality)
 renderer.setSize(w,h)
 camera.aspect=w/h;camera.updateProjectionMatrix()
 if(mode==='wear')focus(zoomLevel,false)
}
addEventListener('resize',resize);new ResizeObserver(resize).observe(stage);resize()
function focus(level,stop=true){
 if(stop&&walking)show(false)
 zoomLevel=level
 const h=hero?.height||1.78
 const compact=stage.clientHeight<600
 let [y,d]=[[h*.454,h*(compact?2.84:2.78)],[h-.172,1.37],[.222,1.45],[h*.714,2.48]][level]
 toY=y;toD=Math.max(d,(level===1?.98:level===2?1.27:2.03)/camera.aspect)
 if(stop&&level===1){angle=0;rotate(false)}
}
function rotate(on){if(on&&walking)show(false);spin=on;$('#spin').classList.toggle('on',on)}
function show(on){
 walking=on;ui?.show(on);lane.visible=on
 platform.position.z=0;key.position.z=3.7;key.target.position.z=0;rim.position.z=-2.6;rim.target.position.z=0
 if(on){rotate(false);focus(0,false);angle=0;clock=0}else if(Math.abs(angle)>Math.PI*2)angle=.27
}
function animation(name){
 if(!hero||clipName===name)return
 let clip=hero.clip(name)||hero.clip('idle')
 const a=mixer.clipAction(clip)
 a.reset().setEffectiveWeight(1).play()
 if(playing&&playing!==a)a.crossFadeFrom(playing,.24,false)
 playing=a;clipName=name
}
function loadState(busy){
 for(let el of [$('#save'),$('#photo'),$('#walk'),$('#room')])el.disabled=busy
}
function make(s){
 pending=s
 loadState(true)
 clearTimeout(buildingTimer)
 if(hero)toast('Đang thử đồ…',0)
 buildingTimer=setTimeout(build,hero?120:0)
}
async function build(){
 if(running||!pending)return
 let outfit=pending;pending=null;running=true
 try{
 let h=await createCharacter(options(outfit),{assetsUrl:'/figure/',detail:'high',animations:['idle','model_walk','walk','run','sit_idle'],colors:{shoes:outfit.shoeColor},onProgress:(name,t)=>{
 if(hero)return
 $('.progress u').style.width=(15+84*t)+'%'
 $('#loading span').textContent=t>.1?'Đang chuẩn bị chuyển động…':'Đang thử trang phục…'
 }})
 if(pending&&hero){h.dispose();return}
 couture(h,outfit)
 if(hero){
 mixer.stopAllAction();hero.scene.removeFromParent();hero.dispose()
 }
 hero=h;pose=posing(h);current=outfit
 ;(mode==='wear'?platform:body).add(h.scene)
 mixer=new T.AnimationMixer(h.scene);playing=null;clipName=''
 h.setExpression('happy',.28)
 animation('idle');mixer.update(.3)
 ui.commit(outfit)
 focus(zoomLevel,false)
 if(!pending)toast('')
 }catch(error){
 console.error(error)
 if(hero&&!pending){ui.rollback(current);toast('Không thể thử món này. Vui lòng chọn lại.',3500)}
 else if(!hero){
 $('#loading span').textContent='Chưa tải được người mẫu.'
 if(!$('#retry')){
 let retry=document.createElement('button')
 retry.id='retry';retry.className='glass';retry.textContent='Tải lại';retry.onclick=()=>make(outfit);$('#loading').append(retry)
 }}
 }finally{
 running=false
 if(pending)build()
 else loadState(!hero)
 }
}
function capture(small){
 if(!hero||pending||running||mode!=='wear')return
 let w=canvas.width,h=canvas.height
 let output=document.createElement('canvas'),ctx=output.getContext('2d')
 if(small){
 let c=camera.clone();c.aspect=.81;c.position.set(0,1.02,platform.position.z+hero.height*2.48);c.lookAt(0,hero.height*.5,platform.position.z);c.updateProjectionMatrix()
 renderer.render(studio,c)
 output.width=160;output.height=198
 }else{
 renderer.render(studio,camera)
 output.width=w;output.height=h
 }
 ctx.drawImage(canvas,0,0,output.width,output.height)
 renderer.render(studio,camera)
 return output.toDataURL('image/jpeg',small?.82:.97)
}
ui=init({focus,make,capture,show,rotate})
canvas.addEventListener('pointerdown',e=>{
 if(mode!=='wear')return
 canvas.setPointerCapture(e.pointerId);rotate(false);show(false)
 drag=[angle,e.clientX,e.clientY,toY]
})
canvas.addEventListener('pointermove',e=>{
 if(!drag)return
 angle=drag[0]+(e.clientX-drag[1])*.012
 toY=clamp(drag[3]+(e.clientY-drag[2])*toD/stage.clientHeight*.46,.16,1.69)
})
canvas.addEventListener('lostpointercapture',()=>drag=null)
canvas.addEventListener('wheel',e=>{
 if(mode!=='wear')return
 show(false);toD=clamp(toD+e.deltaY*.003,.88,6)
})
let last=0,first=true
function animate(now){
 let dt=clamp((now-last)*.001,0,.1);last=now
 if(!hero||document.hidden)return
 if(!running&&quality>.7){
 slow=dt>.05?slow+1:Math.max(slow-1,0)
 if(slow>48){quality*=.82;slow=0;resize()}
 }
 let active=mode==='wear'
 let action=active?(walking?'model_walk':'idle'):hall.update(dt,now*.001)
 if(active){
 clock+=dt
 if(spin)angle+=dt*.76
 if(walking){
 const t=clock%12
 const ease=x=>.5-.5*Math.cos(Math.PI*clamp(x,0,1))
 const z=1.19*clamp(Math.min(t,10.5-t),0,4.5)
 platform.position.z=z
 key.position.z=3.7+z;key.target.position.z=z
 rim.position.z=-2.6+z;rim.target.position.z=z
 angle=Math.PI*(ease((t-4.6)/1.3)+ease((t-10.6)/1.3))
 if((t>4.48&&t<6.01)||t>10.49)action='idle'
 }
 platform.rotation.y=angle
 let moveIn=walking?.195*(1-Math.cos(clock*.524)):0
 anchor=damp(anchor,toY+moveIn*.09,7,dt);distance=damp(distance,toD-moveIn,8,dt)
 camera.position.set(walking?.36*Math.sin(clock*1.04):0,anchor+Math.min(.24,distance*.05),distance+platform.position.z)
 camera.lookAt(0,anchor,platform.position.z)
 }
 animation(action)
 pose.reset()
 mixer.update(dt)
 seatBlend=damp(seatBlend,action==='sit_idle'?1:0,17,dt)
 hero.scene.position.z=.516*(hero.height/1.81)*seatBlend
 poseBlend=damp(poseBlend,action==='idle'?(active?1:.44):0,9,dt)
 pose.update(now*.001,current.sex,poseBlend)
 hero.lookAt(active&&!walking&&Math.cos(angle)>.68?camera.position:null,{amount:.72})
 hero.update(dt)
 renderer.render(active?studio:room,active?camera:hall.cam)
 if(first){
 first=false;$('#loading').hidden=true
 }
}
renderer.setAnimationLoop(animate)
