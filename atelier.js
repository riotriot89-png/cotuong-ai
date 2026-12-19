import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export function atelier(){
 const stage=new T.Group(),pi=Math.PI
 let seed=837
 function rnd(){return (seed=seed*16807%2147483647)/2147483647}
 const mat=(color,r=.66,m=0)=>new T.MeshStandardMaterial({color,roughness:r,metalness:m})
 const metal=mat(0xd9a053,.23,.92),bronze=mat(0xa2683d,.35,.82),walnut=mat(0x38191c),base=mat(0xefd7be,.33),marble=mat(0xe9d5c5,.31),wine=mat(0x5d1128,.72),pale=mat(0xc49e83),black=mat(0x1c1215)
 const glow=new T.MeshBasicMaterial({color:0xffe4b5})
 function add(g,m,x=0,y=0,z=0,p=stage){let o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}
 function box(m,x,y,z,w,h,d,r=0,p){return add(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z,p)}
 function rod(m,x,y,z,r,h,p){return add(new T.CylinderGeometry(r,r,h,48),m,x,y,z,p)}
 function orb(m,x,y,z,r,p){return add(new T.SphereGeometry(r,20,14),m,x,y,z,p)}
 function arc(m,x,y,z,r,w,angle=pi,p){return add(new T.TorusGeometry(r,w,9,70,angle),m,x,y,z,p)}
 function pipe(m,points,r,p){let c=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));return add(new T.TubeGeometry(c,32,r,6,false),m,0,0,0,p)}
 // Tactile stone with fine veins
 const a=document.createElement('canvas');a.width=a.height=1024
 let q=a.getContext('2d');q.fillStyle='#fffaf7';q.fillRect(0,0,1024,1024)
 for(let i=0;i<28;i++){
 q.strokeStyle='rgba(127,77,54,'+(.05+rnd()*.09)+')';q.beginPath()
 let y=rnd()*1500-200;q.moveTo(0,y)
 for(let j=0;j<1024;j+=4){y+=rnd()*7-4.4+Math.sin(i+j/80)*2;q.lineTo(j,y)}
 q.lineWidth=.8+rnd()*2;q.stroke()
 }
 let data=q.getImageData(0,0,1024,1024)
 for(let i=0;i<data.data.length;i+=4){let v=rnd()*16;for(let c=0;c<3;c++)data.data[i+c]-=v}
 q.putImageData(data,0,0)
 let texture=new T.CanvasTexture(a);texture.colorSpace=T.SRGBColorSpace;texture.wrapT=texture.wrapS=T.RepeatWrapping;texture.repeat.set(2,2)
 marble.map=texture;marble.bumpMap=texture;marble.bumpScale=.0018
 // Ribbed silk curtains with a flared hem
 let velvet=new T.MeshPhysicalMaterial({color:0x601127,roughness:.89,sheen:1,sheenColor:0x864052,sheenRoughness:.63,side:T.DoubleSide})
 box(walnut,0,1.51,-2.23,15,6,.08)
 for(let s of [-1,1]){
 let curtain=new T.PlaneGeometry(4,4.5,288,20)
 let pos=curtain.attributes.position
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),y=pos.getY(i),t=(y+2.25)/4.5
 let f=x*37+Math.sin(x*9+t*.94)*.96+Math.sin(x*5)*t*.85
 pos.setXYZ(i,x+s*(2.91+t*.12),y+2,-1.87+.064*Math.sin(f)+.012*Math.sin(f*2)+.05*Math.cos(x*6))
 }
 curtain.computeVertexNormals();add(curtain,velvet)
 }
 const litback=document.createElement('canvas');litback.width=512;litback.height=768
 const b=litback.getContext('2d'),g=b.createRadialGradient(253,386,22,256,390,385)
 g.addColorStop(0,'#fff6e6');g.addColorStop(.48,'#f1d5b9');g.addColorStop(.75,'#c59475');g.addColorStop(1,'#85553d');b.fillStyle=g;b.fillRect(0,0,512,768)
 let linen=new T.CanvasTexture(litback);linen.colorSpace=T.SRGBColorSpace
 function arch(r,y,z,m){
 let sh=new T.Shape();sh.moveTo(-r,-.22);sh.lineTo(-r,y);sh.absarc(0,y,r,pi,0,true);sh.lineTo(r,-.22)
 let geo=new T.ShapeGeometry(sh,48),uv=geo.attributes.uv,pts=geo.attributes.position
 for(let i=0;i<pts.count;i++)uv.setXY(i,pts.getX(i)/(2*r)+.5,(pts.getY(i)+.22)/(r+y+.22))
 add(geo,m,0,0,z)
 }
 arch(1.067,1.44,-1.72,metal)
 arch(1.026,1.44,-1.713,walnut)
 arch(.962,1.44,-1.707,glow)
 arch(.944,1.44,-1.7,new T.MeshBasicMaterial({map:linen}))
 for(let [r,m,radius] of [[1.074,metal,.019],[.994,bronze,.017],[.951,glow,.009],[.912,metal,.005]]){
 arc(m,0,1.44,-1.68,r,radius)
 for(let side of [-1,1])rod(m,r*side,.62,-1.68,radius,1.64)
 }
 box(marble,0,-.245,0,14,.12,15)
 for(let j=-6;j<=6;j++){
 box(bronze,j*.73,-.183,0,.006,.002,14)
 box(bronze,0,-.183,j*.73,14,.002,.006)
 }
 for(let [y,r] of [[-.161,1.48],[-.101,1.25],[-.042,1.075]]){
 rod(marble,0,y,0,r,.056)
 rod(metal,0,y+.021,0,r+.002,.009)
 }
 rod(base,0,-.009,0,1.076,.016)
 arc(metal,0,0,0,1.033,.004,pi*2).rotation.x=pi/2
 arc(bronze,0,0,0,.994,.0018,pi*2).rotation.x=pi/2
 // Rail of draped garments
 const dyes=[0x381425,0xe5c3a6,0x84213c,0x1c3332,0xc99e75,0xffeedd,0x622037,0x292433].map(c=>mat(c,.6))
 for(let x of [-2.39,-1.12]){
 rod(metal,x,.84,-.91,.0165,2.02)
 orb(metal,x,1.873,-.91,.03)
 rod(metal,x,-.16,-.91,.112,.033)
 }
 rod(metal,-1.755,1.822,-.91,.0165,1.36).rotation.z=pi/2
 for(let i=0;i<8;i++){
 let rack=new T.Group();stage.add(rack);rack.position.set(-2.25+i*.137,1.807,-.91);rack.rotation.y=1.22
 arc(metal,0,0,0,.036,.005,pi*1.44,rack).rotation.z=-.08
 rod(metal,.002,-.061,0,.004,.062,rack)
 pipe(walnut,[[-.209,-.164,0],[-.16,-.141,0],[0,-.091,0],[.16,-.141,0],[.209,-.164,0]],.011,rack)
 let cloth=new T.CylinderGeometry(1,1,1,68,34,1,true),v=cloth.attributes.position
 let len=1.08+Math.sin(i*7.4)*.28
 for(let j=0;j<v.count;j++){
 let x=v.getX(j),z=v.getZ(j),t=.5-v.getY(j)
 let ripple=.014*Math.cos(x*19+i)+.004*Math.sin(47*x+t)
 v.setXYZ(j,x*(.213-.063*Math.sin(t*pi*1.51)+.027*t),-.119-t*len-Math.abs(x)*.055+ripple*t*t,z*(.034+.033*t)+ripple)
 }
 cloth.computeVertexNormals();dyes[i].side=T.DoubleSide;add(cloth,dyes[i],0,0,0,rack)
 }
 // Lacquered display plinths, handbags and fluted perfume bottles
 for(let [x,y,z,r] of [[1.53,.77,-.82,.286],[1.23,.44,-.51,.173],[1.91,.3,-.32,.26]]){
 rod(wine,x,(y-.18)/2,z,r,y+.18)
 for(let i=0;i<46;i++)rod(i%5===0?bronze:walnut,x+Math.sin(i*pi/23)*r,(y-.18)/2,z+Math.cos(i*pi/23)*r,.008,y+.18)
 rod(marble,x,y,z,r+.012,.038);rod(metal,x,y-.019,z,r+.013,.01)
 }
 function bag(x,y,z,m){
 const p=new T.Group();stage.add(p);p.position.set(x,y,z);p.rotation.y=-.36
 box(m,0,.135,0,.382,.249,.152,.037,p)
 box(m,0,.192,.062,.38,.13,.07,.028,p)
 box(metal,0,.136,.101,.055,.037,.01,.005,p)
 arc(metal,0,.135,.109,.012,.003,pi*2,p)
 for(let s of [-1,1]){arc(m,0,.261,s*.04,.112,.013,pi,p);for(let j of [-1,1])orb(metal,s*.107,.259,j*.04,.014,p)}
 }
 bag(1.53,.79,-.82,walnut);bag(1.89,.32,-.32,base)
 for(let i=0;i<3;i++){
 let x=1.15+i*.081,y=.102+i*.024,z=-.502-i*.033
 box(i===1?goldBottle():pale,x,.46+y/2,z,.069,y,.063,.009)
 rod(metal,x,.48+y,z,.024,.04)
 box(base,x,.46+y/2,z+.033,.046,.046,.005)
 }
 function goldBottle(){return mat(0x98613b,.14,.57)}
 // Pendant cluster with crystal drops
 for(let s of [1,-1])for(let j=0;j<3;j++){
 let x=s*(1.22+j*.217),y=(s===1?1.78:2.28)+.21*Math.sin(j*2.39+2.1),z=-1.26+.21*Math.sin(j)
 rod(metal,x,y+1,z,.004,2)
 rod(metal,x,y,z,.043,.13)
 orb(glow,x,y-.138,z,.105)
 for(let k=0;k<10;k++)rod(metal,x+.112*Math.cos(k*pi/5),y-.128,z+.112*Math.sin(k*pi/5),.002,.22)
 rod(metal,x,y-.234,z,.116,.007)
 }
 // Static geometry is drawn once per material.
 stage.updateMatrixWorld(true)
 let batches=new Map()
 stage.traverse(o=>{
 if(!o.isMesh)return
 if(!batches.has(o.material))batches.set(o.material,[])
 let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 batches.get(o.material).push(geo.applyMatrix4(o.matrixWorld))
 })
 stage.clear()
 for(let [m,arr] of batches){let o=add(mergeGeometries(arr),m);o.receiveShadow=true}
 return stage
}

