const schedule=[
 ['AT411','Goa','GOI',6,985],['SA830','Chennai','MAA',7,1010],['AT302','Delhi','DEL',8,1025],
 ['SA401','Mumbai','BOM',6,1075],['AT218','Singapore','SIN',7,1100],['AT773','Dubai','DXB',8,1140],
 ['SA890','Kolkata','CCU',6,1160],['AT506','Bengaluru','BLR',7,1210],['SA104','Jaipur','JAI',8,1250],
 ['AT119','Pune','PNQ',8,990,1],['SA603','Kolkata','CCU',6,1015,1],['AT507','Chennai','MAA',7,1035,1],['SA173','Delhi','DEL',8,1050,1],['AT602','Mumbai','BOM',6,1115,1]]
export const flights=schedule.map(([id,city,code,n,time,inbound])=>({id,city,code,gate:'B'+n,time,inbound,international:['SIN','DXB'].includes(code),airline:id.startsWith('AT')?'Aurelia Air':'Solara Airways',eta:time+(id==='SA890'||id==='AT507'?20:0)}))
export const clock=t=>[Math.floor(t/60)%24,Math.floor(t)%60].map(n=>String(n).padStart(2,'0')).join(':')
export const status=(f,t)=>f.id==='SA104'?'Cancelled':t>=f.eta?f.inbound?'Arrived':'Departed':f.eta!==f.time?'Delayed':f.inbound?'On time':f.eta-t<=10?'Final call':f.eta-t<=35?'Boarding':f.eta-t<=120?'Check-in open':'On time'
export const eligible=f=>!f.inbound&&!['AT411','SA830','AT302','SA104'].includes(f.id)
export const get=id=>flights.find(f=>f.id===id)
