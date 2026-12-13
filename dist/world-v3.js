import {traffic} from './motion.js'
import {flights,clock} from './flights-v3.js'
import * as T from './three.module.min.js'
import {Reflector} from './Reflector.js'
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'

export async function createWorld(container){
const mobile=matchMedia("(pointer: coarse)").matches
const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{antialias:!mobile})
if(!context)return (await import('./software-v3.js')).software(container,canvas)
const renderer=new T.WebGLRenderer({canvas,context})
container.replaceChildren(renderer.domElement)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.045,300)
scene.background=new T.Color(0x152638)
const hall=new T.Group(),roof=new T.Group(),exterior=new T.Group()
scene.add(hall,roof,exterior)
const light=new T.DirectionalLight(0xffc683,3.1)
light.position.set(15,7,5)
scene.add(light,new T.HemisphereLight(0xffe6ca,0x879bbc,.91))
const sky=await new T.TextureLoader().loadAsync('apron.webp')
sky.colorSpace=T.SRGBColorSpace
const env=sky.clone();env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
scene.environment=env;scene.environmentIntensity=.32
function plane(group,x,y,z,w,h,rot,material){
 const o=new T.Mesh(new T.PlaneGeometry(w,h),material)
 o.position.set(x,y,z);o.rotation.y=rot;group.add(o);return o
}
const pi=Math.PI,skyMat=new T.MeshBasicMaterial({map:sky})
plane(exterior,29,2,-28,158,52.67,-pi/2,skyMat)
for(const s of [-1,1])plane(exterior,0,2,50*s,94,31.33,s===1?pi:0,skyMat)
const floor=new Reflector(new T.PlaneGeometry(24,84),{textureWidth:mobile?384:768,textureHeight:mobile?256:512,multisample:0})
floor.rotation.x=-pi/2;hall.add(floor)
const stone=await new T.TextureLoader().loadAsync('stone.webp')
stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.anisotropy=8
floor.material.uniforms.marble={value:stone}
floor.material.vertexShader='varying vec2 tile;\n'+floor.material.vertexShader.replace('vUv =','tile=position.xy; vUv =')
floor.material.fragmentShader='uniform sampler2D marble; varying vec2 tile;\n'+floor.material.fragmentShader.replace('gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );',`
vec2 gr=abs(fract(tile/1.65)-.5);
float edge=smoothstep(.495,.5,max(gr.x,gr.y));
float grain=fract(sin(dot(floor(tile*130.),vec2(12.9898,78.233)))*43758.545);
float vein=sin(tile.x*5.+sin(tile.y*4.+sin(tile.x*9.)));
float sun=pow(max(0.,cos((tile.x+tile.y*.43)*.54)),8.);
vec3 stone=texture2D(marble,tile/6.6).rgb*.135+.004*grain+sun*vec3(.13,.064,.018)*smoothstep(-7.,9.,tile.x);
float streak=exp(-abs(tile.y+(.73*tile.x)+6.)*.37);
stone+=streak*vec3(.29,.106,.024)*(.66+grain*.46);
gl_FragColor=vec4((stone+base.rgb*.43)*(1.-edge*.38),1.);`)
const batches=new Map(),dummy=new T.Object3D(),cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,32),leaf=new T.SphereGeometry(1,8,5)
const metal='#8a8580',dark='#19212c',black='#0d151f',gold='#cd985d',lit='!#ffdf9d'
function item(group,g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 const key=group.id+'-'+g.id+'-'+c
 if(!batches.has(key))batches.set(key,{group,g,c,ms:[]})
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix()
 batches.get(key).ms.push(dummy.matrix.clone())
}
const box=(...a)=>item(hall,cube,...a),top=(...a)=>item(roof,cube,...a)
function panel(x,y,z,w,h,r,lines,bg='#071321'){
 let cv=document.createElement('canvas');cv.width=1024;cv.height=Math.round(1024*h/w)
 let ctx=cv.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,1024,cv.height)
 for(let [str,u,v,size,clr='#fff4da',align='center'] of lines){
 ctx.fillStyle=clr;ctx.textAlign=align;ctx.textBaseline='middle';ctx.font='bold '+size*cv.height+'px Arial';ctx.fillText(str,u*1024,v*cv.height,986)}
 let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return plane(hall,x,y,z,w,h,r,new T.MeshBasicMaterial({map}))
}
top('#33221c',8.2,0,24,.35,84)
for(let i=0;i<128;i++){
 let x=-12+i*.188
 top(['#d8a675','#ffcd91','#c69366','#deb684'][i%4],7.91-.38*Math.cos(x*.57),0,.166,.29,84)
}
for(let phase of [-1,1]){
 const curve=new T.CatmullRomCurve3(Array.from({length:46},(_,i)=>new T.Vector3(phase*4+1.9*Math.sin(i*.19),7.18,-42+i*84/45)))
 const strip=new T.Mesh(new T.TubeGeometry(curve,128,.083,8,false),new T.MeshBasicMaterial({color:0xffdfa1}))
 roof.add(strip)
}
for(let x of [-10,10]){
 top(lit,x,7.32,0,.11,.065,84)
 for(let z=-40;z<41;z+=4)item(roof,cyl,'!#fff5df',x+1,7.27,z,.105,.06,.105)
}
for(let z=-42;z<=42;z+=4)box(dark,11.89,4,z,.22,8,.1)
for(let y of [.18,1.05,5.8,7.75]){
 box(dark,11.9,y,0,.15,y===.18?.36:.075,84)
 for(let z of [-42,42])box(dark,0,y,z,24,.1,.18)
}
for(let z of [-42,42])for(let x=-12;x<=12;x+=3)box(dark,x,4,z,.14,8,.18)
box('#213040',-12,4,0,.2,8,84)
for(let i=0;i<280;i++)box(i%2?'#6f4228':'#8a5a39',-11.8,3.85,i*.3-42,.26,7.7,.21)
for(let y of [.25,4.8,6])box(lit,-11.64,y,0,.055,.05,84)
for(let z=-35;z<=35;z+=14){
 let up=new T.PointLight(0xffab4c,6,5)
 up.position.set(-4.8,.25,z);hall.add(up)
}
// Shared backlit cove and recessed downlights
for(let sign of [-1,1]){
 const spline=new T.CatmullRomCurve3(Array.from({length:46},(_,j)=>new T.Vector3(sign*4+1.9*Math.sin(j*.19),7.18,-42+j*84/45)))
 for(let r of [.17,.3,.52]){
 roof.add(new T.Mesh(new T.TubeGeometry(spline,128,r,6,false),new T.MeshBasicMaterial({color:0xff941b,transparent:true,opacity:.021/r,depthWrite:false,blending:T.AdditiveBlending})))
 }
}
const [lounge,cafe,guest,walnut,checkin]=await Promise.all(['lounge','cafe','guest','walnut','checkin'].map(async name=>{
 const map=await new T.TextureLoader().loadAsync(name+'.webp')
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map
}))
for(let [x,z] of [[9.9,-3.1],[-8.3,26]]){
 let visitor=new T.Sprite(new T.SpriteMaterial({map:guest,alphaTest:.16}))
 visitor.position.set(x,.88,z);visitor.scale.set(.81,1.76,1);exterior.add(visitor)
}
for(let z of [-11,11]){
 box('#172735',-11.56,1.4,z,.1,2.8,4.8)
 for(let u of [-2.26,-1.12,0,1.12,2.26])box(metal,-11.48,1.35,z+u,.06,2.7,.055)
 box('#7a8b9c',-11.46,1.16,z,.02,.14,4.6)
 panel(-11.41,3.16,z,4.8,1.02,pi/2,[[z>0?'Passenger security':'Immigration',.5,.5,.31,'#ffdc96']])
 for(let dz of [-2.45,2.45])box(gold,-11.5,1.62,z+dz,.18,3.24,.1)
 box(lit,-11.45,2.65,z,.13,.05,4.95)
}
const obstacles=[]
function block(x,z,w,d){obstacles.push([x,z,w,d])
 let o=plane(hall,x,.012,z,w*1.28,d*1.32,0,shadow);o.rotation.x=-pi/2}
