import * as T from 'three'
// Apply the styling pose after the animation mixer, in model coordinates.
export function posing(hero){
 const model=hero.scene,rest=[],local=new T.Quaternion(),q=new T.Quaternion(),delta=new T.Quaternion(),world=new T.Quaternion(),e=new T.Euler()
 const bones={}
 model.traverse(o=>{if(o.isBone)bones[o.name]=o})
 function rotate(name,x,y,z){
 const bone=bones[name]
 if(!bone)return
 rest.push([bone,bone.quaternion.clone()])
 bone.parent.getWorldQuaternion(q)
 local.copy(q).invert().multiply(world)
 delta.setFromEuler(e.set(x,y,z))
 bone.quaternion.premultiply(local.clone().multiply(delta).multiply(local.invert()))
 }
 function reset(){for(const [b,q] of rest)b.quaternion.copy(q);rest.length=0}
 function update(t,sex,strength){
 if(!strength)return
 model.getWorldQuaternion(world)
 let f=strength,wave=.5+.5*Math.cos(t*.8)
 rotate('Spine1',0,.08*f,-.047*f)
 rotate('Spine2',0,-.02*f,(-.014+.016*wave)*f)
 rotate('Neck',.018*f,-.095*f,.036*f)
 if(sex){
 rotate('RightArm',.11*f,0,.17*f)
 rotate('LeftArm',.09*f,0,-.12*f)
 rotate('LeftForeArm',-.15*f,0,-.24*f)
 rotate('LeftHand',.08*f,0,.16*f)
 }else{
 // Elbow out, fingers angled down across the hip.
 rotate('LeftArm',.31*f,.04*f,(.38+.025*wave)*f)
 rotate('LeftForeArm',-.91*f,-.13*f,-1.19*f)
 rotate('LeftHand',.22*f,.02*f,.49*f)
 rotate('RightArm',(.116+.025*wave)*f,0,.174*f)
 rotate('RightForeArm',-.045*f,0,-.083*f)
 }
 rotate('RightUpLeg',-.10*f,0,(sex?.032:.092)*f)
 rotate('RightLeg',.14*f,0,-.08*f)
 rotate('RightFoot',-.04*f,.07*f,0)
 rotate('LeftUpLeg',.039*f,.02*f,-.036*f)
 }
 return {reset,update}
}
