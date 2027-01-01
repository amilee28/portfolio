import * as T from 'three'
export function kitty(world){
 const base=new T.Group()
 world.add(base)
 base.position.set(.026,1.34,3.362)
 // Keep the Blender rest pose, but put each pivot at the corresponding joint.
 function part(name,p,parent=base){
  const mesh=world.getObjectByName(name)
  mesh.geometry.translate(-base.position.x-p[0],-base.position.y-p[1],-base.position.z-p[2])
  mesh.position.set(...p)
  if(parent!==base)mesh.position.sub(parent.position)
  parent.add(mesh)
  return mesh
 }
 const neck=[0,.628,.073]
 const body=part('Cat',[0,0,0]),head=part('KitHead',neck)
 const eyes=part('KitEyes',neck,head),shut=part('KitLids',neck,head)
 const tongue=part('KitTongue',[0,.557,.242],head)
 const left=part('KitEarL',[-.12,.704,.07],head),right=part('KitEarR',[.12,.704,.07],head)
 const paw=part('KitRight',[.075,.24,.074])
 part('KitLeft',[-.075,.24,.074])
 const tail=part('KitTail',[.066,.09,-.166]).geometry.attributes.position
 const rest=tail.array.slice(),smooth=T.MathUtils.smoothstep
 const flex=Array.from({length:tail.count},(_,i)=>smooth(rest[3*i+2],.29,.46)*smooth(-rest[3*i+1],.04,.31))
 return function(t,hop,hide){
  base.visible=!hide
  if(hide)return
  const beat=t%19,alert=smooth(t-hop,0,.23)*(1-smooth(t-hop,.89,1.8))
  const sleep=(smooth(beat,8,10)-smooth(beat,15.7,17.9))*(1-alert)
  const wash=(smooth(beat,2,3.1)-smooth(beat,6.2,7.25))*(1-alert)
  const lap=.5+.5*Math.cos(t*8),breath=Math.sin(t*2.35)
  const twitch=Math.sin(t*18)*Math.pow(Math.max(0,Math.cos(t*1.33)),30)
  body.scale.y=.948+.009*breath+.045*wash
  head.position.set(.015*wash-.016*sleep,.587+.005*breath-.047*sleep-(.014+.018*lap)*wash+.009*alert,.085+.032*sleep+.002*wash)
  head.rotation.set(-.115+.44*sleep+wash*(.27+.11*lap)-alert*.17,.24*Math.sin(.88*t)*(1-sleep)*(1-wash)*(1-alert)+wash*.25-sleep*.22,-sleep*.12-.068*wash+.234*alert+.063*Math.sin(t*1.43))
  left.rotation.z=.22*twitch-.13*sleep
  right.rotation.z=.09*sleep-.08*wash
  right.rotation.x=.095*Math.sin(t*1.63)
  paw.rotation.x=-wash*(1.91+.081*lap)
  paw.rotation.z=-.05*wash
  eyes.visible=alert>.2||(sleep<.28&&wash<.45&&t%3.65>.135)
  shut.visible=!eyes.visible
  tongue.visible=wash>.97&&lap>.28
  tongue.scale.y=.33+.67*lap
  for(let i=0;i<tail.count;i++){
   const a=flex[i]*(1-.67*sleep)
   tail.setX(i,rest[3*i]+a*(.058*Math.sin(2.2*t-flex[i])+.018*Math.sin(4*t)))
   tail.setY(i,rest[3*i+1]+a*.025*Math.sin(2.2*t+.8))
  }
  tail.needsUpdate=true
 }
}
