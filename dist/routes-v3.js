// Coordinates are in metres. Sight lines are clipped against expanded obstacle rectangles.
export const places=[]
for(let [i,z] of [28,0,-28].entries()){
 places.push({name:'Gate B'+(6+i),hi:'गेट B'+(6+i),icon:'plane-takeoff',x:7,z:z+2,face:0,desc:['Mumbai','Singapore','Dubai'][i]+' · Departures'})
 places.push({name:['Check-in','Aurelia Lounge','Café Aura'][i],hi:['चेक-इन','ऑरेलिया लाउंज','कैफ़े ऑरा'][i],icon:['luggage','armchair','coffee'][i],x:-7.5,z,face:-Math.PI/2,desc:['Counters 11–15 · Bag drop','Seating · Refreshments','Coffee · Snacks'][i]})
}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function planner(obstacles){
 const boxes=obstacles.map(([x,z,w,h])=>[x-w/2-.33,x+w/2+.33,z-h/2-.33,z+h/2+.33])
 function clear(a,b){
 for(let [l,r,t,d] of boxes){
 if((a.x<l&&b.x<l)||(a.x>r&&b.x>r)||(a.z<t&&b.z<t)||(a.z>d&&b.z>d))continue
 let dx=b.x-a.x||1e-10,dz=b.z-a.z||1e-10
 let u=(l-a.x)/dx,v=(r-a.x)/dx,p=(t-a.z)/dz,q=(d-a.z)/dz
 if(Math.max(0,Math.min(u,v),Math.min(p,q))<=Math.min(1,Math.max(u,v),Math.max(p,q)))return false
 }
 return true
 }
 const nodes=[]
 for(let [l,r,t,d] of boxes)for(let x of [l-.16,r+.16])for(let z of [t-.16,d+.16]){
 if(clear({x,z},{x,z}))nodes.push({x,z})
 }
 const edges=nodes.map((a,i)=>nodes.flatMap((b,j)=>i!==j&&clear(a,b)?[j]:[]))
 // A* on the visibility graph, with Euclidean distance as the heuristic.
 function path(a,b){
 if(clear(a,b))return [b]
 const n=nodes.length,pts=nodes.concat(a,b),open=new Set([n]),g=pts.map(()=>Infinity),prev=[]
 g[n]=0
 while(open.size){
 let best=Infinity,i
 for(let j of open){let f=g[j]+dist(pts[j],b);if(f<best){best=f;i=j}}
 if(i===n+1){let result=[];for(;i!==n;i=prev[i])result.unshift(pts[i]);return result}
 open.delete(i)
 let next=i===n?nodes.flatMap((p,j)=>clear(a,p)?[j]:[]):edges[i]
 if(clear(pts[i],b))next=next.concat(n+1)
 for(let j of next){let cost=g[i]+dist(pts[i],pts[j]);if(cost<g[j]){g[j]=cost;prev[j]=i;open.add(j)}}
 }
 return []
 }
 return {path,clear}
}
places.push({name:'Security',hi:'सुरक्षा जाँच',icon:'shield-check',x:-7.5,z:11,face:-Math.PI/2,desc:'Passenger screening · Demo'},{name:'Immigration',hi:'इमिग्रेशन',icon:'book-user',x:-7.5,z:-11,face:-Math.PI/2,desc:'International departures · Demo'})
export const layout=[]
for(let z=-35;z<=35;z+=14)layout.push([-5.5,z,1,1],[-4.5,z+1.25,1.2,1.2])
for(let z of [28,0,-28]){
 layout.push([7,z,4,1.2],[-9.65,z,1.5,9.8])
 for(let d of [-10,-7,6,9])layout.push([6,z+d,5.78,.86])
}
