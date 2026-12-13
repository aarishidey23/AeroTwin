import {flights,clock,status,get,eligible} from './flights-v3.js'
import {places} from './routes-v3.js'
const hi=localStorage.getItem('language')==='hi'
const tr=(en,hindi)=>hi?hindi:en
const cities={Goa:'गोवा',Chennai:'चेन्नई',Delhi:'दिल्ली',Mumbai:'मुंबई',Singapore:'सिंगापुर',Dubai:'दुबई',Kolkata:'कोलकाता',Bengaluru:'बेंगलुरु',Jaipur:'जयपुर',Pune:'पुणे'}
const city=f=>tr(f.city,cities[f.city])
const states={Cancelled:'रद्द',Arrived:'पहुँच गई',Departed:'रवाना',Delayed:'विलंबित','On time':'समय पर','Final call':'अंतिम बुलावा',Boarding:'बोर्डिंग जारी','Check-in open':'चेक-इन खुला'}
const state=(f,t)=>tr(status(f,t),states[status(f,t)])
const stageName=name=>tr(name,({'Terminal entrance':'टर्मिनल प्रवेश','Check-in':'चेक-इन','Bag drop':'बैग जमा करें',Security:'सुरक्षा जाँच',Immigration:'इमिग्रेशन','Departure lounge':'प्रस्थान लाउंज','Aircraft boarding':'विमान में प्रवेश'})[name]||name.replace('Gate ','गेट '))
const $=id=>document.getElementById(id)
const html=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const date=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
const day=d=>new Date(d+'T12:00:00').toLocaleDateString(tr('en-GB','hi-IN'),{day:'numeric',month:'short',year:'numeric'})
const btn=(id,label,cls='')=>`<button id="${id}" class="${cls}">${label}</button>`
const go=(id,label)=>btn(id,label,'go wideBtn')
const demo=tr('Aurelia · T1 · Simulation','ऑरेलिया · T1 · अभ्यास')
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
 show(tr('Flight information','उड़ान की जानकारी'),`<div class="tabs">${btn('out',tr('Departures','प्रस्थान'),incoming?'':'chosen')}${btn('in',tr('Arrivals','आगमन'),incoming?'chosen':'')}</div>
 <div class="row"><label>${tr('Flight or city','उड़ान या शहर')}<input id="query" type="search" placeholder="${tr('Search flights','उड़ान खोजें')}"></label><label>${tr('Airline','एयरलाइन')}<select id="air"><option value="">${tr('All airlines','सभी एयरलाइन')}</option><option>Aurelia Air</option><option>Solara Airways</option></select></label></div>
 <p id="demoTime"></p><div id="list"></div><p>${tr('Simulated schedule only. For a real connection in Hyderabad, use HYD layover.','यह अभ्यास समय सारणी है। हैदराबाद की वास्तविक यात्रा के लिए HYD कनेक्शन देखें।')}</p>${btn('toHyd',tr('Open HYD layover ↗','HYD कनेक्शन खोलें ↗'),'quiet')}`)
 function refresh(){
 const t=now(),term=$('query').value.toLowerCase().replaceAll(' ','')
 $('demoTime').textContent=tr('Demo clock ','अभ्यास का समय ')+clock(t)+tr(' · Terminal 1 · Select a flight',' · टर्मिनल 1 · उड़ान चुनें')
 const items=flights.filter(f=>!!f.inbound===incoming&&(!$('air').value||f.airline===$('air').value)&&(f.city+city(f)+f.code+f.id).toLowerCase().includes(term))
 $('list').innerHTML=items.map(f=>`<button class="flight" data-id="${f.id}"><span>${clock(f.eta)}${f.eta!==f.time?'<small><s>'+clock(f.time)+'</s></small>':''}</span><span>${city(f)}<small>${f.id} · ${f.airline}</small></span><span>${f.gate}</span><em class="${['Delayed','Cancelled','Final call'].includes(status(f,t))?'alert':''}">${state(f,t)}</em></button>`).join('')||tr('<p>No flights match. Try a different city or airline.</p>','<p>कोई उड़ान नहीं मिली। दूसरा शहर या एयरलाइन चुनें।</p>')
 }
 $('out').onclick=()=>board();$('in').onclick=()=>board(true);$('toHyd').onclick=hydGuide
 $('query').oninput=$('air').onchange=refresh
 $('list').onclick=e=>{let b=e.target.closest('[data-id]');if(b)flight(get(b.dataset.id))}
 refresh();timer=setInterval(refresh,15000)
 }
 function banner(f){return `<div class="route"><small>${f.airline} · ${f.id}</small><b>${f.inbound?city(f)+tr(' → Aurelia',' → ऑरेलिया'):tr('Aurelia → ','ऑरेलिया → ')+city(f)}</b><small>${clock(f.eta)} &nbsp; · &nbsp; ${tr('Gate ','गेट ')}${f.gate} &nbsp; · &nbsp; ${f.international?tr('International','अंतरराष्ट्रीय'):tr('Domestic','घरेलू')}</small></div>`}
 function flight(f){
 show(f.inbound?tr('Arrival','आगमन'):tr('Departure','प्रस्थान'),banner(f)+`<p>${state(f,now())}${tr(' · Scheduled ',' · निर्धारित ')}${clock(f.time)}${tr(' · Estimated ',' · अनुमानित ')}${clock(f.eta)}</p>`+(eligible(f)?go('book',tr('Plan this flight','इस उड़ान की योजना बनाएँ')):f.inbound?go('connect',tr('Practise a connection','कनेक्टिंग उड़ान का अभ्यास')):'')+btn('routeTo',tr('Directions to ','रास्ता देखें · ')+f.gate,'wideBtn')+btn('return',tr('← All flights','← सभी उड़ानें'),'quiet'))
 if($('book'))$('book').onclick=()=>plan(f.id)
 if($('connect'))$('connect').onclick=()=>transfer(f.id)
 $('routeTo').onclick=()=>navigate(gate(f));$('return').onclick=()=>board(!!f.inbound)
 }
 const opts=(arr,id)=>arr.map(f=>`<option value="${f.id}" ${id===f.id?'selected':''}>${clock(f.eta)} · ${city(f)} · ${f.id}</option>`).join('')
 function plan(id='AT218'){
 show(tr('Plan your journey','यात्रा की योजना बनाएँ'),`<form id="details"><label>${tr('Departure flight','प्रस्थान उड़ान')}<select id="chosenFlight">${opts(flights.filter(eligible),id)}</select></label><div id="summary"></div>
 <div class="row"><label>${tr('Demo passenger','अभ्यास यात्री')}<input id="pax" required maxlength="36" value="Alex Morgan"></label><label>${tr('Departure date','प्रस्थान की तारीख')}<input type="date" id="date" required min="${date()}" value="${date()}"></label></div>
 <div class="checks"><label><input type="checkbox" id="newbie" checked>${tr('First flight tips','पहली उड़ान के सुझाव')}</label><label><input type="checkbox" id="access">${tr('Step-free route','बिना सीढ़ियों का रास्ता')}</label></div>
 <p>${tr('Use fictional details.','काल्पनिक जानकारी भरें।')} ${trip?tr('Saving will replace your current demo journey.','सहेजने पर पुरानी अभ्यास यात्रा बदल जाएगी।'):tr('Your demo journey stays in this browser.','अभ्यास यात्रा इसी ब्राउज़र में रहेगी।')}</p>
 ${go('savePlan',tr('Save journey & continue','सहेजें और आगे बढ़ें'))}</form>
 <div class="row">${btn('transfer',tr('Practise a layover','कनेक्शन का अभ्यास'),'wideBtn')}${btn('real',tr('HYD layover guide','HYD में उड़ान बदलें'),'wideBtn')}</div>`)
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
 show(tr('My journey','मेरी यात्रा'),banner(f)+`<p>${html(trip.name)} · ${day(trip.date)}${tr(' · Ref ',' · कोड ')}<strong>${trip.ref}</strong></p>
 <progress value="${s}" max="${all.length}"></progress>
 ${trip.tips&&stage?'<div class="notice">' +tr('Next · ','अगला पड़ाव · ')+stageName(stage[0])+'. '+(['Check-in','Bag drop'].includes(stage[0])?tr('Have your booking reference ready.','बुकिंग कोड तैयार रखें।'):stage[0]==='Security'?tr('Follow signs for passenger security and airport staff instructions.','सुरक्षा जाँच के संकेतों और कर्मचारियों के निर्देशों का पालन करें।'):stage[0]==='Immigration'?tr('Have your travel documents ready.','यात्रा के दस्तावेज़ तैयार रखें।'):tr('Check the flight display for your gate before boarding.','बोर्डिंग से पहले स्क्रीन पर अपना गेट देखें।'))+'</div>':''}
 ${trip.access?tr('<p>Step-free · All destinations are on the same level.</p>','<p>बिना सीढ़ियों का रास्ता · सभी पड़ाव एक ही मंज़िल पर हैं।</p>'):''}
 ${s===1?go('kiosk',tr('Start virtual check-in','वर्चुअल चेक-इन शुरू करें')):stage?go('continue',tr('Continue to ','आगे जाएँ · ')+stageName(stage[0])):tr('<h3>Journey complete</h3>','<h3>यात्रा पूरी हुई</h3>')}
 ${trip.seat?btn('pass',tr('View boarding pass · Seat ','बोर्डिंग पास देखें · सीट ')+trip.seat,'wideBtn'):btn('counter',tr('Walk to check-in','चेक-इन तक चलें'),'wideBtn')}
 <h3>${tr('Itinerary · ','यात्रा विवरण · ')}${s}${tr(' of ',' / ')}${all.length}${tr(' complete',' पूरे')}</h3><p>${tr('Demo estimates · walking / processing','अनुमान · पैदल समय / प्रक्रिया')}</p>
 ${all.map(([label,p,mins],i)=>`<div class="stage ${i<s?'done':''}"><b>${i<s?'✓':i+1}</b><span>${stageName(label)}</span><small>${p?travel(all[i-1][1]||{x:0,z:13},p):0}${tr('s / ',' सेकंड / ')}${mins}${tr(' min',' मिनट')}</small></div>`).join('')}
 <div class="row">${btn('another',tr('New journey','नई यात्रा'),'quiet')}${btn('remove',tr('Clear journey','यात्रा मिटाएँ'),'quiet')}</div>`)
 if(s===1){$('kiosk').onclick=kiosk;$('counter').onclick=()=>guided(places[1])}
 if($('continue'))$('continue').onclick=()=>{exercise=null;guided(stage[1])}
 if($('pass'))$('pass').onclick=pass
 $('another').onclick=()=>plan();$('remove').onclick=()=>{trip=null;cancelRoute();save();dialog.close()}
 }
 function kiosk(){
 show(tr('Virtual check-in','वर्चुअल चेक-इन'),banner(get(trip.id))+`<p>${tr('Confirm the passenger and demo booking reference.','यात्री और अभ्यास बुकिंग कोड की पुष्टि करें।')}</p><div class="notice">${html(trip.name)} · ${day(trip.date)} · ${trip.ref}</div>
 <form id="verify"><label>${tr('Booking reference','बुकिंग कोड')}<input id="ref" required maxlength="6" placeholder="${trip.ref}" autocomplete="off"></label><p id="error" role="alert"></p>${go('next',tr('Confirm & select seat','पुष्टि करें और सीट चुनें'))}</form>${btn('fill',tr('Use demo reference','अभ्यास कोड भरें'),'quiet')}`)
 $('fill').onclick=()=>$('ref').value=trip.ref
 $('verify').onsubmit=e=>{e.preventDefault();if($('ref').value.trim().toUpperCase()!==trip.ref){$('error').textContent=tr('Reference does not match this demo booking.','कोड इस अभ्यास बुकिंग से मेल नहीं खाता।');return}seats()}
 }
 function seats(){
 let seat=''
 const occupied=['1B','2C','2D','3A','3F','4E','5B','5C','6F']
 show(tr('Choose your seat','अपनी सीट चुनें'),`<p>${tr('Front of cabin · A and F are window seats. Dimmed seats are occupied.','केबिन का अगला भाग · A और F खिड़की की सीटें हैं। धुँधली सीटें उपलब्ध नहीं हैं।')}</p>
 <div class="cabin">${Array.from({length:6},(_,j)=>Array.from('ABC DEF',l=>{let id=(j+1)+l;return l===' '?'<span>'+(j+1)+'</span>':'<button data-seat="'+id+'" '+(occupied.includes(id)?'disabled':'')+'>'+id+'</button>'}).join('')).join('')}</div>
 <div class="row"><label>${tr('Checked bags','जमा किए गए बैग')}<select id="bags"><option>0</option><option>1</option><option>2</option><option>3</option></select></label><label>${tr('Selected seat','चुनी हुई सीट')}<input id="selection" readonly value="${tr('Choose above','ऊपर चुनें')}"></label></div>
 ${go('issue',tr('Generate demo boarding pass','अभ्यास बोर्डिंग पास बनाएँ'))}`)
 $('issue').disabled=true
 document.querySelectorAll('[data-seat]').forEach(b=>b.onclick=()=>{document.querySelector('.cabin .chosen')?.classList.remove('chosen');b.classList.add('chosen');seat=b.dataset.seat;$('selection').value=seat;$('issue').disabled=false})
 $('issue').onclick=()=>{cancelRoute();trip.seat=seat;trip.bags=Number($('bags').value);trip.step=2;save();pass()}
 }
 function pass(){
 let f=get(trip.id)
 const values=[[tr('Passenger','यात्री'),trip.name],[tr('Flight','उड़ान'),f.id],[tr('Seat','सीट'),trip.seat],[tr('Date','तारीख'),day(trip.date)],[tr('Gate','गेट'),f.gate],[tr('Terminal','टर्मिनल'),'1'],[tr('Boarding','बोर्डिंग'),clock(f.eta-35)],[tr('Departure','प्रस्थान'),clock(f.eta)],[tr('Bags','बैग'),trip.bags]]
 show(tr('Boarding pass','बोर्डिंग पास'),`<div class="pass"><div class="cap"><span>✈ &nbsp; ${f.airline}</span><span>${trip.ref}</span></div><div class="codes"><div>AUR<small>${tr('Aurelia','ऑरेलिया')}</small></div>→<div>${f.code}<small>${city(f)}</small></div></div><div class="details">${values.map(([k,v])=>'<div><small>'+k+'</small>'+html(v)+'</div>').join('')}</div><div class="demo">${tr('DEMO — NOT VALID FOR TRAVEL','केवल अभ्यास — यात्रा के लिए मान्य नहीं')}</div></div>
 ${go('download',tr('Download PDF','PDF डाउनलोड करें'))}${btn('resume',tr('Return to itinerary','यात्रा विवरण पर लौटें'),'wideBtn')}`)
 $('resume').onclick=itinerary
 $('download').onclick=()=>{
 const cv=document.createElement('canvas');cv.width=1500;cv.height=930
 const c=cv.getContext('2d')
 function rect(y,h,col){c.fillStyle=col;c.fillRect(0,y,1500,h)}
 function text(s,x,y,size,color='#13263a',width=430){c.font='bold '+size+'px Manrope, sans-serif';c.fillStyle=color;c.fillText(s,x,y,width)}
 rect(0,930,'#fff6e5');rect(0,125,'#101f34');text('AeroTwin   /   '+f.airline,62,79,43,'#ffda9c',900);text(tr('BOARDING PASS    ','बोर्डिंग पास    ')+trip.ref,1010,78,30,'#fff')
 text('AUR    →    '+f.code,60,259,96,'#13263a',890);text(tr('Aurelia to ','ऑरेलिया से ')+city(f),950,239,38,'#13263a',510)
 values.forEach(([k,v],i)=>{let x=65+(i%3)*478,y=355+Math.floor(i/3)*151;text(k.toUpperCase(),x,y,26,'#786443');text(String(v),x,y+60,44)})
 rect(801,129,'#f3c587');text(tr('DEMO — NOT VALID FOR TRAVEL','केवल अभ्यास — यात्रा के लिए मान्य नहीं'),300,882,48,'#43250e',1050)
 const doc=new window.jspdf.jsPDF({orientation:'landscape',unit:'pt',format:[750,465]})
 doc.addImage(cv.toDataURL('image/jpeg',.94),'JPEG',0,0,750,465);doc.save('AeroTwin-DEMO-'+f.id+'.pdf')
 }
 }
 let exercise=null
 async function guided(p){await navigate(p);if($('follow')&&!$('routeBox').hidden)$('follow').click()}
 function transfer(id='SA603'){
 show(tr('Practise a layover','कनेक्शन का अभ्यास'),`<p>${tr('Fictional Aurelia terminal only. Use the HYD guide for Hyderabad.','यह काल्पनिक ऑरेलिया टर्मिनल है। हैदराबाद के लिए HYD गाइड देखें।')}</p>
 <label>${tr('Arriving from','कहाँ से आ रहे हैं?')}<select id="arr">${opts(flights.filter(f=>f.inbound),id)}</select></label>
 <label>${tr('Connecting to','अगली उड़ान का गंतव्य')}<select id="dep">${opts(flights.filter(eligible),'AT218')}</select></label>
 <label>${tr('What does your airline require?','एयरलाइन ने क्या निर्देश दिए हैं?')}<select id="checks"><option value="security">${tr('Transfer security, then gate','सुरक्षा जाँच, फिर गेट')}</option><option value="desk">${tr('Check-in, security, then gate','चेक-इन, सुरक्षा जाँच, फिर गेट')}</option><option value="direct">${tr('Direct to gate','सीधे गेट पर')}</option></select></label>
 <div id="review" class="notice"></div>${go('practice',tr('Start practice walk','अभ्यास शुरू करें'))}${btn('real',tr('Open HYD layover guide','HYD कनेक्शन गाइड खोलें'),'quiet')}`)
 let run
 function review(){
 const a=get($('arr').value),b=get($('dep').value),type=$('checks').value
 const points=[...type==='desk'?[places[1]]:[],...type==='direct'?[]:[places[6]],...b.international?[places[7]]:[],gate(b)]
 const mins=points.reduce((t,p,i)=>t+travel(i?points[i-1]:gate(a),p)/60+(p===places[6]?10:p===places[1]?4:p===places[7]?8:0),0)
 const gap=b.eta-a.eta,slack=gap-35-Math.ceil(mins)
 $('practice').disabled=gap<=0||a.city===b.city
 $('review').textContent=gap<=0?tr('Select a departure after your arrival.','आगमन के बाद की उड़ान चुनें।'):a.city===b.city?tr('Choose a different onward city.','आगे की उड़ान के लिए दूसरा शहर चुनें।'):`${a.gate} → ${points.map(p=>tr(p.name,p.hi)).join(' → ')}${tr('. Layover ','। उड़ानों के बीच ')}${gap}${tr(' min · Estimated walk and checks ',' मिनट · पैदल चलने और जाँच में लगभग ')}${Math.ceil(mins)}${tr(' min. ',' मिनट। ')}${slack>=0?slack+tr(' min before simulated boarding starts.',' मिनट बाद अभ्यास बोर्डिंग शुरू होगी।'):tr('Boarding may already be underway when you arrive.','पहुँचने तक बोर्डिंग शुरू हो सकती है।')}`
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
 if(exercise.points.length){const next=exercise.points[0];add(tr('Continue to ','आगे जाएँ · ')+tr(next.name,next.hi),()=>guided(next))}
 else{$('instruction').textContent=tr('Connection complete · ','कनेक्शन पूरा · ')+exercise.flight.id+' → '+city(exercise.flight);exercise=null}
 return
 }
 if(trip){
 let current=steps()[trip.step]
 if(current?.[1]===p){
 if(trip.step===1){add(tr('Check in','चेक-इन करें'),kiosk);return}
 add(tr('Complete ','पूरा करें · ')+stageName(current[0]),()=>{cancelRoute();trip.step++;save();itinerary()});return
 }}
 if(p===places[1])add(tr('Virtual check-in','वर्चुअल चेक-इन'),()=>trip?itinerary():plan())
 })
 function hydGuide(){
 show(tr('Hyderabad layover','हैदराबाद में उड़ान बदलें'),`<div class="row"><a class="resource" target="_blank" rel="noopener" href="https://www.hyderabad.aero/flight-information">${tr('Live flights','लाइव उड़ानें')}</a><a class="resource" target="_blank" rel="noopener" href="https://www.hyderabad.aero/rgia/airport-facilities/airport-terminal-maps">${tr('Terminal map','टर्मिनल का नक्शा')}</a></div>
 <div class="notice">${tr('Use the airport screens to confirm your gate. This checklist follows your updates. The Aurelia 3D map does not apply at HYD.','स्क्रीन पर गेट की पुष्टि करें। यह सूची आपकी दी जानकारी से बदलती है। ऑरेलिया का 3D नक्शा HYD के लिए नहीं है।')}</div>
 <div class="row"><label>${tr('Next flight','अगली उड़ान')}<input id="num" maxlength="10" placeholder="${tr('Flight number','उड़ान संख्या')}" value="${html(hyd.num)}"></label><label>${tr('Confirmed gate','निर्धारित गेट')}<input maxlength="8" id="gate" placeholder="${tr('From screen','स्क्रीन से')}" value="${html(hyd.gate)}"></label></div>
 <label>${tr('Boarding starts · India time','बोर्डिंग शुरू · भारतीय समय')}<input type="datetime-local" id="when" value="${html(hyd.when)}"></label>
 <div id="countdown" role="status"></div>
 <label>${tr('Connection','कनेक्शन')}<select id="type"><option>${tr('Domestic','घरेलू')} → ${tr('Domestic','घरेलू')}</option><option>${tr('Domestic','घरेलू')} → ${tr('International','अंतरराष्ट्रीय')}</option><option>${tr('International','अंतरराष्ट्रीय')} → ${tr('Domestic','घरेलू')}</option><option>${tr('International','अंतरराष्ट्रीय')} → ${tr('International','अंतरराष्ट्रीय')}</option></select></label>
 <label>${tr('Bag and ticket status','बैग और टिकट की स्थिति')}<select id="bag"><option>${tr('Not sure yet','अभी पता नहीं')}</option><option>${tr('Through ticket · onward pass and bags confirmed','एक टिकट · अगला पास और बैग पक्के')}</option><option>${tr('Separate tickets or bag recheck required','अलग टिकट या बैग दोबारा जमा करना है')}</option><option>${tr('Cabin bag only · onward pass ready','केवल केबिन बैग · अगला पास तैयार')}</option></select></label>
 <label>${tr('Where are you?','आप कहाँ हैं?')}<select id="where"><option>${tr('Just landed','अभी उतरे हैं')}</option><option>${tr('At the transfer desk','ट्रांसफ़र डेस्क पर')}</option><option>${tr('At check-in or bag drop','चेक-इन या बैग काउंटर पर')}</option><option>${tr('At passenger security','सुरक्षा जाँच पर')}</option><option>${tr('In departures','प्रस्थान क्षेत्र में')}</option><option>${tr('At my gate','अपने गेट पर')}</option></select></label>
 <div id="advice" class="notice"></div>
 <h3>${tr('My transfer checklist','उड़ान बदलने की सूची')}</h3><div id="steps"></div>
 <p>${tr('Need help or short on time? Ask your airline or call ','मदद चाहिए या समय कम है? एयरलाइन से पूछें या कॉल करें ')}<a href="tel:+914066546370">HYD 24/7 · +91 40 6654 6370</a>.</p>
 <h3>${tr('Airport proximity','हवाई अड्डे से दूरी')}</h3><p class="muted">${tr('Optional location access while this guide is open. AeroTwin compares your position with the airport reference point on this device. It cannot identify indoor floors or gates. Coordinates are never saved by AeroTwin.','इस गाइड के खुले रहने पर आप चाहें तो स्थान साझा कर सकते हैं। AeroTwin इसी डिवाइस पर हवाई अड्डे से दूरी जाँचता है। यह अंदर की मंज़िल या गेट नहीं पहचानता और आपके निर्देशांक नहीं सहेजता।')}</p>
 ${btn('locate',tr('Check location','स्थान जाँचें'),'wideBtn')}<p id="near" role="status"></p>
 <p class="muted">${tr('Flight, gate, time and checklist are stored in this browser.','उड़ान, गेट, समय और सूची इसी ब्राउज़र में सहेजे जाते हैं।')} <a target="_blank" rel="noopener" href="https://www.hyderabad.aero/passenger-guide">${tr('Passenger guide ↗','यात्री गाइड ↗')}</a> · <a href="https://www.hyderabad.aero/contact" target="_blank" rel="noopener">${tr('Contact ↗','संपर्क ↗')}</a></p>${btn('erase',tr('Clear HYD details','HYD विवरण मिटाएँ'),'quiet')}`,tr('HYD · Hyderabad Airport','HYD · हैदराबाद हवाई अड्डा'))
 const write=()=>localStorage.setItem('at-hyd',JSON.stringify(hyd))
 function countdown(){
 let t=Date.parse($('when').value+'+05:30')-Date.now(),m=Math.ceil(t/60000)
 $('countdown').innerHTML=Number.isFinite(t)?'<div class="notice"><strong>'+(t>0?Math.floor(m/60)+tr(' h ',' घंटे ')+m%60+tr(' min until boarding',' मिनट में बोर्डिंग'):tr('Boarding time reached · Check with the airline','बोर्डिंग का समय हो गया · एयरलाइन से पूछें'))+'</strong><br>'+tr('Based on your entry. Recheck delays and gate changes.','आपकी दी जानकारी के अनुसार। देरी और गेट में बदलाव की जाँच करें।')+'</div>':''
 }
 function update(){
 const type=$('type').selectedIndex,bag=$('bag').selectedIndex,at=$('where').selectedIndex
 const confirmed=hyd.gate?tr('Gate ','गेट ')+hyd.gate.toUpperCase():tr('your confirmed gate','आपका निर्धारित गेट')
 const desk=bag===0?tr('Ask your airline whether your bags are through-checked and if you need a new boarding pass.','एयरलाइन से पूछें कि बैग अंतिम गंतव्य तक बुक हैं या नहीं और क्या नया बोर्डिंग पास चाहिए।'):bag===2?tr('Confirm baggage reclaim, recheck and the check-in deadline with your airline before leaving transfers.','ट्रांसफ़र क्षेत्र छोड़ने से पहले एयरलाइन से बैग लेने, फिर जमा करने और चेक-इन के अंतिम समय की पुष्टि करें।'):tr('Confirm the onward boarding pass and baggage destination with your airline.','एयरलाइन से अगली उड़ान के बोर्डिंग पास और बैग के गंतव्य की पुष्टि करें।')
 const intl=[tr('Follow Domestic Transfers signs and confirm whether transfer security is required.','घरेलू ट्रांसफ़र के संकेतों का पालन करें और पूछें कि दोबारा सुरक्षा जाँच ज़रूरी है या नहीं।'),tr('Ask for International Transfers and confirm document checks and emigration with your airline.','अंतरराष्ट्रीय ट्रांसफ़र का रास्ता पूछें। एयरलाइन से दस्तावेज़ जाँच और इमिग्रेशन की पुष्टि करें।'),tr('Confirm immigration, bag collection, customs and onward bag drop with airline staff.','एयरलाइन से इमिग्रेशन, बैग लेने, कस्टम और फिर बैग जमा करने की प्रक्रिया पूछें।'),tr('Ask the international transfer desk about transit and document requirements before exiting.','बाहर निकलने से पहले अंतरराष्ट्रीय ट्रांसफ़र डेस्क पर ट्रांज़िट और दस्तावेज़ों के नियम पूछें।')][type]
 const instructions=[intl+' '+desk,desk+' '+intl,tr('Check your bag tag and boarding pass. Ask which passenger security entrance serves your flight.','बैग टैग और बोर्डिंग पास जाँचें। अपनी उड़ान के लिए सुरक्षा जाँच का प्रवेश द्वार पूछें।'),tr('Follow the marked passenger queue and staff directions. Recheck your flight on the departure board after screening.','निर्धारित कतार और कर्मचारियों के निर्देशों का पालन करें। जाँच के बाद प्रस्थान स्क्रीन पर अपनी उड़ान फिर देखें।'),tr('Match your flight number to the departure screen. Follow posted signs to ','प्रस्थान स्क्रीन पर उड़ान संख्या मिलाएँ। संकेतों के अनुसार यहाँ जाएँ · ')+confirmed+'.',tr('Confirm the flight number and destination at ','यहाँ उड़ान संख्या और गंतव्य की पुष्टि करें · ')+confirmed+tr('. Listen for boarding announcements.','। बोर्डिंग की घोषणाएँ सुनें।')]
 $('advice').textContent=instructions[at]
 const items=[[tr('Confirm onward travel','अगली उड़ान की पुष्टि'),desk],[tr('Transfer formalities','ट्रांसफ़र प्रक्रिया'),intl],[tr('Passenger security','यात्री सुरक्षा जाँच'),tr('Ask transfer staff if screening is required. Mark complete when cleared or confirmed unnecessary.','कर्मचारियों से जाँच की ज़रूरत पूछें। जाँच होने या ज़रूरत न होने की पुष्टि पर ही इसे पूरा चिह्नित करें।')],[tr('Find ','खोजें · ')+confirmed,tr('Recheck the flight display and follow airport signs.','उड़ान की स्क्रीन फिर देखें और हवाई अड्डे के संकेतों का पालन करें।')]]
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
 function end(msg){if(watch!=null)navigator.geolocation.clearWatch(watch);watch=null;b.textContent=tr('Check location','स्थान जाँचें');info.textContent=msg}
 if(watch!=null)return end(tr('Location off.','स्थान सेवा बंद है।'))
 if(!navigator.geolocation)return end(tr('Location unavailable. Select your checkpoint above.','स्थान उपलब्ध नहीं है। ऊपर अपना पड़ाव चुनें।'))
 info.textContent=tr('Waiting for location…','स्थान की प्रतीक्षा है…');b.textContent=tr('Stop location','स्थान जाँच रोकें')
 watch=navigator.geolocation.watchPosition(({coords})=>{
 const km=Math.hypot((coords.latitude-17.24056)*111.2,(coords.longitude-78.42887)*106.2)
 info.textContent=(coords.accuracy>1500?tr('Signal too imprecise to confirm proximity.','सिग्नल से दूरी की पुष्टि नहीं हो सकी।'):km<4?tr('Near HYD airport.','आप HYD हवाई अड्डे के पास हैं।'):tr('Approximately ','लगभग ')+Math.round(km)+tr(' km from HYD.',' किमी की दूरी पर HYD है।'))+tr(' Reported accuracy ±',' अनुमानित सटीकता ±')+Math.round(coords.accuracy)+tr(' m. Confirm your indoor checkpoint manually.',' मीटर। टर्मिनल के अंदर अपना पड़ाव खुद चुनें।')
 },()=>end(tr('No location available. Use the checkpoint selector instead.','स्थान नहीं मिला। ऊपर अपना पड़ाव चुनें।')),{timeout:12000,maximumAge:30000})
 }
 }
 $('hyd').onclick=hydGuide;$('flights').onclick=()=>board();$('plan').onclick=()=>plan();$('trip').onclick=itinerary
}
