// Shared concourse choreography. Distances are in metres and the clock runs in seconds.
export const shots=[
 [0, .1,38,.13,.04,'Departure hall','प्रस्थान हॉल'],
 [6,-2.1,29,-1.4,.067,'Check-in','चेक-इन'],
 [12,-1.8,18,-.78,.055,'Passenger security','सुरक्षा जाँच'],
 [18,-.7,10,.57,.035,'Gate B7','गेट B7'],
 [23,.55,4.1,1.46,.013,'Runway view','रनवे'],
 [29,-.8,2,-1.36,.04,'Aurelia Lounge','ऑरेलिया लाउंज'],
 [35,-1.6,-9,-1.23,.04,'Immigration','इमिग्रेशन'],
 [41,-.4,-18,.48,.02,'Gate B8','गेट B8'],
 [48,-1.5,-27,-1.39,.06,'Café Aura','कैफ़े ऑरा'],
 [54,.35,-35,.67,.013,'West concourse','पश्चिम हॉल']
]
export function tour(t){
 let i=0
 while(i<shots.length-2&&t>=shots[i+1][0])i++
 let a=shots[i],b=shots[i+1],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])))
 const ease=u*u*(3-2*u),blend=k=>a[k]+(b[k]-a[k])*ease
 return {x:blend(1),z:blend(2),yaw:blend(3),pitch:blend(4),index:u<.5?i:i+1}
}
// Analytic two-link leg IK. The stance foot remains fixed relative to the floor.
export function traffic(time,eyeX,eyeZ){
 let parts=[]
 const add=(a,b,w,d,col,shape='round')=>parts.push({a,b,w,d,col,shape})
 for(let [lane,offset,v,coat,caseColor] of [[-2.7,48,1.17,'#1c2230','#9f9184'],[1.95,73,1.32,'#473426','#414853'],[-1.68,14,.99,'#222834','#604334'],[10.24,30,1.21,'#3d3531','#c59865']]){
 let travel=(time*v+offset)%80,z=40-travel
 if(Math.abs(z)>39.7||Math.hypot(eyeX-lane,eyeZ-z)<1.55)continue
 let phase=travel/1.42%1,bob=.018*Math.cos(phase*4*Math.PI),hip=.91+bob
 let pt=(u,y,q)=>[lane+u,y,z-q],skin='#936a51',hair='#211b1a',pants='#1a1d26'
 add(pt(0,hip-.065,0),pt(0,hip+.475,.046),.39,.245,coat,'box')
 add(pt(0,hip+.45,.046),pt(0,hip+.59,.07),.127,.12,skin)
 add(pt(0,hip+.56,.073),pt(0,hip+.785,.079),.177,.205,skin)
 add(pt(0,hip+.617,.048),pt(0,hip+.811,.064),.194,.213,hair)
 for(let s of [-1,1]){
 const q=(phase+(s===1?.5:0))%1,u=Math.max(0,(q-.5)*2)
 let toe=q<.5?.355-1.42*q:-.355+.71*u*u*(3-2*u),lift=.125*Math.sin(Math.PI*u)
 let cy=.085+lift,dy=hip-cy,len=Math.hypot(toe,dy),bend=Math.sqrt(Math.max(0,.45*.45-len*len/4))
 let knee=pt(s*.095,(hip+cy)*.5+toe*bend/len,toe*.5+dy*bend/len)
 let ankle=pt(s*.095,cy,toe)
 add(pt(s*.095,hip,0),knee,.18,.195,pants)
 add(knee,ankle,.14,.15,pants)
 add(pt(s*.095,.054+lift,toe-.075),pt(s*.095,.054+lift,toe+.18),.122,.105,'#11151a','shoe')
 let elbow=pt(s*.232,hip+.196,s===1?-.075:-toe*.47)
 let hand=pt(s*.265,hip-.028,s===1?-.17:-toe*.84+.085)
 add(pt(s*.178,hip+.44,.04),elbow,.143,.14,coat)
 add(elbow,hand,.113,.107,coat)
 add(hand,pt(s*.265,hip-.1,s===1?-.17:-toe*.84+.085),.083,.08,skin)
 }
 for(let a of [.21,.32]){
 add(pt(a,.45,-.47),pt(a,hip-.04,-.17),.018,.018,'#c9b79b')
 add(pt(a,.058,-.62),pt(a,.058,-.58),.07,.085,'#191919')
 }
 add(pt(.265,.09,-.596),pt(.265,.53,-.413),.34,.22,caseColor,'box')
 }
 return parts
}