let cv=document.createElement('canvas');cv.width=cv.height=128
let ctx=cv.getContext('2d'),gradient=ctx.createRadialGradient(64,64,5,64,64,64)
gradient.addColorStop(0,'#000c');gradient.addColorStop(.72,'#0008');gradient.addColorStop(1,'#0000');ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false})
for(let z=-35;z<=35;z+=14){
 item(hall,cyl,metal,-5.5,4,z,.48,8,.48)
 for(let y of [.13,.32,5.9,6.05,7.47])item(hall,cyl,y===.32||y===6.05?lit:gold,-5.5,y,z,.505,.065,.505)
 block(-5.5,z,1,1)
 let x=-4.5;z+=1.25
 item(hall,cyl,black,x,.46,z,.55,.92,.55)
 item(hall,cyl,gold,x,.87,z,.56,.055,.56)
 item(hall,cyl,'#4b3524',x,1.55,z,.06,1.5,.06)
 for(let k=0;k<120;k++){
 let a=k*2.4,b=Math.sin(k*17),r=.83*Math.sqrt(1-b*b)*(.8+.2*Math.sin(k*73))
 item(hall,leaf,['#44542a','#657437','#26391e'][k%3],x+Math.sin(a)*r,2.52+b*.97,z+Math.cos(a)*r,.08,.22,.07,b,a,k)}
 block(x,z,1.2,1.2);z-=1.25
}
let back=new RoundedBoxGeometry(.62,.74,.115,2,.055),pad=new RoundedBoxGeometry(.62,.115,.55,2,.05)
for(let [i,z] of [28,0,-28].entries()){
 const gate='B'+(6+i)
 for(let offset of [-10,-7,6,9]){
 let row=z+offset
 box(metal,6,.29,row,5.68,.095,.12)
 for(let k=0;k<8;k++){
 let x=3.48+k*.72
 item(hall,pad,dark,x,.46,row,1,1,1)
 item(hall,back,dark,x,.83,row-.3,1,1,1,-.18)
 box(metal,x-.34,.54,row,.038,.42,.05)
 box('#9a7652',x,1.195,row-.36,.57,.012,.024)
 box(black,x-.34,.77,row,.057,.043,.45)
 box(metal,x-.34,.74,row,.046,.045,.45)
 if(k%3===0||k===7){
 box(metal,x,.19,row,.08,.38,.08)
 box(metal,x,.05,row,.105,.08,.71)}
 }
 block(6,row,5.78,.86)
 }
 for(let x of [2.3,5.7])box(dark,x,5.9,z,.04,4,.04)
 box(black,4,4,z,4.3,1.04,.14)
 for(let s of [-1,1])panel(4,4,z+s*.075,4.22,.95,s===1?0:pi,[['✈',.14,.48,.71,'#ffce54'],[gate,.45,.51,.76],['Boarding',.8,.52,.21]])
 box(lit,4,3.47,z,4,.035,.13)
 box('#634531',7, .55,z,3.8,1.1,1)
 for(let j=0;j<31;j++)box('#3c251c',5.15+j*.123,.54,z+.504,.025,1,.018)
 box(black,7,1.13,z,4,.09,1.2)
 box(lit,7,.94,z+.53,3.8,.04,.035)
 for(let x of [6,8]){
 box(dark,x,1.29,z,.07,.28,.07);box(black,x,1.52,z,.62,.36,.065)}
 block(7,z,4,1.2)
 panel(7,.54,z+.52,2,.55,0,[['A U R E L I A',.5,.5,.33,'#f3ce93']])
 if(i>0){
 plane(hall,-10.46,2.1,z,12.6,4.2,pi/2,new T.MeshBasicMaterial({map:i===1?lounge:cafe}))
 for(let dz of [-6.36,6.36])box(gold,-10.5,2.14,z+dz,.26,4.28,.1)
 box(lit,-10.41,4.26,z,.12,.046,12.85)
 box('#492b1b',-9.65,.45,z,1.48,.9,9.78)
 box('#2d2927',-9.65,.951,z,1.52,.1,9.82)
 box(lit,-8.9,.855,z,.04,.034,9.79)
 for(let j=-45;j<=45;j++)box('#825233',-8.9,.43,z+j*.107,.048,.78,.056)
 block(-9.65,z,1.5,9.8);continue
 }
 plane(hall,-11.52,2.2,z,12.6,4.2,pi/2,new T.MeshBasicMaterial({map:checkin}))
 for(let k=0;k<50;k++)box('#3c241b',-8.954,.51,z-4.8+k*.195,.03,.9,.023)
 for(let j=-2;j<=2;j++){
 let zz=z+j*1.95
 box('#5b3828',-9.65,.56,zz,1.36,1.12,1.88)
 box('#cebca5',-9.65,1.17,zz,1.5,.11,1.94)
 box(lit,-8.96,.98,zz,.04,.036,1.87)
 box(black,-10,1.45,zz,.09,.49,.69)
 if(i===0)panel(-10.12,2.33,zz,1.67,.77,pi/2,[[String(13-j),.5,.36,.47],['Bag drop',.5,.79,.17]],'#204865')
 else for(let k=0;k<4;k++)item(hall,cyl,k%2?gold:'#eee0cf',-9.4,1.33,zz+k*.2-.4,.073,.21,.073)
 }
 block(-9.65,z,1.5,9.8)
}
for(let z of [-16,16]){
 let lines=[['✈   Departures',.08,.1,.084,'#ffcc63','left']]
 flights.slice(0,7).forEach((f,j)=>lines.push([clock(f.eta)+'    '+f.id+'    '+f.city,.08,.24+j*.106,.042,'white','left'],[f.gate,.85,.24+j*.106,.048,'#ffdf92']))
 panel(-11.5,2.6,z,4.7,3,pi/2,lines)
}
for(let [x,z,w,d] of obstacles){
 const shade=plane(hall,x-1.04,.019,z-.41,w+3.2,d+.77,-.27,shadow)
 shade.rotation.order='YXZ';shade.rotation.x=-pi/2
}
walnut.wrapS=walnut.wrapT=T.RepeatWrapping
walnut.repeat.set(.16,11)
walnut.rotation=Math.PI/2
for(let {group,g,c,ms} of batches.values()){
 let mat=c.startsWith('!')?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshStandardMaterial({color:c,roughness:.43,metalness:c===metal?.79:.11})
 if(group===roof&&g===cube&&!c.startsWith('!')){mat.map=walnut;mat.emissiveMap=walnut;mat.emissive=new T.Color(0xffc195);mat.emissiveIntensity=.26}
 let mesh=new T.InstancedMesh(g,mat,ms.length);ms.forEach((m,i)=>mesh.setMatrixAt(i,m));group.add(mesh)
}
const bodies=['round','box','shoe'].map((_,i)=>{
 let mesh=new T.InstancedMesh(i===0?new T.SphereGeometry(.5,12,8):new RoundedBoxGeometry(1,1,1,2,i===1?.21:.3),new T.MeshStandardMaterial({roughness:.65}),120)
 mesh.frustumCulled=false;exterior.add(mesh);return mesh
})
const upAxis=new T.Vector3(0,1,0)
function animate(t,x,z){
 bodies.forEach(m=>m.count=0)
 for(let {a,b,w,d,col,shape} of traffic(t,x,z)){
 let m=bodies[shape==='round'?0:shape==='box'?1:2]
 let dir=new T.Vector3(...b).sub(new T.Vector3(...a))
 dummy.position.set(...a).addScaledVector(dir,.5)
 dummy.scale.set(w,dir.length()+(shape==='round'?w*.54:0),d)
 dummy.quaternion.setFromUnitVectors(upAxis,dir.normalize())
 dummy.updateMatrix();m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,new T.Color(col))
 }
 for(let mesh of bodies){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
 const u=(t+11)%35/35
 aircraft.position.set(25,3.1+u*8,47-u*92)
}
const aircraft=new T.Group()
const silver=new T.MeshStandardMaterial({color:0x9e9487,metalness:.47,roughness:.39})
function fuselage(x,y,z,w,h,d){
 const m=new T.Mesh(new T.SphereGeometry(1,16,8),silver);m.position.set(x,y,z);m.scale.set(w,h,d);aircraft.add(m);return m
}
fuselage(0,0,0,.112,.115,1.12)
for(let sign of [-1,1]){
 fuselage(.55*sign,.015,.14,.68,.026,.13).rotation.y=-sign*.38
 fuselage(.21*sign,.046,.87,.26,.018,.069).rotation.y=-sign*.35
 fuselage(.36*sign,-.08,-.06,.056,.06,.132)
}
fuselage(0,.14,.91,.025,.21,.096).rotation.x=.45
aircraft.rotation.x=.106;exterior.add(aircraft)
// Cap fill rate on high-DPI screens. Only adjust after sustained slow or fast frames.
let scale=1,frames=0,elapsed=0
function resize(){
 camera.aspect=innerWidth/innerHeight
 camera.updateProjectionMatrix()
 const budget=mobile?760000:2100000
 const ratio=Math.min(devicePixelRatio,mobile?1.35:1.5,Math.sqrt(budget/(innerWidth*innerHeight)))
 renderer.setPixelRatio(ratio*scale)
 renderer.setSize(innerWidth,innerHeight)
}
function sample(milliseconds){
 if(milliseconds<=0||milliseconds>500)return
 elapsed+=milliseconds
 if(++frames<30)return
 const avg=elapsed/frames
 elapsed=frames=0
 const next=avg>42?Math.max(.7,scale-.15):avg<22?Math.min(1,scale+.075):scale
 if(next!==scale){scale=next;resize()}
}
resize();addEventListener('resize',resize)
const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0)
return {obstacles,sample,project(x,y,z){
 let p=new T.Vector3(x,y,z).project(camera)
 return p.z>1||p.z< -1?null:[(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
 },render(x,y,z,yaw,pitch,above,t=0){
 if(!above)animate(t,x,z)
 roof.visible=exterior.visible=!above;camera.position.set(x,y,z);camera.rotation.set(pitch,-yaw,0,'YXZ');renderer.render(scene,camera)
},point(x,y){ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);return ray.ray.intersectPlane(ground,new T.Vector3())}}
}
