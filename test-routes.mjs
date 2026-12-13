import {planner,places,dist} from './dist/routes-v3.js'
import {software} from './dist/software-v3.js'
import assert from 'node:assert/strict'
globalThis.Image=class{async decode(){}}
const {obstacles}=await software({replaceChildren(){}},{getContext(){}})
const g=planner(obstacles)
let count=0
for(let a of [...places,{x:0,z:13}])for(let b of places){
 if(a===b)continue
 let path=g.path(a,b)
 assert.equal(path.at(-1),b)
 let p=a
 for(let q of path){
 assert(g.clear(p,q))
 for(let i=0;i<dist(p,q);i+=.05){
 const t=i/dist(p,q),x=p.x+(q.x-p.x)*t,z=p.z+(q.z-p.z)*t
 assert(!obstacles.some(([u,v,w,h])=>Math.abs(x-u)<w/2+.33&&Math.abs(z-v)<h/2+.33))
 }
 p=q
 }
 count++
}
console.log(count+' routes verified, '+obstacles.length+' obstacles')
