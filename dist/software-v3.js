import {traffic} from './motion.js'
// Perspective projection for browsers without hardware accelerated WebGL.
export async function software(container,canvas){
 const bg=new Image();bg.src='apron.webp';await bg.decode()
 const [chairs,tree,marble,lounge,cafe,guest,walnut,checkin]=await Promise.all(['chairs','tree','stone','lounge','cafe','guest','walnut','checkin'].map(async name=>{let img=new Image();img.src=name+'.webp';await img.decode();return img}))
 container.replaceChildren(canvas)
 const c=canvas.getContext('2d'),obstacles=[],forms=[]
 let W,H,F,X,Y,Z,sa,ca,sp,cp,above
 function poly(points,color,name='',roof=false){
 const mid=[0,1,2].map(i=>points.reduce((a,p)=>a+p[i],0)/points.length)
 forms.push({points,color,name,mid,roof})
 }
 function plate(x,y,z,w,d,col,roof=false){poly([[x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d]],col,'',roof)}
 function front(x,y,z,w,h,col,str='',roof=false){poly([[x-w,y+h,z],[x+w,y+h,z],[x+w,y-h,z],[x-w,y-h,z]],col,str,roof)}
 function side(x,y,z,d,h,col,str=''){poly([[x,y+h,z-d],[x,y+h,z+d],[x,y-h,z+d],[x,y-h,z-d]],col,str)}
 function object(x,y,z,w,h,d,col,top,end){
 plate(x,y+h,z,w,d,top)
 front(x,y,z+d,w,h,col);front(x,y,z-d,w,h,col)
 side(x+w,y,z,d,h,end);side(x-w,y,z,d,h,end)
 }
 for(let z=-35;z<=35;z+=14){
 obstacles.push([-5.5,z,1,1],[-4.5,z+1.25,1.2,1.2])
 forms.push({mid:[-5.5,4,z],column:true})
 forms.push({mid:[-4.5,1.72,z+1.25],sprite:tree})
 }
 for(let [i,z] of [28,0,-28].entries()){
 for(let d of [-10,-7,6,9]){
 let r=z+d;obstacles.push([6,r,5.78,.86])
 for(let k=0;k<8;k++){
 let f=forms.length
 let x=3.48+k*.72
 plate(x,.018,r,.42,.49,'#15192287')
 object(x,.45,r,.325,.055,.26,'#1a181c','#343338','#805e43')
 front(x,.84,r-.27,.322,.345,'#15191f')
 front(x,.84,r-.265,.294,.318,'#25262a')
 front(x,1.19,r-.27,.32,.012,'#b38457')
 side(x-.347,.73,r,.24,.022,'#c39664')
 front(x-.347,.53,r,.023,.21,'#90704e')
 if(k%3===0||k===7)side(x,.18,r,.055,.18,'#a18970')
 for(let a=f+1;a<forms.length;a++)forms[a].seat=r
 forms.push({mid:[x,.63,r],sprite:chairs,k})
 }}
 obstacles.push([7,z,4,1.2],[-9.65,z,1.5,9.8])
 object(7,.55,z,2,.55,.59,'#765038','#d5aa73','#513528')
 front(7,.55,z+.601,1.97,.49,'#563922','A U R E L I A')
 for(let j of [6,8])object(j,1.36,z,.36,.21,.04,'#15191e','#25262a','#6b5e50')
 front(4,4,z,2.24,.55,'#0b1421','✈   B'+(i+6)+'   Boarding')
 front(4,3.44,z,2.23,.021,'#ffdd94')
 for(let j of [2.2,5.8])front(j,6.24,z,.02,1.7,'#181719','',true)
 if(i>0){
 object(-9.65,.46,z,.74,.46,4.9,'#64381f','#24201c','#542b15')
 side(-8.9,.83,z,4.9,.028,'#ffd086')
 for(let k=-35;k<=35;k++)side(-8.89,.42,z+k*.138,.036,.37,'#95592d')
 continue
 }
 
 for(let n=-2;n<=2;n++){
 let a=z+n*1.95
 object(-9.65,.58,a,.75,.58,.95,'#64412d','#cfae8d','#8a5737')
 side(-8.88,1,a,.93,.03,'#ffd891')
 object(-9.8,1.39,a,.05,.23,.35,'#15191e','#23262a','#151a25')
 if(i===0)side(-10.12,2.3,a,.78,.35,'#0a1e32','Desk '+(13-n))
 side(-10.1,1.93,a,.78,.016,'#ffcf79')
 for(let k=-7;k<=7;k++)side(-8.89,.48,a+k*.12,.031,.42,'#613927')
 side(-8.86,.075,a,.96,.05,'#17191b')
 }}
 for(let z of [-11,11]){
 side(-11.53,1.4,z,2.42,1.4,'#132431')
 for(let u of [-2.26,-1.12,0,1.12,2.26]){
 side(-11.47,1.4,z+u,.036,1.4,'#ab9673')
 }
 side(-11.49,1.15,z,2.3,.09,'#526773')
 side(-11.5,3.16,z,2.4,.51,'#081522',z>0?'Passenger security':'Immigration')
 side(-11.48,2.65,z,2.37,.025,'#ffca74')}
 for(let [x,z] of [[9.9,-3.1],[-8.3,26]])forms.push({mid:[x,.88,z],sprite:guest})
 function facade(img,z){
 for(let j=0;j<128;j++){
 let t=z+6.3-j*12.6/128
 let a=cam([-10.46,4.2,t]),b=cam([-10.46,4.2,t-12.6/128]),e=cam([-10.46,0,t])
 if(Math.min(a[2],b[2],e[2])<.05)continue
 let [l,h]=screen(a),[r,y]=screen(b),[m,v]=screen(e)
 if(r<0||l>W)continue
 c.save();c.transform(r-l+1.55,y-h,m-l,v-h,l-.65,h)
 c.drawImage(img,img.width*j/128,0,img.width/128,img.height,0,0,1,1);c.restore()
 }}
 function cam([x,y,z]){
 x-=X;y-=Y;z-=Z
 let d=x*sa-z*ca
 return [x*ca+z*sa,y*cp-d*sp,d*cp+y*sp]
 }
 function screen(p){return [W/2+F*p[0]/p[2],H/2-F*p[1]/p[2]]}
 function draw(pts,color,name=''){
 let input=pts.map(cam),out=[]
 for(let i=0;i<input.length;i++){
 let a=input[i],b=input[(i+1)%input.length]
 if(a[2]>.06)out.push(a)
 if((a[2]>.06)!=(b[2]>.06)){
 let t=(.06-a[2])/(b[2]-a[2])
 out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.06])}}
 if(out.length<3)return
 let q=out.map(screen)
 if(q.every(p=>p[0]<0)||q.every(p=>p[0]>W)||q.every(p=>p[1]<0)||q.every(p=>p[1]>H))return
 c.beginPath();for(let p of q)c.lineTo(...p);c.closePath();c.fillStyle=color;c.fill()
 if(name&&input.every(p=>p[2]>.06)){
 let [a,b,d,e]=q
 if(a[0]>b[0]){[a,b,d,e]=[b,a,e,d]}
 let w=b[0]-a[0],h=(e[1]-a[1]+d[1]-b[1])/2
 if(w<9||h<4)return
 c.save();c.clip();c.translate((a[0]+b[0])/2,(a[1]+b[1]+d[1]+e[1])/4);c.rotate(Math.atan2(b[1]-a[1],w));c.fillStyle='#ffda91';c.font='bold '+h*.47+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(name,0,0,w*.9);c.restore()
 }}
 function strip(a,b,w,col,y){
 draw([[a,y,-42],[a+w,y,-42],[b+w,y,42],[b,y,42]],col)
 }
 function sprite(f){
 let [x,y,z]=f.mid
 if(f.sprite===guest){
 if(above||f.dist<1.45)return
 let p=cam([x,0,z]);if(p[2]<.25)return
 let [l,v]=screen(p),h=1.76*F/p[2],w=.46*h
 c.save();c.globalAlpha=.19;c.translate(l,v);c.scale(1,-.82);c.drawImage(guest,-w/2,-h,w,h);c.restore()
 c.drawImage(guest,l-w/2,v-h,w,h);return
 }
 if(f.sprite===tree){
 let p=cam([x,0,z]);if(p[2]<.12)return
 let a=screen(p),b=screen(cam([x,y*2,z])),w=2.23*F/p[2]
 c.drawImage(tree,a[0]-w/2,b[1],w,a[1]-b[1]);return
 }
 if(Z-z<1||above)return
 const count=f.dist>230?2:6
 for(let i=0;i<count;i++){
 let u=x-.36+i*.72/count
 let a=cam([u,1.24,z]),b=cam([u+.72/count,1.24,z]),e=cam([u,0,z])
 if(Math.min(a[2],b[2],e[2])<.09)continue
 let [l,t]=screen(a),[r,h]=screen(b),[m,v]=screen(e)
 if(r<0||l>W)continue
 c.save();c.transform(r-l+.7,h-t,m-l,v-t,l,t)
 c.drawImage(chairs,(f.k+i/count)*chairs.width/8,0,chairs.width/(8*count),chairs.height,0,0,1,1)
 c.restore()
 }
 }
 function column(f){
 let [x,_,z]=f.mid
 if(above){draw([[x-.5,0,z],[x+.5,0,z],[x+.5,8,z],[x-.5,8,z]],'#584b3d');return}
 let p=cam([x,0,z]),q=cam([x,8,z])
 if(p[2]<.2||q[2]<.2)return
 let [l,b]=screen(p),[m,t]=screen(q),w=.53*F/p[2],r=.53*F/q[2]
 let g=c.createLinearGradient(l-w,b,l+w,b)
 for(let [a,col] of [[0,'#111925'],[.23,'#423e3d'],[.42,'#151722'],[.74,'#433d3a'],[.91,'#c69361'],[1,'#5c4130']])g.addColorStop(a,col)
 c.beginPath();c.moveTo(m-r,t);c.lineTo(m+r,t);c.lineTo(l+w,b);c.lineTo(l-w,b);c.fillStyle=g;c.fill()
 c.fillStyle='#f9c383';c.fillRect(l-w,b-w*.34,2*w,.04*w)
 }
 function part({a,b,w,d,col,shape}){
 let e=cam(a),f=cam(b)
 if(e[2]<.3||f[2]<.3)return
 let [l,t]=screen(e),[r,v]=screen(f),size=F*w/((e[2]+f[2])*.5)
 let g=c.createLinearGradient(l-size*.55,t,l+size*.55,t)
 g.addColorStop(0,'#101521');g.addColorStop(.78,col);g.addColorStop(1,'#805a39')
 c.beginPath();c.moveTo(l,t);c.lineTo(r,v);c.strokeStyle=g;c.lineWidth=size;c.lineCap=shape==='box'?'butt':'round';c.stroke()
 }
 function render(x,y,z,yaw,pitch,over,time=0){
 X=x;Y=y;Z=z;sa=Math.sin(yaw);ca=Math.cos(yaw);sp=Math.sin(pitch);cp=Math.cos(pitch);above=over
 W=innerWidth;H=innerHeight;F=.74*H
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 c.fillStyle='#172638';c.fillRect(0,0,W,H)
 let horizon=H/2+F*sp/cp
 const skyFade=c.createLinearGradient(0,0,0,Math.max(15,horizon-F*.34))
 skyFade.addColorStop(0,'#112343');skyFade.addColorStop(1,'#173c75')
 if(!over){c.fillStyle=skyFade;c.fillRect(0,0,W,H)}
 if(!over){
 for(let i=0;i<W;i+=2){
 let bearing=yaw+Math.atan((i-W/2)/F),u=.9+(bearing-Math.PI/2)/2.78+(Z-10)/120
 u=1-Math.abs(((u%2+2)%2)-1)
 c.drawImage(bg,Math.min(bg.width-3,u*bg.width),0,3,bg.height,i,horizon-F*.39,2,F*.73)}
 let u=(time+11)%35/35
 let air=cam([25,3.1+8*u,47-u*92])
 if(air[2]>2){
 let [tx,ty]=screen(air),scale=F/air[2]
 c.save();c.translate(tx,ty);c.scale(scale,scale);c.rotate(.1)
 c.beginPath();c.moveTo(-1,0);c.bezierCurveTo(-.94,-.1,-.88,-.12,-.65,-.12)
 for(let [a,b] of [[.64,-.1],[.92,-.41],[1,-.41],[.92,-.06],[1.05,.01],[.86,.02],[.44,.08],[.24,.08],[.57,.27],[.4,.27],[-.16,.09],[-.75,.08]])c.lineTo(a,b)
 c.fillStyle='#4e4144';c.fill();c.beginPath();c.ellipse(-.05,.12,.126,.052,0,0,7);c.fill();c.restore()
 }
 if(horizon>F*.39){
 const seam=horizon-F*.39,fade=c.createLinearGradient(0,seam,0,seam+F*.095)
 fade.addColorStop(0,'#173c75');fade.addColorStop(1,'#173c7500')
 c.fillStyle=fade;c.fillRect(0,seam-2,W,F*.097)
 }
 for(let j=-42;j<42;j+=3){
 draw([[-12,0,j],[-12,8,j],[-12,8,j+3.02],[-12,0,j+3.02]],'#38271f')
 for(let k=0;k<12;k++){
 let a=j+k*.25;draw([[-11.98,0,a],[-11.98,8,a],[-11.98,8,a+.19],[-11.98,0,a+.19]],'#61412e')}
 for(let h of [.3,5.3])draw([[-11.96,h,j],[-11.96,h+.06,j],[-11.96,h+.06,j+3],[-11.96,h,j+3]],'#ffe2ab')}
 facade(lounge,0);facade(cafe,-28);facade(checkin,28)
 for(let j=-42;j<=42;j+=4)draw([[11.95,0,j],[11.95,8,j],[11.95,8,j+.12],[11.95,0,j+.12]],'#171b21')
 for(let h of [.1,1,5.8])draw([[11.95,h,-42],[11.95,h+.06,-42],[11.95,h+.06,42],[11.95,h,42]],'#171921')
 for(let j of [-42,42])for(let a=-12;a<=12;a+=3)draw([[a,0,j],[a,8,j],[a+.1,8,j],[a+.1,0,j]],'#151a21')
 draw([[-12,8,-42],[12,8,-42],[12,8,42],[-12,8,42]],'#2d1c16')
 c.save();c.clip();c.globalAlpha=.62;c.fillStyle=c.createPattern(walnut,'repeat');c.fillRect(0,0,W,H);c.restore()
 for(let j=0;j<108;j++){
 let a=-12+j*24/108;strip(a,a,.182,['#481b0e89','#77391773','#350f0785'][j%3],7.98-.31*Math.cos(a*.55))}
 for(let a of [-10,10]){c.shadowColor='#ffb441';c.shadowBlur=12;draw([[a,7.94,-42],[a+.096,7.94,-42],[a+.096,7.94,42],[a,7.94,42]],'#fff1c8');c.shadowBlur=0}
 }
 if(!over)for(let side of [-1,1]){
 c.shadowColor='#ff9439';c.shadowBlur=0
 for(let i=0;i<84;i++){
 let a=side*4+1.9*Math.sin(i*.1),b=side*4+1.9*Math.sin((i+1)*.1)
 draw([[a-.35,7.41,i-42],[a+.52,7.41,i-42],[b+.52,7.41,i-40.99],[b-.35,7.41,i-40.99]],'#ffa13116')
 draw([[a-.16,7.41,i-42],[a+.32,7.41,i-42],[b+.32,7.41,i-40.99],[b-.16,7.41,i-40.99]],'#ff96332e')
 draw([[a,7.41,i-42],[a+.16,7.41,i-42],[b+.16,7.41,i-40.99],[b,7.41,i-40.99]],'#ffe3ae')
 }
 c.shadowBlur=0}
 let floor=c.createLinearGradient(0,Math.max(0,horizon),0,H);floor.addColorStop(0,'#655250');floor.addColorStop(1,'#1b202b')
 draw([[-12,0,-42],[12,0,-42],[12,0,42],[-12,0,42]],over?'#81756b':floor)
 if(!over&&horizon>1&&horizon<H){
 c.save();c.clip();c.globalAlpha=.49;c.translate(0,2*horizon);c.scale(1,-1)
 
 c.drawImage(canvas,0,0)
 c.restore()
 c.save();c.clip();c.globalAlpha=.48;c.globalCompositeOperation='multiply';c.fillStyle=c.createPattern(marble,'repeat');c.fillRect(0,0,W,H);c.restore()
 c.save();c.clip();let sx=W/2+F*Math.tan(Math.PI/2-yaw+(.83-.9-(Z-10)/120)*2.78)
 if(Math.cos(Math.PI/2-yaw+(.83-.9-(Z-10)/120)*2.78)>0){
 let shine=c.createLinearGradient(sx-H*.48,0,sx+H*.48,0)
 for(let [a,b] of [[0,'#ff872100'],[.28,'#ff87212f'],[.46,'#ffac4585'],[.50,'#ffde8caf'],[.54,'#ffac4585'],[.72,'#ff87212f'],[1,'#ff872100']])shine.addColorStop(a,b)
 c.globalCompositeOperation='screen';c.fillStyle=shine;c.fillRect(0,0,W,H)}
 c.restore()}
 for(let j=-12;j<=12;j+=2)draw([[j,0,-42],[j+.014,0,-42],[j+.014,0,42],[j,0,42]],'#27222180')
 for(let j=-42;j<=42;j+=2)draw([[-12,0,j],[12,0,j],[12,0,j+.014],[-12,0,j+.014]],'#27222180')
 if(!over){
 for(let [a,b,w,d] of obstacles){
 draw([[a-w/2,0,b-d/2],[a+w/2,0,b-d/2],[a+w/2-2.8,0,b+d/2-.85],[a-w/2-2.8,0,b+d/2-.85]],'#170d155b')
 }}
 const moving=over?[]:traffic(time,x,z).map(p=>({mid:p.a.map((a,i)=>(a+p.b[i])/2),part:p}))
 const frame=forms.concat(moving)
 for(let f of frame){let [a,b,d]=f.mid;f.dist=(a-X)**2+(b-Y)**2+(d-Z)**2}
 frame.sort((a,b)=>b.dist-a.dist)
 for(let f of frame){
 if(cam(f.mid)[2]<-5)continue
 if(f.column){column(f);continue}
 if(f.part){part(f.part);continue}
 if(f.sprite){sprite(f);continue}
 if(f.seat!==undefined&&Z-f.seat>=1&&!over)continue
 if(!over||!f.roof)draw(f.points,f.color,f.name)
 }
 if(!over){
 let sunX=W/2+F*Math.tan(Math.PI/2-yaw+(.83-.9-(Z-10)/120)*2.78)
 if(Math.cos(Math.PI/2-yaw+(.83-.9-(Z-10)/120)*2.78)>0){
 let glow=c.createRadialGradient(sunX,horizon,0,sunX,horizon,H*.38)
 glow.addColorStop(0,'#ffda7670');glow.addColorStop(.27,'#ff912527');glow.addColorStop(1,'#ffa63e00')
 c.fillStyle=glow;c.fillRect(0,0,W,H)}
 let tint=c.createLinearGradient(0,0,W,0);tint.addColorStop(0,'#06172a45');tint.addColorStop(.55,'#f6ae4106');tint.addColorStop(1,'#ff983717')
 c.fillStyle=tint;c.fillRect(0,0,W,H)
 let shade=c.createRadialGradient(W*.52,H*.49,H*.15,W*.52,H*.49,Math.max(W,H)*.7)
 shade.addColorStop(0,'#00000000');shade.addColorStop(1,'#00091c9c');c.fillStyle=shade;c.fillRect(0,0,W,H)
 }
 }
 function point(x,y){let u=(x-W/2)/F,v=(H/2-y)/F,d=cp-v*sp,t=-Y/(v*cp+sp);return t>0?{x:X+t*(u*ca+d*sa),z:Z+t*(u*sa-d*ca)}:null}
 return {render,point,obstacles,project(x,y,z){let p=cam([x,y,z]);return p[2]>.06?screen(p):null}}
}
