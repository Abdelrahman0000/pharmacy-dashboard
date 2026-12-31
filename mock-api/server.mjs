import {createServer} from 'node:http'
const port=Number(process.env.PORT||4000)
const branches=[{id:91001,name:'فرع تجريبي - النخيل'},{id:91002,name:'فرع تجريبي - الندى'}]
const accounts=[
{email:'employee@pharmora.local',password:'Pharmora123',role:'EMPLOYEE',permissions:['VIEW_ORDERS'],branches:[branches[0]],jobTitle:{id:1,name:'PHARMACIST'}},
{email:'manager@pharmora.local',password:'Pharmora123',role:'BRANCH_MANAGER',permissions:['VIEW_ORDERS','MANAGE_ORDERS','MANAGE_DELIVERY'],branches,jobTitle:{id:2,name:'BRANCH_MANAGER'}},
{email:'multi@pharmora.local',password:'Pharmora123',role:'MULTI_BRANCH_MANAGER',permissions:['VIEW_ORDERS','MANAGE_ORDERS','MANAGE_DELIVERY'],branches,jobTitle:{id:3,name:'MULTI_BRANCH_MANAGER'}},
{email:'owner@pharmora.local',password:'Pharmora123',role:'COMPANY_OWNER',permissions:['VIEW_ORDERS','MANAGE_ORDERS','MANAGE_DELIVERY','MANAGE_BRANCHES','PROCESS_DELIVERY_RETURNS'],branches:[],jobTitle:null},
{email:'customer@pharmora.local',password:'Pharmora123',role:'CUSTOMER',permissions:[],branches:[],jobTitle:null},
{email:'driver@pharmora.local',password:'Pharmora123',role:'EMPLOYEE',permissions:['VIEW_ORDERS'],branches:[branches[0]],jobTitle:{id:4,name:'DELIVERY_AGENT'}}
]
const sessions=new Map()
const trips=[]
let nextTripId=93001
async function readJson(req){return new Promise((resolve,reject)=>{let raw='';req.on('data',chunk=>raw+=chunk);req.on('end',()=>{try{resolve(JSON.parse(raw||'{}'))}catch{reject(new Error('Invalid JSON'))}})})}
function signedIn(req){return sessions.get(req.headers.authorization?.replace(/^Bearer\s+/i,''))}
function userIdFor(account){return accounts.indexOf(account)+1}
function driverEligible(account,branchId){return account.role==='EMPLOYEE'&&account.jobTitle?.name==='DELIVERY_AGENT'&&account.branches.some(branch=>branch.id===branchId)&&!trips.some(trip=>trip.driverId===userIdFor(account)&&['PLANNED','IN_PROGRESS','RETURNING'].includes(trip.status))}
function addOrderEvent(order,fromValue,toValue,reason,actor){order.events.push({id:100+order.events.length,type:'STATUS_CHANGED',fromValue,toValue,reason,createdAt:new Date().toISOString(),actor:{id:userIdFor(actor),name:actor.role==='COMPANY_OWNER'?'مدير الشركة التجريبي':actor.role==='EMPLOYEE'?'مندوب تجريبي':'مدير فرع تجريبي'}})}
const now=new Date()
const date=(minutes)=>new Date(now.getTime()-minutes*60000).toISOString()
const orders=[
{id:92001,orderNumber:'PH-2026-009201',userId:1,branchId:91001,status:'PENDING',service:'STANDARD',paymentMethod:'CASH_ON_DELIVERY',paymentStatus:'PENDING',subtotal:'245.00',deliveryFee:'20.00',discountAmount:'0.00',totalAmount:'265.00',recipientName:'عميل تجريبي أول',recipientPhone:'01000092001',placedAt:date(35),prepareFromAt:date(20),prepareByAt:date(-25),preparingAt:null,readyAt:null,outForDeliveryAt:null,deliveredAt:null,customerNotes:'يرجى الاتصال قبل الوصول',preparedBy:null,items:[{id:1,productNameSnapshot:'منتج صيدلي تجريبي أ',quantity:2,unitPrice:'75.00',totalPrice:'150.00',product:{id:1,name:'منتج صيدلي تجريبي أ',barcode:'MOCK-92001'}},{id:2,productNameSnapshot:'منتج صيدلي تجريبي ب',quantity:1,unitPrice:'95.00',totalPrice:'95.00',product:{id:2,name:'منتج صيدلي تجريبي ب',barcode:null}}],delivery:null,events:[{id:1,type:'STATUS_CHANGED',fromValue:null,toValue:'PENDING',reason:'تم إنشاء الطلب',createdAt:date(35),actor:null}]},
{id:92002,orderNumber:'PH-2026-009202',userId:2,branchId:91001,status:'PREPARING',service:'EXPRESS',paymentMethod:'CASH_ON_DELIVERY',paymentStatus:'PENDING',subtotal:'180.00',deliveryFee:'35.00',discountAmount:'0.00',totalAmount:'215.00',recipientName:'عميل تجريبي ثانٍ',recipientPhone:'01000092002',placedAt:date(90),prepareFromAt:date(80),prepareByAt:date(-5),preparingAt:date(60),readyAt:null,outForDeliveryAt:null,deliveredAt:null,customerNotes:null,preparedBy:{id:2,name:'موظف تجريبي'},items:[{id:3,productNameSnapshot:'منتج صيدلي تجريبي ج',quantity:3,unitPrice:'60.00',totalPrice:'180.00',product:{id:3,name:'منتج صيدلي تجريبي ج',barcode:'MOCK-92002'}}],delivery:null,events:[{id:2,type:'STATUS_CHANGED',fromValue:'PENDING',toValue:'PREPARING',reason:'بدأ تجهيز الطلب',createdAt:date(60),actor:{id:2,name:'موظف تجريبي'}}]},
{id:92003,orderNumber:'PH-2026-009203',userId:3,branchId:91001,status:'READY_FOR_DELIVERY',service:'SCHEDULED',paymentMethod:'CASH_ON_DELIVERY',paymentStatus:'PENDING',subtotal:'320.00',deliveryFee:'25.00',discountAmount:'10.00',totalAmount:'335.00',recipientName:'عميل تجريبي ثالث',recipientPhone:'01000092003',placedAt:date(150),prepareFromAt:date(120),prepareByAt:date(20),preparingAt:date(110),readyAt:date(15),outForDeliveryAt:null,deliveredAt:null,customerNotes:'طلب مجدول تجريبي',preparedBy:{id:2,name:'موظف تجريبي'},items:[{id:4,productNameSnapshot:'منتج صيدلي تجريبي د',quantity:2,unitPrice:'160.00',totalPrice:'320.00',product:{id:4,name:'منتج صيدلي تجريبي د',barcode:null}}],delivery:{id:1,status:'WAITING_DRIVER',pickedUpAt:null,completedAt:null,confirmedAt:null,confirmationMethod:null,cashCollectedAmount:null,cashCollectedAt:null,failureReason:null,failureNotes:null,failedAt:null,returnedAt:null,trip:null},events:[{id:3,type:'STATUS_CHANGED',fromValue:'PREPARING',toValue:'READY_FOR_DELIVERY',reason:'اكتمل تجهيز الطلب',createdAt:date(15),actor:{id:2,name:'موظف تجريبي'}}]},
{id:92004,orderNumber:'PH-2026-009204',userId:4,branchId:91002,status:'RETURNING',service:'STANDARD',paymentMethod:'CASH_ON_DELIVERY',paymentStatus:'PENDING',subtotal:'210.00',deliveryFee:'20.00',discountAmount:'0.00',totalAmount:'230.00',recipientName:'عميل تجريبي رابع',recipientPhone:'01000092004',placedAt:date(210),prepareFromAt:date(190),prepareByAt:date(140),preparingAt:date(185),readyAt:date(160),outForDeliveryAt:date(130),deliveredAt:null,customerNotes:'بيانات مرتجع تجريبية',preparedBy:{id:2,name:'موظف تجريبي'},items:[{id:5,productNameSnapshot:'منتج مرتجع تجريبي أ',quantity:2,unitPrice:'80.00',totalPrice:'160.00',product:{id:5,name:'منتج مرتجع تجريبي أ',barcode:'MOCK-92004-A'},allocations:[{id:95001,quantity:2,status:'RESERVED',damagedQuantity:0,inventory:{id:96001,batch:{batchNumber:'MOCK-BATCH-92004-A',expiryDate:date(-30000)}}}]},{id:6,productNameSnapshot:'منتج مرتجع تجريبي ب',quantity:1,unitPrice:'50.00',totalPrice:'50.00',product:{id:6,name:'منتج مرتجع تجريبي ب',barcode:'MOCK-92004-B'},allocations:[{id:95002,quantity:1,status:'RESERVED',damagedQuantity:0,inventory:{id:96002,batch:{batchNumber:'MOCK-BATCH-92004-B',expiryDate:date(-30000)}}}]}],delivery:{id:4,status:'FAILED',pickedUpAt:date(130),completedAt:null,confirmedAt:null,confirmationMethod:null,cashCollectedAmount:null,cashCollectedAt:null,failureReason:'CUSTOMER_ABSENT',failureNotes:'لم يتمكن المندوب من الوصول إلى العميل',failedAt:date(90),returnedAt:null,trip:{id:93003,status:'RETURNING',driver:{id:94001,name:'مندوب تجريبي أول',phone:'01000094001'}}},events:[{id:4,type:'STATUS_CHANGED',fromValue:'OUT_FOR_DELIVERY',toValue:'RETURNING',reason:'تعذر تسليم الطلب: العميل غير موجود',createdAt:date(90),actor:{id:94001,name:'مندوب تجريبي أول'}}]}
]
const statuses=['PENDING','PREPARING','READY_FOR_DELIVERY','OUT_FOR_DELIVERY','CANCELLATION_REQUESTED','RETURNING','DELIVERED','CANCELLED']
function send(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
function error(res,status,message){return send(res,status,{statusCode:status,message})}
function listOrder(order){return {id:order.id,orderNumber:order.orderNumber,status:order.status,service:order.service,paymentStatus:order.paymentStatus,subtotal:order.subtotal,deliveryFee:order.deliveryFee,totalAmount:order.totalAmount,recipientName:order.recipientName,recipientPhone:order.recipientPhone,placedAt:order.placedAt,prepareByAt:order.prepareByAt,branch:branches.find(branch=>branch.id===order.branchId),user:{id:order.userId,name:'عميل تجريبي',phone:order.recipientPhone},_count:{items:order.items.length}}}
function detailOrder(order){return {...order,id:order.id,branch:{...branches.find(branch=>branch.id===order.branchId),address:'عنوان تجريبي'},user:{id:order.userId,name:'عميل تجريبي',email:'customer'+order.userId+'@pharmora.local',phone:order.recipientPhone},events:order.events.map(event=>({...event,actor:event.actor?{...event.actor,phone:null}:null}))}}
function hasBranch(account,branchId){return account.role==='COMPANY_OWNER'||account.branches.some(branch=>branch.id===branchId)}
const server=createServer(async(req,res)=>{
 const url=new URL(req.url||'/', 'http://127.0.0.1')
 if(req.method==='GET'&&url.pathname==='/branches')return send(res,200,branches)
 if(req.method==='POST'&&url.pathname==='/auth/login'){
  let body
  try{body=await new Promise((resolve,reject)=>{let raw='';req.on('data',chunk=>raw+=chunk);req.on('end',()=>{try{resolve(JSON.parse(raw))}catch{reject(new Error('Invalid JSON'))}})})}catch{return error(res,400,'Invalid request body')}
  const account=accounts.find(item=>item.email===String(body.email||'').trim().toLowerCase()&&item.password===body.password)
  if(!account)return error(res,400,'Invalid email or password')
  const accessToken='mock-'+account.role.toLowerCase()+'-token'
  sessions.set(accessToken,account)
  const index=accounts.indexOf(account)+1
  return send(res,200,{accessToken,user:{id:index,name:account.role==='COMPANY_OWNER'?'مدير الشركة التجريبي':'مستخدم تجريبي',email:account.email,phone:null}})
 }
 if(req.method==='GET'&&url.pathname==='/auth/session'){
  const token=req.headers.authorization?.replace(/^Bearer\s+/i,'')
  const account=sessions.get(token)
  if(!account)return error(res,401,'Unauthorized')
  const index=accounts.indexOf(account)+1
  return send(res,200,{user:{id:index,name:account.role==='COMPANY_OWNER'?'مدير الشركة التجريبي':'مستخدم تجريبي',email:account.email,phone:null},role:{name:account.role},permissions:account.permissions,branchScope:account.role==='COMPANY_OWNER'?'ALL':'ASSIGNED',branches:account.branches.map(branch=>({...branch,isOnDuty:true})),jobTitle:account.jobTitle})
 }
 if(req.method==='GET'&&url.pathname==='/delivery/drivers/eligible'){
  const account=signedIn(req)
  if(!account)return error(res,401,'Unauthorized')
  if(!account.permissions.includes('MANAGE_DELIVERY'))return error(res,403,'Forbidden resource')
  const branchId=Number(url.searchParams.get('branchId'))
  if(!Number.isInteger(branchId)||branchId<1)return error(res,400,'Validation failed')
  if(!hasBranch(account,branchId))return error(res,403,'You are not allowed to access this branch')
  if(!branches.some(branch=>branch.id===branchId))return error(res,404,'Active branch not found')
  const drivers=accounts.filter(candidate=>driverEligible(candidate,branchId)).map(candidate=>({id:userIdFor(candidate),name:'مندوب تجريبي',phone:'01000000006'})).sort((a,b)=>a.name.localeCompare(b.name))
  return send(res,200,drivers)
 }
 if(req.method==='POST'&&url.pathname==='/delivery/trips'){
  const account=signedIn(req)
  if(!account)return error(res,401,'Unauthorized')
  if(!account.permissions.includes('MANAGE_DELIVERY')||!['BRANCH_MANAGER','MULTI_BRANCH_MANAGER','COMPANY_OWNER'].includes(account.role))return error(res,403,'Forbidden resource')
  let body
  try{body=await readJson(req)}catch{return error(res,400,'Invalid request body')}
  if(!body||typeof body!=='object'||Array.isArray(body))return error(res,400,'Validation failed')
  if(Object.keys(body).some(key=>!['branchId','driverId','orderIds'].includes(key))||!Number.isInteger(body.branchId)||body.branchId<1||!Number.isInteger(body.driverId)||body.driverId<1||!Array.isArray(body.orderIds)||!body.orderIds.length||body.orderIds.length>10||body.orderIds.some(id=>!Number.isInteger(id)||id<1)||new Set(body.orderIds).size!==body.orderIds.length)return error(res,400,'Validation failed')
  if(!hasBranch(account,body.branchId))return error(res,403,'You are not allowed to access this branch')
  if(!branches.some(branch=>branch.id===body.branchId))return error(res,404,'Active branch not found')
  const driver=accounts.find(candidate=>userIdFor(candidate)===body.driverId)
  if(!driver||!driverEligible(driver,body.branchId))return error(res,400,'Driver is not eligible or already has an active trip')
  const selected=body.orderIds.map(id=>orders.find(order=>order.id===id))
  if(selected.some(order=>!order||order.branchId!==body.branchId||order.status!=='READY_FOR_DELIVERY'||order.delivery?.status!=='WAITING_DRIVER'||order.delivery.trip!==null))return error(res,409,'Some orders are unavailable, not ready, or already assigned')
  const tripId=nextTripId++
  const driverView={id:userIdFor(driver),name:'مندوب تجريبي',phone:'01000000006'}
  const trip={id:tripId,branchId:body.branchId,driverId:body.driverId,createdById:userIdFor(account),status:'PLANNED',startedAt:null,completedAt:null,driver:driverView,deliveries:[]}
  selected.forEach((order,index)=>{
   const stop={id:tripId*10+index+1,orderId:order.id,tripId,stopOrder:index+1,status:'ASSIGNED',order:{id:order.id,orderNumber:order.orderNumber,recipientName:order.recipientName,recipientPhone:order.recipientPhone,addressSnapshot:{address:'عنوان تجريبي'},totalAmount:order.totalAmount,paymentMethod:order.paymentMethod}}
   trip.deliveries.push(stop)
   order.delivery.status='ASSIGNED'
   order.delivery.trip={id:tripId,status:'PLANNED',driver:driverView}
   addOrderEvent(order,'READY_FOR_DELIVERY','READY_FOR_DELIVERY','تم تعيين مندوب للطلب',account)
  })
  trips.push(trip)
  return send(res,201,trip)
 }
 const tripMatch=url.pathname.match(/^\/delivery\/trips\/(\d+)\/(start|return|complete)$/)
 if(req.method==='PATCH'&&tripMatch){
  const account=signedIn(req)
  if(!account)return error(res,401,'Unauthorized')
  if(account.jobTitle?.name!=='DELIVERY_AGENT')return error(res,403,'You are not an active delivery agent')
  const trip=trips.find(item=>item.id===Number(tripMatch[1]))
  if(!trip)return error(res,404,'Delivery trip not found')
  if(trip.driverId!==userIdFor(account))return error(res,403,'This trip is not assigned to you')
  if(!account.branches.some(branch=>branch.id===trip.branchId))return error(res,403,'You are not on duty at this branch')
  const action=tripMatch[2]
  if(action==='start'){
   if(trip.status!=='PLANNED')return error(res,409,'Only planned trips can be started')
   trip.status='IN_PROGRESS';trip.startedAt=new Date().toISOString()
   trip.deliveries.forEach(stop=>{const order=orders.find(item=>item.id===stop.orderId);if(!order||order.delivery.status!=='ASSIGNED'||order.status!=='READY_FOR_DELIVERY')return;stop.status='PICKED_UP';order.delivery.status='PICKED_UP';order.delivery.pickedUpAt=trip.startedAt;order.delivery.otpSentAt=trip.startedAt;order.delivery.trip.status='IN_PROGRESS';order.status='OUT_FOR_DELIVERY';order.outForDeliveryAt=trip.startedAt;addOrderEvent(order,'READY_FOR_DELIVERY','OUT_FOR_DELIVERY','خرج الطلب للتوصيل',account)})
   return send(res,200,{...trip})
  }
  if(action==='return'){
   if(trip.status!=='IN_PROGRESS')return error(res,409,'Trip is not in progress')
   if(!trip.deliveries.length||trip.deliveries.some(stop=>!['DELIVERED','FAILED'].includes(stop.status)))return error(res,409,'All deliveries must be completed or failed before returning')
   trip.status='RETURNING';trip.deliveries.forEach(stop=>{const order=orders.find(item=>item.id===stop.orderId);if(order?.delivery.trip)order.delivery.trip.status='RETURNING'})
   return send(res,200,{message:'Trip marked as returning to branch',trip:{id:trip.id,status:trip.status}})
  }
  if(trip.status!=='RETURNING')return error(res,409,'Trip is not returning to branch')
  if(trip.deliveries.some(stop=>{const order=orders.find(item=>item.id===stop.orderId);return stop.status==='DELIVERED'&&order?.paymentStatus!=='COLLECTED'}))return error(res,409,'Delivery requires cash collection')
  if(trip.deliveries.some(stop=>stop.status==='FAILED'))return error(res,409,'Failed deliveries require return inspection')
  trip.status='COMPLETED';trip.completedAt=new Date().toISOString();trip.deliveries.forEach(stop=>{const order=orders.find(item=>item.id===stop.orderId);if(order?.delivery.trip)order.delivery.trip.status='COMPLETED'})
  return send(res,200,{message:'Trip completed successfully',tripId:trip.id,status:trip.status,completedAt:trip.completedAt})
 }
 const deliveryMatch=url.pathname.match(/^\/delivery\/orders\/(\d+)\/(confirm|fail|resend-otp|collect-cash)$/)
 if(req.method==='PATCH'&&deliveryMatch){
  const account=signedIn(req)
  if(!account)return error(res,401,'Unauthorized')
  if(account.jobTitle?.name!=='DELIVERY_AGENT')return error(res,403,'You are not an active delivery agent')
  const order=orders.find(item=>item.id===Number(deliveryMatch[1]))
  if(!order||!order.delivery?.trip)return error(res,404,'Delivery not found')
  if(order.delivery.trip.driver.id!==userIdFor(account))return error(res,403,'This delivery is not assigned to you')
  if(order.delivery.trip.status!=='IN_PROGRESS')return error(res,409,'Trip is not in progress')
  const action=deliveryMatch[2]
  if(action==='confirm'){
   let body
   try{body=await readJson(req)}catch{return error(res,400,'Invalid request body')}
   if(!body||typeof body!=='object'||Array.isArray(body))return error(res,400,'Validation failed')
   if(Object.keys(body).some(key=>key!=='otp')||typeof body.otp!=='string'||!/^\d{6}$/.test(body.otp))return error(res,400,'Validation failed')
   if(body.otp!=='123456')return error(res,401,'Invalid OTP')
   if(order.delivery.status!=='PICKED_UP'||order.status!=='OUT_FOR_DELIVERY')return error(res,409,'Delivery is not ready for confirmation')
   order.delivery.status='DELIVERED';order.delivery.completedAt=new Date().toISOString();order.delivery.confirmedAt=order.delivery.completedAt;order.delivery.confirmationMethod='OTP';order.status='DELIVERED';order.deliveredAt=order.delivery.completedAt
   const trip=trips.find(item=>item.id===order.delivery.trip.id);const stop=trip?.deliveries.find(item=>item.orderId===order.id);if(stop)stop.status='DELIVERED'
   addOrderEvent(order,'OUT_FOR_DELIVERY','DELIVERED','تم تأكيد التسليم برمز التحقق',account)
   return send(res,200,{invalidOtp:false,message:'Delivery confirmed successfully',orderId:order.id,saleId:94001,invoiceNumber:'MOCK-INV-94001',deliveredAt:order.deliveredAt})
  }
  if(action==='fail'){
   let body
   try{body=await readJson(req)}catch{return error(res,400,'Invalid request body')}
   if(!body||typeof body!=='object'||Array.isArray(body))return error(res,400,'Validation failed')
   const reasons=['CUSTOMER_ABSENT','CUSTOMER_REFUSED','ADDRESS_UNREACHABLE','CONTACT_FAILED','OTHER']
   if(Object.keys(body).some(key=>!['reason','notes'].includes(key))||!reasons.includes(body.reason)||body.notes!==undefined&&(typeof body.notes!=='string'||body.notes.length>500))return error(res,400,'Validation failed')
   if(order.delivery.status!=='PICKED_UP'||order.status!=='OUT_FOR_DELIVERY')return error(res,409,'Only picked up deliveries can be marked as failed')
   order.delivery.status='FAILED';order.delivery.failureReason=body.reason;order.delivery.failureNotes=body.notes||null;order.delivery.failedAt=new Date().toISOString();order.status='RETURNING'
   const trip=trips.find(item=>item.id===order.delivery.trip.id);const stop=trip?.deliveries.find(item=>item.orderId===order.id);if(stop)stop.status='FAILED'
   addOrderEvent(order,'OUT_FOR_DELIVERY','RETURNING','فشل التسليم: '+body.reason,account)
   return send(res,200,{message:'Delivery marked as failed successfully',delivery:order.delivery,order:{id:order.id,status:'RETURNING'}})
  }
  if(action==='resend-otp'){
   if(order.delivery.status!=='PICKED_UP')return error(res,409,'OTP is unavailable')
   const nowValue=Date.now()
   const sent=order.delivery.otpSentAt?new Date(order.delivery.otpSentAt).getTime():0
   if(nowValue-sent<60000)return error(res,429,'Please wait '+Math.ceil((60000-(nowValue-sent))/1000)+' seconds before requesting a new OTP')
   order.delivery.otpSentAt=new Date().toISOString()
   return send(res,200,{orderId:order.id,orderNumber:order.orderNumber,resentAt:order.delivery.otpSentAt})
  }
  if(order.delivery.status!=='DELIVERED'||order.status!=='DELIVERED')return error(res,409,'Order has not been delivered')
  if(order.paymentMethod!=='CASH_ON_DELIVERY')return error(res,409,'Order does not use cash on delivery')
  if(order.paymentStatus==='COLLECTED')return error(res,409,'Payment has already been collected')
  order.paymentStatus='COLLECTED';order.delivery.cashCollectedAmount=order.totalAmount;order.delivery.cashCollectedAt=new Date().toISOString()
  return send(res,200,{message:'Cash collected successfully',amount:order.totalAmount,collectedAt:order.delivery.cashCollectedAt,orderId:order.id,paymentStatus:'COLLECTED'})
 }
 if(url.pathname==='/orders'&&req.method==='GET'){
  const account=sessions.get(req.headers.authorization?.replace(/^Bearer\s+/i,''))
  if(!account)return error(res,401,'Unauthorized')
  if(!account.permissions.includes('VIEW_ORDERS'))return error(res,403,'Forbidden resource')
  const page=Number(url.searchParams.get('page')||1)
  const limit=Number(url.searchParams.get('limit')||20)
  const branchId=url.searchParams.has('branchId')?Number(url.searchParams.get('branchId')):undefined
  const status=url.searchParams.get('status')||undefined
  if(!Number.isInteger(page)||page<1||!Number.isInteger(limit)||limit<1||limit>100||branchId!==undefined&&(!Number.isInteger(branchId)||branchId<1)||status&&!statuses.includes(status))return error(res,400,'Validation failed')
  if(branchId!==undefined&&!hasBranch(account,branchId))return error(res,403,'You are not allowed to access this branch')
  const filtered=orders.filter(order=>(account.role==='COMPANY_OWNER'||account.branches.some(branch=>branch.id===order.branchId))&&(!branchId||order.branchId===branchId)&&(!status||order.status===status)).sort((a,b)=>b.placedAt.localeCompare(a.placedAt)||b.id-a.id)
  const start=(page-1)*limit
  return send(res,200,{data:filtered.slice(start,start+limit).map(listOrder),meta:{total:filtered.length,page,limit,totalPages:Math.ceil(filtered.length/limit)}})
 }
 if(url.pathname.match(/^\/delivery\/orders\/\d+\/(receive-return|inspect-return)$/)&&req.method==='PATCH'){
  const account=sessions.get(req.headers.authorization?.replace(/^Bearer\s+/i,''))
  if(!account)return error(res,401,'Unauthorized')
  if(!account.permissions.includes('PROCESS_DELIVERY_RETURNS'))return error(res,403,'Forbidden resource')
  const match=url.pathname.match(/^\/delivery\/orders\/(\d+)\/(receive-return|inspect-return)$/)
  const order=orders.find(item=>item.id===Number(match[1]))
  if(!order||!order.delivery||!order.delivery.trip)return error(res,404,'Delivery not found')
  if(match[2]==='receive-return'){
   if(order.status!=='RETURNING'||order.delivery.status!=='FAILED'||order.delivery.trip.status!=='RETURNING')return error(res,409,'Delivery is not ready to be received')
   order.delivery.status='RETURNED';order.delivery.returnedAt=new Date().toISOString()
   order.events.push({id:100+order.events.length,type:'RETURN_RECEIVED',fromValue:'FAILED',toValue:'RETURNED',reason:'تم استلام المرتجع في الفرع',createdAt:new Date().toISOString(),actor:{id:4,name:'مدير الشركة التجريبي'}})
   return send(res,200,{message:'Returned products received successfully',delivery:order.delivery,orderId:order.id})
  }
  if(order.status!=='RETURNING'||order.delivery.status!=='RETURNED'||order.delivery.trip.status!=='RETURNING')return error(res,409,'Delivery is not ready for inspection')
  let body
  try{body=await new Promise((resolve,reject)=>{let raw='';req.on('data',chunk=>raw+=chunk);req.on('end',()=>{try{resolve(JSON.parse(raw))}catch{reject(new Error('Invalid JSON'))}})})}catch{return error(res,400,'Invalid request body')}
  const allocations=order.items.flatMap(item=>item.allocations||[])
  const items=body.items
  if(!Array.isArray(items)||items.length!==allocations.length||new Set(items.map(item=>item.allocationId)).size!==items.length)return error(res,400,'Every allocation must be inspected exactly once')
  for(const allocation of allocations){const inspection=items.find(item=>item.allocationId===allocation.id);if(!inspection||!Number.isInteger(inspection.damagedQuantity)||inspection.damagedQuantity<0||inspection.damagedQuantity>allocation.quantity)return error(res,400,'Invalid allocation or inspection quantity')}
  for(const allocation of allocations){const inspection=items.find(item=>item.allocationId===allocation.id);allocation.status='RELEASED';allocation.damagedQuantity=inspection.damagedQuantity;allocation.inspectionNotes=inspection.notes||null}
  order.delivery.status='INSPECTED';order.status='CANCELLED'
  order.events.push({id:100+order.events.length,type:'RETURN_INSPECTED',fromValue:'RETURNING',toValue:'CANCELLED',reason:'تم فحص المرتجع وتحديث المخزون',createdAt:new Date().toISOString(),actor:{id:4,name:'مدير الشركة التجريبي'}})
  return send(res,200,{message:'Return inspected successfully',orderId:order.id,status:order.status})
 }
 const orderMatch=url.pathname.match(/^\/orders\/(\d+)(?:\/(prepare|ready))?$/)
 if(orderMatch){
  const account=sessions.get(req.headers.authorization?.replace(/^Bearer\s+/i,''))
  if(!account)return error(res,401,'Unauthorized')
  if(!account.permissions.includes('VIEW_ORDERS'))return error(res,403,'Forbidden resource')
  const order=orders.find(item=>item.id===Number(orderMatch[1]))
  if(!order||!hasBranch(account,order.branchId))return error(res,404,'Order not found')
  if(req.method==='GET'&&!orderMatch[2])return send(res,200,detailOrder(order))
  if(req.method==='PATCH'&&orderMatch[2]){
   if(!account.permissions.includes('MANAGE_ORDERS'))return error(res,403,'Forbidden resource')
   if(orderMatch[2]==='prepare'){
    if(order.status!=='PENDING')return error(res,409,'Only PENDING orders can start preparation')
    order.status='PREPARING';order.preparingAt=new Date().toISOString();order.preparedBy={id:2,name:'موظف تجريبي'}
   }else{
    if(order.status!=='PREPARING')return error(res,409,'Only PREPARING orders can be marked as ready')
    order.status='READY_FOR_DELIVERY';order.readyAt=new Date().toISOString();order.delivery={id:order.id,status:'WAITING_DRIVER',pickedUpAt:null,completedAt:null,confirmedAt:null,confirmationMethod:null,cashCollectedAmount:null,cashCollectedAt:null,failureReason:null,failureNotes:null,failedAt:null,returnedAt:null,trip:null}
   }
   order.events.push({id:100+order.events.length,type:'STATUS_CHANGED',fromValue:orderMatch[2]==='prepare'?'PENDING':'PREPARING',toValue:order.status,reason:orderMatch[2]==='prepare'?'بدأ تجهيز الطلب':'اكتمل تجهيز الطلب',createdAt:new Date().toISOString(),actor:{id:2,name:'موظف تجريبي'}})
   return send(res,200,{id:order.id,status:order.status})
  }
 }
 return error(res,404,'Mock route not found')
})
server.listen(port,'127.0.0.1',()=>process.stdout.write('DEV-ONLY FICTIONAL DATA — mock API listening on http://127.0.0.1:'+port+'\n'))
