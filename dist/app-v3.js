import {tour,shots} from './motion.js'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let lastTrail=0,animationTime=0,lastDraw=0,velocityX=0,velocityZ=0,look=null,lastSpoken='',voice=false
function orient(direction,tilt){look=[direction,tilt]}
function say(message){
 if(!voice||message===lastSpoken||document.hidden)return
 lastSpoken=message
 const speech=new SpeechSynthesisUtterance(message)
 speech.lang=hi?'hi-IN':'en-IN'
 speechSynthesis.cancel();speechSynthesis.speak(speech)
}
import {planner,places,dist} from './routes-v3.js'
const $=id=>document.getElementById(id),dialog=document.querySelector('dialog'),nav=document.querySelector('nav')
const icons=()=>window.lucide?.createIcons()
addEventListener('load',icons)
icons()
let world,pending,active=false,mode='walk',x=0,z=13,yaw=.79,pitch=.02,orbit=innerWidth<650?0:.46,radius=innerWidth<650?84:69,paused=false,time=0,target,drag,joy=[0,0],keys={},dirty=true,hi=false
const clamp=(a,l,h)=>Math.min(h,Math.max(l,a)),tr=(a,b)=>hi?b:a
function modal(html){nav.classList.remove('open');$('content').innerHTML=html;dialog.showModal();icons()}
$('close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&!dialog.matches(':hover'))dialog.close()}
$('menu').onclick=()=>nav.classList.toggle('open')
$('back').onclick=document.querySelector('.brand').onclick=()=>{
 cancelRoute();active=false;nav.classList.remove('open');document.body.classList.remove('inside','touring');$('hud').hidden=true;$('back').className='active';$('home').inert=false
}
$('lang').onclick=()=>{
 modal('<h2>Language / भाषा</h2><button class="option">English</button><button class="option">हिन्दी</button>')
 document.querySelectorAll('.option').forEach((btn,i)=>btn.onclick=()=>{
 localStorage.setItem('language',i?'hi':'en');location.reload()})
}
hi=localStorage.getItem('language')==='hi'
if(hi){
 $('directions').textContent='दिशाएँ';$('find').lastChild.textContent='दिशाएँ'
 document.documentElement.lang='hi'
 for(const [id,name] of Object.entries({lang:'भाषा',full:'पूरी स्क्रीन',menu:'मेन्यू',mini:'टर्मिनल का नक्शा खोलें',prev:'पिछला पड़ाव',next:'अगला पड़ाव',sceneSelect:'टूर का पड़ाव',speed:'टूर की गति',scrub:'टूर का समय',reset:'दृश्य रीसेट करें',help:'नियंत्रण दिखाएँ',close:'बंद करें'}))$(id).ariaLabel=name
 function label(sel,v){let el=document.querySelector(sel);[...el.childNodes].find(n=>n.nodeType===3&&n.textContent.trim()).textContent=v}
 for(let [s,v] of Object.entries({'#plan span':'यात्रा बनाएँ','#flights':'उड़ानें','#trip':'मेरी यात्रा','#hyd':'HYD कनेक्शन','#loading':'टर्मिनल 1 खुल रहा है…','#back':'होम','#mapBtn':'टर्मिनल मानचित्र','#guide':'कैसे घूमें','#lang span':'हि','.eyebrow':'ऑरेलिया अंतरराष्ट्रीय हवाई अड्डा','h1':'आपका हवाई अड्डा।','em':'आने से पहले।','#enter':'3D में देखें','#tour':'टूर देखें','#sound':'ध्वनि बंद','#walk':'चलें','#over':'ऊपर से','#auto':'टूर','#mini span':'टर्मिनल 1 ↗'}))label(s,v)
 document.querySelector('main p').textContent='उड़ान से पहले टर्मिनल घूमें और अपना गेट खोजें।'
 document.querySelector('h1').style.fontSize='min(8vw,9vh)'
 $('location').innerHTML='<i data-lucide="map-pin"></i>टर्मिनल 1 / गेट B7'
}
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{modal(tr('<h2>Fullscreen</h2><p>Use your browser’s fullscreen control on this device.</p>','<h2>पूरी स्क्रीन</h2><p>इस डिवाइस पर ब्राउज़र का फ़ुलस्क्रीन विकल्प चुनें।</p>'))}}
let audio
$('audio').onclick=async()=>{
 if(!audio){
 audio=new AudioContext()
 const b=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate),samples=b.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
 source.buffer=b;source.loop=true;filter.frequency.value=425;gain.gain.value=.14
 source.connect(filter).connect(gain).connect(audio.destination);source.start()
 function chime(){if(audio.state!=='running')return
 ;[523,659,784].forEach((f,i)=>{let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.4;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.038,t+.06);g.gain.exponentialRampToValueAtTime(.0001,t+2);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+2)})}
 await audio.resume();chime();setInterval(chime,28000)
 }else if(audio.state==='running')await audio.suspend();else await audio.resume()
 let on=audio.state==='running';document.querySelector('.wave').classList.toggle('on',on);$('sound').textContent=on?tr('Sound on','ध्वनि चालू'):tr('Sound off','ध्वनि बंद')
}
$('guide').onclick=$('help').onclick=()=>modal(tr(`<h2>How to explore</h2><p><strong>Walk</strong> with WASD, arrow keys or the touch joystick. Drag to look around. Click a clear spot on the floor to walk there.</p><p><strong>Overview</strong> lets you orbit by dragging and zoom with the scroll wheel or two fingers. Select a destination label for directions, or tap open floor to enter there.</p><p><strong>Terminal map</strong> starts directions to gates and facilities. Select Guide me for automatic walking, or follow the blue arrows yourself. The gold arrow shows your position.</p><p><strong>Tour</strong> visits ten stops. Pick a stop, change the speed, or choose Walk to take over. Select the speaker on a route for optional voice directions. Use ↺ to reset.</p><p>Terminal 1 is a fictional, single-level simulation.</p>`,`<h2>कैसे घूमें</h2><p>WASD, तीर या जॉयस्टिक से चलें। देखने के लिए खींचें। फ़र्श पर टैप करके वहाँ जाएँ।</p><p>ऊपर से देखने के लिए खींचें और दो उँगलियों से ज़ूम करें। नक्शे पर गेट चुनें। टूर रोककर खुद चल सकते हैं।</p>`))
let graph,goal,route=[],following=false,arrived=false,stopTime=0,walkPath=[]
const trail=$('trail'),ink=trail.getContext('2d'),loc=p=>tr(p.name,p.hi)
const describe=p=>tr(p.desc,['मुंबई · प्रस्थान','काउंटर 11–15 · बैग जमा करें','सिंगापुर · प्रस्थान','बैठने की जगह · जलपान','दुबई · प्रस्थान','कॉफ़ी · नाश्ता','यात्री सुरक्षा जाँच · अभ्यास','अंतरराष्ट्रीय प्रस्थान · अभ्यास'][places.indexOf(p)])
const position=()=>({x,z})
const bearing=p=>Math.atan2(p.x-x,z-p.z)
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
function length(path){return path.reduce((s,p,i)=>s+dist(p,i?path[i-1]:position()),0)}
function estimate(m){return Math.ceil(m)+tr(' m  ·  ',' मी · ')+tr('~'+Math.ceil(m/1.35)+' sec walk','लगभग '+Math.ceil(m/1.35)+' सेकंड')}
function directory(){
 modal('<h2>'+tr('Directions','दिशाएँ')+'</h2><p>'+tr('Walk from your current position in Terminal 1.','टर्मिनल 1 में अपने स्थान से चलें।')+'</p><input id="search" aria-label="' +tr('Search destinations','स्थान खोजें')+'" placeholder="'+tr('Search gates, cafés, check-in…','गेट या सुविधा खोजें')+'"><div id="results"></div>')
 function results(){
 let list=places.filter(p=>(p.name+p.hi+p.desc+describe(p)).toLowerCase().includes($('search').value.trim().toLowerCase())).sort((a,b)=>dist(position(),a)-dist(position(),b))
 $('results').innerHTML=list.map(p=>'<button class="destination"><i data-lucide="'+p.icon+'"></i><span>'+loc(p)+'<small>'+describe(p)+'</small></span><i data-lucide="arrow-up-right"></i></button>').join('')||tr('No matching destinations','कोई स्थान नहीं मिला')
 document.querySelectorAll('.destination').forEach((b,i)=>b.onclick=()=>navigate(list[i]))
 icons()
 }
 results();$('search').oninput=results
}
$('directions').onclick=$('find').onclick=directory
function cancelRoute(){
 if(voice)window.speechSynthesis.cancel();lastSpoken='';say.tag='';look=null;goal=null;route=[];following=arrived=false;$('routeBox').hidden=true;$('find').hidden=false;dirty=true
}
async function navigate(p){
 dialog.close();cancelRoute();await start('walk');if(!world)return
 goal=p;graph??=planner(world.obstacles);route=graph.path(position(),goal)
 if(!route.length){cancelRoute();hint(tr('Step into the aisle and try again','गलियारे में आकर फिर कोशिश करें'));return}
 orient(bearing(route[0]),-.17)
 $('hint').textContent='';$('find').hidden=true;$('routeBox').hidden=false
 $('routeBox').innerHTML='<div id="badge">'+tr('Terminal 1','टर्मिनल 1')+' · '+tr('On foot','पैदल')+'</div><strong>'+loc(p)+'</strong><button id="cancel" aria-label="' +tr('End route','मार्ग बंद करें')+'"><i data-lucide="x"></i></button><p id="remaining"></p><div id="instruction"></div><button id="follow"></button><button id="change">'+tr('Change','बदलें')+'</button>'
 if('speechSynthesis' in window){
 const b=document.createElement('button');b.title=tr('Voice directions','आवाज़ में निर्देश');b.id='voice';b.setAttribute('aria-label',b.title)
 function refresh(){b.setAttribute('aria-pressed',voice);b.innerHTML='<i data-lucide="'+(voice?'volume-2':'volume-x')+'"></i>';icons()}
 b.onclick=()=>{voice=!voice;say.tag='';lastSpoken='';if(voice){say.tag=$('instruction').textContent.split(' · ')[0].slice(2)+route.length;say(loc(goal)+'. '+$('instruction').textContent.slice(2).replace(' · ', ' ').replace(/ m$/,tr(' metres',' मीटर')))}else speechSynthesis.cancel();refresh()}
 $('routeBox').append(b);refresh()
 }
 $('cancel').onclick=cancelRoute;$('change').onclick=directory
 $('follow').onclick=()=>{if(arrived){cancelRoute();return}if(mode==='over')start('walk');following=!following;dirty=true;target=null;walkPath=[]}
 icons()
}
function updateRoute(dt,manual,now){
 if(!goal)return
 if(arrived){if(dist(position(),goal)>1.4)cancelRoute();return}
 if(manual)following=false
 if(dist(position(),goal)<.34){
 arrived=true;following=false;route=[];orient(goal.face,.08);say(tr('Arrived at ','आप पहुँच गए हैं ')+loc(goal));dirty=true
 $('remaining').textContent=tr('You have arrived','आप पहुँच गए हैं')
 $('instruction').textContent=describe(goal);$('follow').textContent=tr('Done','समाप्त');onArrival?.(goal);return
 }
 if(!route.length||!graph.clear(position(),route[0])||(manual&&now-stopTime>300)){
 route=graph.path(position(),goal);stopTime=now
 }
 while(route.length>1&&graph.clear(position(),route[1]))route.shift()
 if(!route.length){cancelRoute();hint('Route unavailable');return}
 if(following&&mode==='walk'){
 let p=route[0],delta=angle(bearing(p)-yaw)
 look=null;yaw+=delta*(1-Math.exp(-dt*5.5));pitch+=(-.16-pitch)*(1-Math.exp(-dt*5))
 let step=Math.min(1,dt*1.35/Math.max(.001,dist(position(),p)))
 if(Math.abs(delta)<.55){x+=(p.x-x)*step;z+=(p.z-z)*step}
 dirty=true
 }
 let m=length(route),d=angle(bearing(route[0])-yaw)
 $('remaining').textContent=estimate(m)
 $('instruction').textContent=(Math.abs(d)>2.4?tr('↶ Turn around','↶ वापस मुड़ें'):d>.45?tr('↱ Turn right','↱ दाएँ मुड़ें'):d<-.45?tr('↰ Turn left','↰ बाएँ मुड़ें'):tr('↑ Straight ahead','↑ सीधे जाएँ'))+' · '+Math.ceil(dist(position(),route[0]))+tr(' m',' मी')
 if(voice){
 let cue=$('instruction').textContent.split(' · ')[0].slice(2)
 let tag=cue+route.length
 if(tag!==say.tag){say.tag=tag;say(cue+' '+Math.ceil(dist(position(),route[0]))+tr(' metres',' मीटर'))}
 }
 $('follow').textContent=following?tr('Pause','रोकें'):tr('Guide me','मार्गदर्शन')
}
function paintTrail(now){
 if(trail.width!==innerWidth||trail.height!==innerHeight){trail.width=innerWidth;trail.height=innerHeight}
 ink.clearRect(0,0,innerWidth,innerHeight)
 if(mode==='over'){
 for(let item of places){
 const pos=world.project(item.x,1,item.x>0?item.z-2:item.z)
 if(!pos)continue
 const [a,b]=pos
 ink.font='600 12px Manrope';ink.textAlign='center';ink.textBaseline='middle'
 const name=loc(item).replace('Gate ','').replace('Aurelia ','')
 const w=ink.measureText(name).width+18
 ink.fillStyle=item===goal?'#68d8ff':'#09172aef';ink.beginPath();ink.roundRect(a-w/2,b-12,w,24,9);ink.fill()
 ink.fillStyle=item===goal?'#081524':'#ffdda3';ink.fillText(name,a,b)
 }
 }
 if(!route.length)return
 let a=position(),off=0
 ink.lineCap='round';ink.lineJoin='round'
 for(let b of mode==='over'?route:route.slice(0,1)){
 let n=dist(a,b),dx=(b.x-a.x)/n,dz=(b.z-a.z)/n
 function project(t,s){return world.project(a.x+dx*t-dz*s,.055,a.z+dz*t+dx*s)}
 function shape(pts,col){
 if(pts.some(p=>!p))return
 ink.fillStyle=col;ink.beginPath();for(let p of pts)ink.lineTo(...p);ink.closePath();ink.fill()
 }
 let w=mode==='over'?.5:.155
 for(let i=0;i<n;i+=.2){let j=Math.min(i+.202,n)
 shape([project(i,w),project(j,w),project(j,-w),project(i,-w)],'#009fffaa')}
 for(let t=(now/880+1000-off)%2;t<n;t+=2){
 shape([[0,-1],[w,0],[0,1],[-w*.7,1],[w*.3,0],[-w*.7,-1]].map(([u,v])=>project(t+u,v*w)),'#d5ffff')}
 off+=n;a=b
 }
}