// Extended runway. Light bars are instanced rather than separate point lights.
export function runway(){
 const lane=new T.Group(),m=(color,roughness,metalness)=>new T.MeshStandardMaterial({color,roughness,metalness})
 const gold=m(0xb28756,.24,.84),velvet=m(0x571128,.93,0),floor=m(0xe7d7c8,.51,.13)
 const strip=new T.MeshBasicMaterial({color:0xffe7bd})
 const box=(x,y,z,w,h,d,material)=>{
 const o=new T.Mesh(new T.BoxGeometry(w,h,d),material);o.position.set(x,y,z);lane.add(o);o.receiveShadow=true;return o
 }
 box(0,-.074,5.1,1.78,.14,10.2,floor)
 box(0,-.2,5.1,15,.06,10.2,velvet)
 for(let s of [-1,1]){
 box(s*.899,-.063,5.1,.035,.14,10.2,gold)
 box(s*.923,-.049,5.1,.018,.105,10.2,strip)
 box(s*2.75,1.9,5.1,.08,4.3,10.2,velvet)
 for(let j=0;j<6;j++){
 let z=.66+j*1.55
 box(s*2.65,1.54,z,.08,3.4,.105,gold)
 box(s*2.602,1.54,z,.05,3.4,.02,strip)
 }
 }
 let spots=new T.InstancedMesh(new T.CylinderGeometry(.066,.09,.086,16),gold,32)
 let bulbs=new T.InstancedMesh(new T.SphereGeometry(.051,10,7),strip,32)
 for(let i=0;i<32;i++){
 let x=(i%2?1:-1)*1.076,z=.43+Math.floor(i/2)*.55
 spots.setMatrixAt(i,new T.Matrix4().makeTranslation(x,-.115,z))
 bulbs.setMatrixAt(i,new T.Matrix4().makeTranslation(x,-.058,z))
 }
 lane.add(spots,bulbs)
 lane.visible=false
 return lane
}
