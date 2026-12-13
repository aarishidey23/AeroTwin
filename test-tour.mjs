import {tour,traffic,shots} from './dist/motion.js'
import {planner,layout} from './dist/routes-v3.js'
import assert from 'node:assert/strict'
const g=planner(layout)
let last=tour(0)
for(let i=0;i<=5400;i++){
 const p=tour(i/100)
 assert(g.clear(last,p))
 assert(Math.abs(p.yaw-last.yaw)<.01)
 if(i%10===0)for(let {a,b} of traffic(i/100,p.x,p.z)){
 assert([...a,...b].every(Number.isFinite))
 assert(g.clear({x:a[0],z:a[2]},{x:b[0],z:b[2]}))
 }
 last=p
}
console.log(shots.length+' stops, 5400 path segments and pedestrian lanes checked')