function map(canvas){
 const c=canvas.getContext('2d');c.clearRect(0,0,300,440)
 c.fillStyle='#253748';c.fillRect(89,10,122,420)
 c.fillStyle='#62788c'
 for(let [a,b,w,d] of world?.obstacles||[])c.fillRect(150+(a-w/2)*5,220+(b-d/2)*5,w*5,Math.max(5,d*5))
 c.font='bold 21px Arial';c.textAlign='center'
 for(let [i,s] of ['Café','Lounge','Check-in'].entries()){
 const y=80+i*140;c.fillStyle='#fff';c.fillText(hi?['कैफ़े','लाउंज','चेक-इन'][i]:s,42,y+6,82)
 c.fillStyle='#ffd38e';c.fillText('B'+(8-i),258,y+6)
 c.fillRect(206,y-12,6,24)}
 if(route.length){
 c.beginPath();c.moveTo(150+x*5,220+z*5)
 for(let p of route)c.lineTo(150+p.x*5,220+p.z*5)
 c.strokeStyle='#49ceff';c.lineWidth=5;c.stroke()
 c.beginPath();c.arc(150+goal.x*5,220+goal.z*5,8,0,Math.PI*2);c.fillStyle='#65e3ff';c.fill()
 }
 c.save();c.translate(150+x*5,220+z*5);c.rotate(yaw);c.fillStyle='#f8c778';c.strokeStyle='#091a27';c.lineWidth=3;c.beginPath();c.moveTo(0,-18);c.lineTo(12,11);c.lineTo(0,6);c.lineTo(-12,11);c.closePath();c.stroke();c.fill();c.restore()
}
$('mapBtn').onclick=$('mini').onclick=$('location').onclick=()=>{
 modal(tr('<h2>Terminal 1</h2><p>Select a gate or facility for walking directions.</p>','<h2>टर्मिनल 1</h2><p>गेट या सुविधा चुनें।</p>')+'<canvas width="300" height="440"></canvas><div class="gates">'+[6,7,8].map(i=>'<button class="option">'+tr('Gate ','गेट ')+'B'+i+'</button>').join('')+'</div>')
 const cv=dialog.querySelector('canvas');map(cv)
 function jump(n,left=false){navigate(places[2*(n-6)+Number(left)])}
 cv.onclick=e=>jump(8-clamp(Math.floor((e.offsetY/cv.clientHeight*440-10)/140),0,2),e.offsetX<cv.clientWidth*.44)
 dialog.querySelectorAll('.option').forEach((b,i)=>b.onclick=()=>jump(i+6))
}
function hint(s){clearTimeout(hint.t);$('hint').textContent=s;hint.t=setTimeout(()=>$('hint').textContent='',5200)}
async function start(m,point){
 nav.classList.remove('open')
 if(!world){
 $('loading').hidden=false
 try{world=await(pending??=import('./world-v3.js').then(w=>w.createWorld($('scene'))))}
 catch(err){console.error(err);pending=null;modal(tr('<h2>3D unavailable</h2><p>Enable WebGL 2 and hardware acceleration or open in a different browser. You can still view the terminal map.</p>','<h2>3D उपलब्ध नहीं है</h2><p>WebGL 2 और हार्डवेयर एक्सेलेरेशन चालू करें या दूसरा ब्राउज़र खोलें। टर्मिनल का नक्शा अभी भी देख सकते हैं।</p>'));return}
 finally{$('loading').hidden=true}
 }
 if(!active){active=true;document.body.classList.add('inside');$('home').inert=true;$('back').className='';$('hud').hidden=false;last=performance.now();requestAnimationFrame(tick)}
 if(point){[x,z,yaw]=point;pitch=.01}
 if(m==='auto'||point)cancelRoute();following=false;if(goal&&!arrived)$('follow').textContent=tr('Guide me','मार्गदर्शन');walkPath=[];
 mode=m;look=null;velocityX=velocityZ=0;$('chapters').hidden=m!=='auto';document.body.classList.toggle('touring',m==='auto');target=null;dirty=true;time=0;paused=false;keys={};joy=[0,0];drag=null
 for(let id of ['walk','over','auto'])$(id).classList.toggle('selected',m===id)
 $('pause').hidden=m!=='auto';$('pause').innerHTML='<i data-lucide="pause"></i>';$('pause').ariaLabel=tr('Pause','रोकें');icons()
 $('stick').hidden=m!=='walk';if(m==='auto'){hint('');return}
 hint(m==='walk'?tr(matchMedia('(pointer:coarse)').matches?'Drag to look • Use joystick to walk':'WASD to walk  ·  Drag to look  ·  Click floor to move','खींचकर देखें  ·  चलने के लिए फ़र्श पर टैप करें'):m==='over'?tr('Drag to rotate · Select a label for directions','खींचें  ·  ज़ूम करें  ·  फ़र्श पर टैप करें'):tr('Terminal 1  ·  Departures tour','टर्मिनल 1  ·  प्रस्थान टूर'))
}
$('enter').onclick=()=>start('walk',[0,13,.79])
$('tour').onclick=$('auto').onclick=()=>start('auto')
$('walk').onclick=()=>start('walk')
$('over').onclick=()=>start('over')
$('reset').onclick=()=>{orbit=innerWidth<650?0:.46;radius=innerWidth<650?84:69;start(mode,[0,13,.79])}
$('pause').onclick=()=>{if(paused&&time>=54)time=0;paused=!paused;$('pause').innerHTML='<i data-lucide="'+(paused?'play':'pause')+'"></i>';$('pause').ariaLabel=paused?tr('Resume','जारी रखें'):tr('Pause','रोकें');icons()}
function free(a,b){return Math.abs(a)<11.35&&Math.abs(b)<41.35&&!world.obstacles.some(([u,v,w,d])=>Math.abs(a-u)<w/2+.331&&Math.abs(b-v)<d/2+.331)}
$('sceneSelect').innerHTML=shots.map((a,i)=>'<option value="'+i+'">'+String(i+1).padStart(2,'0')+'  ·  '+a[hi?6:5]+'</option>').join('')
function seek(t){time=clamp(t,0,54);dirty=true}
$('sceneSelect').onchange=e=>seek(shots[+e.target.value][0])
$('scrub').oninput=e=>seek(+e.target.value)
$('prev').onclick=()=>seek([...shots].reverse().find(s=>s[0]<time-.4)?.[0]??0)
$('next').onclick=()=>seek(shots.find(s=>s[0]>time+.4)?.[0]??54)
$('speed').onclick=()=>{let n=Number($('speed').dataset.speed);n=n===1?1.5:n===1.5?2:n===2?.5:1;$('speed').dataset.speed=n;$('speed').textContent=n+'×'}
const el=$('scene'),touches=new Map()
function gap(){let [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)}
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,d:0};touches.set(e.pointerId,drag)}
el.onpointermove=e=>{
 if(!drag||!touches.has(e.pointerId))return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y,prev=touches.size===2?gap():0
 drag={x:e.clientX,y:e.clientY,d:drag.d+Math.hypot(dx,dy)};touches.set(e.pointerId,drag)
 if(mode==='auto')return
 following=false;look=null
 if(prev&&mode==='over')radius=clamp(radius*prev/Math.max(1,gap()),10,85)
 else if(mode==='over')orbit-=dx*.008
 else{yaw+=dx*.005;pitch=clamp(pitch-dy*.004,-1.35,1.25)}
 dirty=true
}
el.onpointerup=e=>{
 touches.delete(e.pointerId);let click=drag&&drag.d<6&&!touches.size;drag=null
 if(!click||mode==='auto')return
 for(let item of places){
 let pos=world.project(item.x,mode==='over'?1:1.5,item.x>0?item.z-2:item.z)
 if(pos&&Math.hypot(e.clientX-pos[0],e.clientY-pos[1])<(mode==='over'?27:52)){navigate(item);return}
 }
 let p=world.point(e.clientX,e.clientY)
 if(!p||!free(p.x,p.z)){hint(tr('Select a clear spot on the floor','फ़र्श पर खाली जगह चुनें'));return}
 if(mode==='over')start('walk',[p.x,p.z,.6]);else{graph??=planner(world.obstacles);following=false;walkPath=graph.path(position(),p);target=walkPath.shift();look=null}
}
el.onpointercancel=e=>{touches.delete(e.pointerId);drag=null}
el.onwheel=e=>{if(mode==='over'){radius=clamp(radius+e.deltaY*.04,10,85);dirty=true}}
let stick=$('stick')
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
stick.onpointermove=e=>{if(!stick.hasPointerCapture(e.pointerId))return
 let r=stick.getBoundingClientRect(),a=e.clientX-r.left-47,b=e.clientY-r.top-47,k=Math.max(28,Math.hypot(a,b));joy=[a/k,-b/k];stick.firstChild.style.transform='translate('+joy[0]*28+'px,'+(-joy[1]*28)+'px)'}
