import {flights,clock,status,get,eligible} from './flights-v3.js'
import {places} from './routes-v3.js'
const $=id=>document.getElementById(id)
const html=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const date=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
const day=d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
const btn=(id,label,cls='')=>`<button id="${id}" class="${cls}">${label}</button>`
const go=(id,label)=>btn(id,label,'go wideBtn')
const demo='Aurelia · T1 · Simulation'
const origin=Date.now()
const now=()=>1005+((Date.now()-origin)/60000)%30
const gate=f=>places.find(p=>p.name==='Gate '+f.gate)
export function journeys({modal,navigate,start,cancelRoute,travel,arrivals}){
 const dialog=document.querySelector('dialog')
 let trip=JSON.parse(localStorage.getItem('at-trip')||'null'),timer,watch,hyd=JSON.parse(localStorage.getItem('at-hyd')||'{}')
 function stop(){clearInterval(timer);if(watch!=null)navigator.geolocation.clearWatch(watch);watch=null}
 dialog.addEventListener('close',()=>{if(!dialog.open)stop()})
 function show(title,body,sub=demo){
 stop();modal(`<section class="journey"><div class="kicker">${sub}</div><h2>${title}</h2>${body}</section>`);dialog.scrollTop=0
 }
 function save(){if(trip)localStorage.setItem('at-trip',JSON.stringify(trip));else localStorage.removeItem('at-trip')}
 function board(incoming=false){
 show('Flight information',`<div class="tabs">${btn('out','Departures',incoming?'':'chosen')}${btn('in','Arrivals',incoming?'chosen':'')}</div>
 <div class="row"><label>Flight or city<input id="query" type="search" placeholder="Search flights"></label><label>Airline<select id="air"><option value="">All airlines</option><option>Aurelia Air</option><option>Solara Airways</option></select></label></div>
 <p id="demoTime"></p><div id="list"></div><p>Simulated schedule only. For a real connection in Hyderabad, use HYD layover.</p>${btn('toHyd','Open HYD layover ↗','quiet')}`)
 function refresh(){
 const t=now(),term=$('query').value.toLowerCase().replaceAll(' ','')
 $('demoTime').textContent='Demo clock '+clock(t)+' · Terminal 1 · Select a flight'
 const items=flights.filter(f=>!!f.inbound===incoming&&(!$('air').value||f.airline===$('air').value)&&(f.city+f.code+f.id).toLowerCase().includes(term))
 $('list').innerHTML=items.map(f=>`<button class="flight" data-id="${f.id}"><span>${clock(f.eta)}${f.eta!==f.time?'<small><s>'+clock(f.time)+'</s></small>':''}</span><span>${f.city}<small>${f.id} · ${f.airline}</small></span><span>${f.gate}</span><em class="${['Delayed','Cancelled','Final call'].includes(status(f,t))?'alert':''}">${status(f,t)}</em></button>`).join('')||'<p>No flights match. Try a different city or airline.</p>'
 }
 $('out').onclick=()=>board();$('in').onclick=()=>board(true);$('toHyd').onclick=hydGuide
 $('query').oninput=$('air').onchange=refresh
 $('list').onclick=e=>{let b=e.target.closest('[data-id]');if(b)flight(get(b.dataset.id))}
 refresh();timer=setInterval(refresh,15000)
 }
 function banner(f){return `<div class="route"><small>${f.airline} · ${f.id}</small><b>${f.inbound?f.city+' → Aurelia':'Aurelia → '+f.city}</b><small>${clock(f.eta)} &nbsp; · &nbsp; Gate ${f.gate} &nbsp; · &nbsp; ${f.international?'International':'Domestic'}</small></div>`}
 function flight(f){
 show(f.inbound?'Arrival':'Departure',banner(f)+`<p>${status(f,now())} · Scheduled ${clock(f.time)} · Estimated ${clock(f.eta)}</p>`+(eligible(f)?go('book','Plan this flight'):f.inbound?go('connect','Practise a connection'):'')+btn('routeTo','Directions to '+f.gate,'wideBtn')+btn('return','← All flights','quiet'))
 if($('book'))$('book').onclick=()=>plan(f.id)
 if($('connect'))$('connect').onclick=()=>transfer(f.id)
 $('routeTo').onclick=()=>navigate(gate(f));$('return').onclick=()=>board(!!f.inbound)
 }
 const opts=(arr,id)=>arr.map(f=>`<option value="${f.id}" ${id===f.id?'selected':''}>${clock(f.eta)} · ${f.city} · ${f.id}</option>`).join('')
 function plan(id='AT218'){
 show('Plan your journey',`<form id="details"><label>Departure flight<select id="chosenFlight">${opts(flights.filter(eligible),id)}</select></label><div id="summary"></div>
 <div class="row"><label>Demo passenger<input id="pax" required maxlength="36" value="Alex Morgan"></label><label>Departure date<input type="date" id="date" required min="${date()}" value="${date()}"></label></div>
 <div class="checks"><label><input type="checkbox" id="newbie" checked>First flight tips</label><label><input type="checkbox" id="access">Step-free route</label></div>
 <p>Use fictional details. ${trip?'Saving will replace your current demo journey.':'Your demo journey stays in this browser.'}</p>
 ${go('savePlan','Save journey & continue')}</form>
 <div class="row">${btn('transfer','Practise a layover','wideBtn')}${btn('real','HYD layover guide','wideBtn')}</div>`)
 const refresh=()=>$('summary').innerHTML=banner(get($('chosenFlight').value));refresh();$('chosenFlight').onchange=refresh
 $('transfer').onclick=()=>transfer();$('real').onclick=hydGuide
 $('details').onsubmit=e=>{
 e.preventDefault();const name=$('pax').value.trim();if(!name){$('pax').value='';$('pax').reportValidity();return}
 exercise=null;cancelRoute();trip={id:$('chosenFlight').value,name,date:$('date').value,tips:$('newbie').checked,access:$('access').checked,ref:'AT'+Math.floor(1000+Math.random()*9000),bags:0,step:1}
 save();itinerary()
 }
 }
 function steps(){
 const f=get(trip.id)
 return [['Terminal entrance',null,0],['Check-in',places[1],4],...(trip.bags?[['Bag drop',places[1],5]]:[]),['Security',places.find(p=>p.name==='Security'),10],...(f.international?[['Immigration',places.find(p=>p.name==='Immigration'),8]]:[]),['Departure lounge',places[3],0],['Gate '+f.gate,gate(f),0],['Aircraft boarding',gate(f),5]]
 }
 function itinerary(){
 if(!trip)return plan()
 const f=get(trip.id),all=steps(),s=trip.step,stage=all[s]
 show('My journey',banner(f)+`<p>${html(trip.name)} · ${day(trip.date)} · Ref <strong>${trip.ref}</strong></p>
 <progress value="${s}" max="${all.length}"></progress>
 ${trip.tips&&stage?'<div class="notice">Next · '+stage[0]+'. '+(['Check-in','Bag drop'].includes(stage[0])?'Have your booking reference ready.':stage[0]==='Security'?'Follow signs for passenger security and airport staff instructions.':stage[0]==='Immigration'?'Have your travel documents ready.':'Check the flight display for your gate before boarding.')+'</div>':''}
 ${trip.access?'<p>Step-free · All destinations are on the same level.</p>':''}
 ${s===1?go('kiosk','Start virtual check-in'):stage?go('continue','Continue to '+stage[0]):'<h3>Journey complete</h3>'}
 ${trip.seat?btn('pass','View boarding pass · Seat '+trip.seat,'wideBtn'):btn('counter','Walk to check-in','wideBtn')}
 <h3>Itinerary · ${s} of ${all.length} complete</h3><p>Demo estimates · walking / processing</p>
 ${all.map(([label,p,mins],i)=>`<div class="stage ${i<s?'done':''}"><b>${i<s?'✓':i+1}</b><span>${label}</span><small>${p?travel(all[i-1][1]||{x:0,z:13},p):0}s / ${mins} min</small></div>`).join('')}
 <div class="row">${btn('another','New journey','quiet')}${btn('remove','Clear journey','quiet')}</div>`)
 if(s===1){$('kiosk').onclick=kiosk;$('counter').onclick=()=>guided(places[1])}
 if($('continue'))$('continue').onclick=()=>{exercise=null;guided(stage[1])}
 if($('pass'))$('pass').onclick=pass
 $('another').onclick=()=>plan();$('remove').onclick=()=>{trip=null;cancelRoute();save();dialog.close()}
 }
 function kiosk(){
 show('Virtual check-in',banner(get(trip.id))+`<p>Confirm the passenger and demo booking reference.</p><div class="notice">${html(trip.name)} · ${day(trip.date)} · ${trip.ref}</div>
 <form id="verify"><label>Booking reference<input id="ref" required maxlength="6" placeholder="${trip.ref}" autocomplete="off"></label><p id="error" role="alert"></p>${go('next','Confirm & select seat')}</form>${btn('fill','Use demo reference','quiet')}`)
 $('fill').onclick=()=>$('ref').value=trip.ref
 $('verify').onsubmit=e=>{e.preventDefault();if($('ref').value.trim().toUpperCase()!==trip.ref){$('error').textContent='Reference does not match this demo booking.';return}seats()}
 }
 function seats(){
 let seat=''
 const occupied=['1B','2C','2D','3A','3F','4E','5B','5C','6F']
 show('Choose your seat',`<p>Front of cabin · A and F are window seats. Dimmed seats are occupied.</p>
 <div class="cabin">${Array.from({length:6},(_,j)=>Array.from('ABC DEF',l=>{let id=(j+1)+l;return l===' '?'<span>'+(j+1)+'</span>':'<button data-seat="'+id+'" '+(occupied.includes(id)?'disabled':'')+'>'+id+'</button>'}).join('')).join('')}</div>
 <div class="row"><label>Checked bags<select id="bags"><option>0</option><option>1</option><option>2</option><option>3</option></select></label><label>Selected seat<input id="selection" readonly value="Choose above"></label></div>
 ${go('issue','Generate demo boarding pass')}`)
 $('issue').disabled=true
 document.querySelectorAll('[data-seat]').forEach(b=>b.onclick=()=>{document.querySelector('.cabin .chosen')?.classList.remove('chosen');b.classList.add('chosen');seat=b.dataset.seat;$('selection').value=seat;$('issue').disabled=false})
 $('issue').onclick=()=>{cancelRoute();trip.seat=seat;trip.bags=Number($('bags').value);trip.step=2;save();pass()}
 }
 function pass(){
 let f=get(trip.id)
 const values=[['Passenger',trip.name],['Flight',f.id],['Seat',trip.seat],['Date',day(trip.date)],['Gate',f.gate],['Terminal','1'],['Boarding',clock(f.eta-35)],['Departure',clock(f.eta)],['Bags',trip.bags]]
 show('Boarding pass',`<div class="pass"><div class="cap"><span>✈ &nbsp; ${f.airline}</span><span>${trip.ref}</span></div><div class="codes"><div>AUR<small>Aurelia</small></div>→<div>${f.code}<small>${f.city}</small></div></div><div class="details">${values.map(([k,v])=>'<div><small>'+k+'</small>'+html(v)+'</div>').join('')}</div><div class="demo">DEMO — NOT VALID FOR TRAVEL</div></div>
 ${go('download','Download PDF')}${btn('resume','Return to itinerary','wideBtn')}`)
 $('resume').onclick=itinerary
 $('download').onclick=()=>{
 const cv=document.createElement('canvas');cv.width=1500;cv.height=930
 const c=cv.getContext('2d')
 function rect(y,h,col){c.fillStyle=col;c.fillRect(0,y,1500,h)}
 function text(s,x,y,size,color='#13263a',width=430){c.font='bold '+size+'px Manrope, sans-serif';c.fillStyle=color;c.fillText(s,x,y,width)}
 rect(0,930,'#fff6e5');rect(0,125,'#101f34');text('AeroTwin   /   '+f.airline,62,79,43,'#ffda9c',900);text('BOARDING PASS    '+trip.ref,1010,78,30,'#fff')
 text('AUR    →    '+f.code,60,259,96,'#13263a',890);text('Aurelia to '+f.city,950,239,38,'#13263a',510)
 values.forEach(([k,v],i)=>{let x=65+(i%3)*478,y=355+Math.floor(i/3)*151;text(k.toUpperCase(),x,y,26,'#786443');text(String(v),x,y+60,44)})
 rect(801,129,'#f3c587');text('DEMO — NOT VALID FOR TRAVEL',300,882,48,'#43250e',1050)
 const doc=new window.jspdf.jsPDF({orientation:'landscape',unit:'pt',format:[750,465]})
 doc.addImage(cv.toDataURL('image/jpeg',.94),'JPEG',0,0,750,465);doc.save('AeroTwin-DEMO-'+f.id+'.pdf')
 }
 }
 let exercise=null
 async function guided(p){await navigate(p);if($('follow')&&!$('routeBox').hidden)$('follow').click()}
 function transfer(id='SA603'){
 show('Practise a layover',`<p>Fictional Aurelia terminal only. Use the HYD guide for Hyderabad.</p>
 <label>Arriving from<select id="arr">${opts(flights.filter(f=>f.inbound),id)}</select></label>
 <label>Connecting to<select id="dep">${opts(flights.filter(eligible),'AT218')}</select></label>
 <label>What does your airline require?<select id="checks"><option value="security">Transfer security, then gate</option><option value="desk">Check-in, security, then gate</option><option value="direct">Direct to gate</option></select></label>
 <div id="review" class="notice"></div>${go('practice','Start practice walk')}${btn('real','Open HYD layover guide','quiet')}`)
 let run
 function review(){
 const a=get($('arr').value),b=get($('dep').value),type=$('checks').value
 const points=[...type==='desk'?[places[1]]:[],...type==='direct'?[]:[places[6]],...b.international?[places[7]]:[],gate(b)]
 const mins=points.reduce((t,p,i)=>t+travel(i?points[i-1]:gate(a),p)/60+(p===places[6]?10:p===places[1]?4:p===places[7]?8:0),0)
 const gap=b.eta-a.eta,slack=gap-35-Math.ceil(mins)
 $('practice').disabled=gap<=0||a.city===b.city
 $('review').textContent=gap<=0?'Select a departure after your arrival.':a.city===b.city?'Choose a different onward city.':`${a.gate} → ${points.map(p=>p.name).join(' → ')}. Layover ${gap} min · Estimated walk and checks ${Math.ceil(mins)} min. ${slack>=0?slack+' min before simulated boarding starts.':'Boarding may already be underway when you arrive.'}`
 run={points,from:gate(a),flight:b}
 }
 for(let id of ['dep','arr','checks'])$(id).onchange=review
 review();$('real').onclick=hydGuide
 $('practice').onclick=async()=>{dialog.close();exercise=run;await start('walk',[run.from.x,run.from.z,0]);await guided(run.points[0])}
 }
 arrivals(p=>{
 const add=(text,fn)=>{let b=document.createElement('button');b.textContent=text;b.onclick=fn;$('routeBox').append(b)}
 if(exercise?.points[0]===p){
 exercise.points.shift()
 if(exercise.points.length){const next=exercise.points[0];add('Continue to '+next.name,()=>guided(next))}
 else{$('instruction').textContent='Connection complete · '+exercise.flight.id+' to '+exercise.flight.city;exercise=null}
 return
 }
 if(trip){
 let current=steps()[trip.step]
 if(current?.[1]===p){
 if(trip.step===1){add('Check in',kiosk);return}
 add('Complete '+current[0],()=>{cancelRoute();trip.step++;save();itinerary()});return
 }}
 if(p===places[1])add('Virtual check-in',()=>trip?itinerary():plan())
 })
 function hydGuide(){
 show('Hyderabad layover',`<div class="row"><a class="resource" target="_blank" rel="noopener" href="https://www.hyderabad.aero/flight-information">Live flights</a><a class="resource" target="_blank" rel="noopener" href="https://www.hyderabad.aero/rgia/airport-facilities/airport-terminal-maps">Terminal map</a></div>
 <div class="notice">Use the airport screens to confirm your gate. This checklist follows your updates. The Aurelia 3D map does not apply at HYD.</div>
 <div class="row"><label>Next flight<input id="num" maxlength="10" placeholder="Flight number" value="${html(hyd.num)}"></label><label>Confirmed gate<input maxlength="8" id="gate" placeholder="From screen" value="${html(hyd.gate)}"></label></div>
 <label>Boarding starts · India time<input type="datetime-local" id="when" value="${html(hyd.when)}"></label>
 <div id="countdown" role="status"></div>
 <label>Connection<select id="type"><option>Domestic → Domestic</option><option>Domestic → International</option><option>International → Domestic</option><option>International → International</option></select></label>
 <label>Bag and ticket status<select id="bag"><option>Not sure yet</option><option>Through ticket · onward pass and bags confirmed</option><option>Separate tickets or bag recheck required</option><option>Cabin bag only · onward pass ready</option></select></label>
 <label>Where are you?<select id="where"><option>Just landed</option><option>At the transfer desk</option><option>At check-in or bag drop</option><option>At passenger security</option><option>In departures</option><option>At my gate</option></select></label>
 <div id="advice" class="notice"></div>
 <h3>My transfer checklist</h3><div id="steps"></div>
 <p>Need help or short on time? Ask your airline or call <a href="tel:+914066546370">HYD 24/7 · +91 40 6654 6370</a>.</p>
 <h3>Airport proximity</h3><p class="muted">Optional location access while this guide is open. AeroTwin compares your position with the airport reference point on this device. It cannot identify indoor floors or gates. Coordinates are never saved by AeroTwin.</p>
 ${btn('locate','Check location','wideBtn')}<p id="near" role="status"></p>
 <p class="muted">Flight, gate, time and checklist are stored in this browser. <a target="_blank" rel="noopener" href="https://www.hyderabad.aero/passenger-guide">Passenger guide ↗</a> · <a href="https://www.hyderabad.aero/contact" target="_blank" rel="noopener">Contact ↗</a></p>${btn('erase','Clear HYD details','quiet')}`,'HYD · Hyderabad Airport')
 const write=()=>localStorage.setItem('at-hyd',JSON.stringify(hyd))
 function countdown(){
 let t=Date.parse($('when').value+'+05:30')-Date.now(),m=Math.ceil(t/60000)
 $('countdown').innerHTML=Number.isFinite(t)?'<div class="notice"><strong>'+(t>0?Math.floor(m/60)+' h '+m%60+' min until boarding':'Boarding time reached · Check with the airline')+'</strong><br>Based on your entry. Recheck delays and gate changes.</div>':''
 }
 function update(){
 const type=$('type').selectedIndex,bag=$('bag').selectedIndex,at=$('where').selectedIndex
 const confirmed=hyd.gate?'Gate '+hyd.gate.toUpperCase():'your confirmed gate'
 const desk=bag===0?'Ask your airline whether your bags are through-checked and if you need a new boarding pass.':bag===2?'Confirm baggage reclaim, recheck and the check-in deadline with your airline before leaving transfers.':'Confirm the onward boarding pass and baggage destination with your airline.'
 const intl=['Follow Domestic Transfers signs and confirm whether transfer security is required.','Ask for International Transfers and confirm document checks and emigration with your airline.','Confirm immigration, bag collection, customs and onward bag drop with airline staff.','Ask the international transfer desk about transit and document requirements before exiting.'][type]
 const instructions=[intl+' '+desk,desk+' '+intl,'Check your bag tag and boarding pass. Ask which passenger security entrance serves your flight.','Follow the marked passenger queue and staff directions. Recheck your flight on the departure board after screening.','Match your flight number to the departure screen. Follow posted signs to '+confirmed+'.','Confirm the flight number and destination at '+confirmed+'. Listen for boarding announcements.']
 $('advice').textContent=instructions[at]
 const items=[['Confirm onward travel',desk],['Transfer formalities',intl],['Passenger security','Ask transfer staff if screening is required. Mark complete when cleared or confirmed unnecessary.'],['Find '+confirmed,'Recheck the flight display and follow airport signs.']]
 hyd.done??=[]
 $('steps').innerHTML=items.map(([a,b],i)=>`<button class="step" aria-pressed="${!!hyd.done[i]}"><b>${hyd.done[i]?'✓':'○'}</b><span>${html(a)}<small>${html(b)}</small></span></button>`).join('')
 document.querySelectorAll('.step').forEach((el,i)=>el.onclick=()=>{hyd.done[i]=!hyd.done[i];write();update()})
 countdown()
 }
 for(let k of ['num','gate','when','type','where','bag']){
 let el=$(k);if(el.tagName==='SELECT')el.selectedIndex=hyd[k]||0
 el.oninput=()=>{hyd[k]=el.tagName==='SELECT'?el.selectedIndex:el.value;if(['type','bag','num'].includes(k))hyd.done=[];if(k==='gate'&&hyd.done)hyd.done[3]=false;write();update()}
 }
 update();timer=setInterval(countdown,10000)
 $('erase').onclick=()=>{hyd={};localStorage.removeItem('at-hyd');hydGuide()}
 $('locate').onclick=()=>{
 const b=$('locate'),info=$('near')
 function end(msg){if(watch!=null)navigator.geolocation.clearWatch(watch);watch=null;b.textContent='Check location';info.textContent=msg}
 if(watch!=null)return end('Location off.')
 if(!navigator.geolocation)return end('Location unavailable. Select your checkpoint above.')
 info.textContent='Waiting for location…';b.textContent='Stop location'
 watch=navigator.geolocation.watchPosition(({coords})=>{
 const km=Math.hypot((coords.latitude-17.24056)*111.2,(coords.longitude-78.42887)*106.2)
 info.textContent=(coords.accuracy>1500?'Signal too imprecise to confirm proximity.':km<4?'Near HYD airport.':'Approximately '+Math.round(km)+' km from HYD.')+' Reported accuracy ±'+Math.round(coords.accuracy)+' m. Confirm your indoor checkpoint manually.'
 },()=>end('No location available. Use the checkpoint selector instead.'),{timeout:12000,maximumAge:30000})
 }
 }
 $('hyd').onclick=hydGuide;$('flights').onclick=()=>board();$('plan').onclick=()=>plan();$('trip').onclick=itinerary
}
