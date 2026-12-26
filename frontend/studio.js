import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const renderer = new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1080,1080)
const scene = new T.Scene()
scene.environment = new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),0.04).texture
scene.environmentIntensity=.75
const camera = new T.OrthographicCamera(-2,2,2,-2,.01,100)
camera.position.z=10
function light(x,y,z,power){
  const source=new T.DirectionalLight('white',power)
  source.position.set(x,y,z)
  scene.add(source)
}
light(-3,5,4,2)
light(2,3,-4,3)
const ink='#191b26', silver='#ccd0d8', white='#faf9f4'
function part(parent,geo,color,x=0,y=0,z=0,metalness=.12,roughness=.45){
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,metalness,roughness}))
  mesh.position.set(x,y,z)
  parent.add(mesh)
  return mesh
}
function box(parent,w,h,d,r,...args){
  return part(parent,new RoundedBoxGeometry(w,h,d,4,r),...args)
}
function disk(parent,r,h,...args){
  const mesh=part(parent,new T.CylinderGeometry(r,r,h,64),...args)
  mesh.rotation.x=Math.PI/2
  return mesh
}
function ring(parent,r,t,...args){
  return part(parent,new T.TorusGeometry(r,t,20,80),...args)
}
function headphones(root,color){
  for(const [radius,thickness,depth,tint] of [[1.15,.092,.31,color],[1.035,.09,.26,'#312762']]){
    const mesh=part(root,new T.TorusGeometry(radius,thickness,20,96,Math.PI),tint,0,.18,0)
    mesh.scale.z=depth/thickness
  }
  for(const side of [-1,1]){
    const hinge=new T.Group()
    root.add(hinge)
    hinge.position.set(side*1.135,.18,0)
    box(hinge,.18,.37,.56,.08,color,0,-.13,0)
    box(hinge,.115,.35,.42,.045,silver,0,-.43,0,.84,.2)
    box(hinge,.19,.4,.48,.08,color,0,-.64,0)
    const cup=new T.Group()
    hinge.add(cup)
    cup.position.set(-side*.15,-.995,0)
    cup.rotation.order='ZYX'
    cup.rotation.set(0,side*Math.PI/2,side*-.23)
    cup.scale.y=1.19
    const cushion=color==='#6552ea'?'#4939a3':ink
    disk(cup,.585,.29,cushion,0,0,-.18)
    ring(cup,.444,.162,cushion,0,0,-.32,0,.82)
    disk(cup,.56,.06,'#232038',0,0,-.025)
    disk(cup,.6,.16,color,0,0,.07)
    ring(cup,.56,.043,color,0,0,.14)
    disk(cup,.563,.075,color,0,0,.16)
    ring(cup,.495,.012,silver,0,0,.203,.9,.18)
    const dome=part(cup,new T.SphereGeometry(.495,64,32),color,0,0,.2,.32,.34)
    dome.scale.z=.19
    for(let i=-1;i<=1;i++){
      const bar=box(cup,.034,.21-Math.abs(i)*.065,.015,.007,white,i*.062,0,.294)
      bar.rotation.z=-.32
    }
    for(let i=-2;i<=2;i++)disk(cup,.012,.018,ink,i*.04,-.53,.202)
    box(cup,.055,.19,.064,.02,silver,.59,-.05,.07,.75)
  }
  root.rotation.set(.13,-.66,-.32)
}
function cameraBody(root,color){
  box(root,2.6,1.62,.89,.19,color)
  box(root,2.61,.99,.91,.13,ink,0,-.1,0)
  box(root,.45,1.39,1.1,.18,ink,-1.05,-.07,.08)
  box(root,.8,.36,.73,.08,color,.12,.87,0)
  box(root,.39,.17,.04,.03,ink,.12,.89,.37)
  part(root,new T.CylinderGeometry(.21,.21,.15,36),silver,-.88,.87,0,.65)
  for(const [r,z,tint] of [[.72,.48,silver],[.655,.61,ink],[.64,.79,'#393942'],[.613,.94,ink],[.575,1.07,'#353643'],[.535,1.1,ink],[.39,1.12,'#102446']]){
    disk(root,r,.16,tint,.1,-.07,z,.5,.26)
  }
  for(let i=0;i<4;i++)ring(root,.32+i*.058,.012,'#525260',.1,-.07,1.19)
  part(root,new T.SphereGeometry(.31,48,24),'#202542',.1,-.07,1.17,.7,.085).scale.z=.45
  disk(root,.06,.02,'#ff5124',.89,.6,.45)
  root.rotation.set(.29,.47,.08)
}
function watch(root,color){
  box(root,.96,3.65,.19,.095,color,0,0,-.1)
  for(let i=0;i<5;i++)disk(root,.043,.022,ink,0,-1.03-i*.15,.002)
  box(root,1.63,1.92,.48,.23,silver,0,0,0,.8,.25)
  box(root,1.52,1.8,.23,.115,'#0b0c11',0,0,.19)
  for(let i=0;i<3;i++){
    const arc=part(root,new T.TorusGeometry(.54-.128*i,.053,12,70,Math.PI*(1.67-i*.21)),['#ff673c','#c6ef43','#48cbf5'][i],0,0,.325)
    arc.rotation.z=1.57
  }
  box(root,.055,.56,.025,.012,white,0,.21,.39).rotation.z=-.43
  box(root,.41,.052,.025,.01,white,-.15,0,.392).rotation.z=-.29
  disk(root,.063,.04,color,0,0,.414)
  part(root,new T.CylinderGeometry(.13,.13,.13,40),silver,.853,.31,0,.78).rotation.z=1.57
  root.rotation.set(.19,-.46,-.34)
}
function speaker(root,color){
  box(root,2.16,2.5,1.54,.32,color)
  for(const [r,tint,z] of [[.86,ink,.76],[.81,'#36383e',.8],[.74,ink,.83],[.59,'#34353e',.84],[.4,ink,.87]]){
    disk(root,r,.09,tint,0,-.24,z)
  }
  ring(root,.69,.095,'#19191e',0,-.24,.89)
  part(root,new T.SphereGeometry(.32,36,24),'#29292e',0,-.24,.93).scale.z=.48
  disk(root,.19,.1,ink,0,.86,.76)
  ring(root,.16,.019,silver,0,.86,.82)
  part(root,new T.CylinderGeometry(.21,.21,.12,36),silver,.51,1.29,0,.75)
  root.rotation.set(.24,-.45,.05)
}
export async function render(kind,color){
  const model=new T.Group()
  ;[headphones,watch,cameraBody,speaker][kind](model,color)
  const bounds=new T.Box3().setFromObject(model,true)
  const size=bounds.getSize(new T.Vector3())
  model.position.copy(bounds.getCenter(new T.Vector3())).negate()
  const pivot=new T.Group()
  pivot.add(model)
  scene.add(pivot)
  const scale=3.78/Math.max(size.x,size.y)
  pivot.scale.setScalar(scale)
  renderer.render(scene,camera)
  const png=renderer.domElement.toDataURL('image/webp',.96).split(',')[1]
  const buffer=await new GLTFExporter().parseAsync(pivot,{binary:true})
  scene.remove(pivot)
  const glb=await new Promise(resolve=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result.split(',')[1])
    reader.readAsDataURL(new Blob([buffer]))
  })
  return {png,glb}
}