stick.onlostpointercapture=()=>{joy=[0,0];stick.firstChild.style.transform=''}
onkeydown=e=>{if(!dialog.open&&active)keys[e.code]=true}
onkeyup=e=>keys[e.code]=false
onblur=()=>keys={}
addEventListener('resize',()=>dirty=true)
let last=0
function tick(now){
 if(!active)return
 requestAnimationFrame(tick)
 const frameMs=now-last
 let dt=Math.min(following||mode==='auto'?.45:.12,(now-last)/1000);last=now
 if(dialog.open||document.hidden)return
 if((mode==='auto'&&!paused)||following||velocityX||velocityZ)world.sample?.(frameMs)
 if(!reduced.matches&&mode!=='over'&&!paused&&!document.hidden){
 animationTime+=dt
 if(now-lastDraw>70)dirty=true
 }
 if(mode==='auto'){
 if(!paused){time=Math.min(54,time+dt*Number($('speed').dataset.speed));dirty=true}
 if(dirty){
 let p=tour(time);x=p.x;z=p.z;yaw=p.yaw;pitch=p.pitch
 $('sceneSelect').value=String(p.index);$('scrub').value=time
 if(time>=54&&!paused)$('pause').click()
 }
 }else if(mode==='walk'){
 let k=(a,b)=>Number(!!(keys[a]||keys[b])),a=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft')+joy[0],b=k('KeyW','ArrowUp')-k('KeyS','ArrowDown')+joy[1]
 if(look){
 const k=reduced.matches?1:1-Math.exp(-dt*6)
 yaw+=angle(look[0]-yaw)*k;pitch+=(look[1]-pitch)*k
 if(Math.abs(angle(look[0]-yaw))+Math.abs(look[1]-pitch)<.001)look=null
 dirty=true
 }
 const kMove=reduced.matches?1:1-Math.exp(-dt*13)
 velocityX+=(a*Math.cos(yaw)+b*Math.sin(yaw)-velocityX)*kMove
 velocityZ+=(a*Math.sin(yaw)-b*Math.cos(yaw)-velocityZ)*kMove
 if(Math.hypot(velocityX,velocityZ)<.01||(following&&!a&&!b)||target)velocityX=velocityZ=0
 let dx=velocityX,dz=velocityZ
 if(a||b){target=null;walkPath=[];look=null}
 if(target){dx=target.x-x;dz=target.z-z;if(Math.hypot(dx,dz)<.001)target=walkPath.shift()}
 let len=Math.hypot(dx,dz)
 if(len){
 let scale=Math.min(target?len:1,dt*(target?3:2.65))/(target?len:Math.max(len,1))
 let u=x+scale*dx,v=z+scale*dz
 if(target&&!free(u,v)){target=null;hint(tr('Path blocked · Walk around the obstacle','रास्ता बंद है'))}
 else{if(free(u,z))x=u;if(free(x,v))z=v}
 dirty=true
 }}
 if(goal&&mode==='walk')updateRoute(dt,!!(target||joy[0]||joy[1]||Object.values(keys).some(Boolean)),now)
 if(!dirty){if(route.length&&now-lastTrail>50){paintTrail(now);lastTrail=now}return}dirty=false;lastDraw=now
 if(mode==='over'){let d=radius*.53;world.render(d*Math.sin(orbit),radius*.85,d*Math.cos(orbit),-orbit,-1.013,true)}
 else world.render(x,1.66,z,yaw,pitch,false,animationTime)
 paintTrail(now);map($('mini').querySelector('canvas'))
}

import {journeys} from './journey-v3.js'
import {layout} from './routes-v3.js'
let onArrival,estimateGraph
journeys({modal,navigate,start,cancelRoute,arrivals:cb=>onArrival=cb,travel(a,b){
 estimateGraph??=planner(layout)
 return Math.ceil(estimateGraph.path(a,b).reduce((sum,p,i,pts)=>sum+dist(i?pts[i-1]:a,p),0)/1.35)
}})
