import {createServer} from 'node:http'
const port=Number(process.env.PORT||4000)
const branches=[{id:91001,name:'فرع تجريبي - النخيل'},{id:91002,name:'فرع تجريبي - الندى'}]
const accounts=[
{email:'employee@pharmora.local',password:'Pharmora123',role:'EMPLOYEE',permissions:['VIEW_ORDERS'],branches:[branches[0]],jobTitle:{id:1,name:'PHARMACIST'}},
{email:'manager@pharmora.local',password:'Pharmora123',role:'BRANCH_MANAGER',permissions:['VIEW_ORDERS','MANAGE_ORDERS'],branches,jobTitle:{id:2,name:'BRANCH_MANAGER'}},
{email:'multi@pharmora.local',password:'Pharmora123',role:'MULTI_BRANCH_MANAGER',permissions:['VIEW_ORDERS','MANAGE_ORDERS'],branches,jobTitle:{id:3,name:'MULTI_BRANCH_MANAGER'}},
{email:'owner@pharmora.local',password:'Pharmora123',role:'COMPANY_OWNER',permissions:['VIEW_ORDERS','MANAGE_ORDERS','MANAGE_BRANCHES'],branches:[],jobTitle:null},
{email:'customer@pharmora.local',password:'Pharmora123',role:'CUSTOMER',permissions:[],branches:[],jobTitle:null}
]
const sessions=new Map()
function send(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
const server=createServer(async(req,res)=>{
 const url=new URL(req.url||'/', 'http://127.0.0.1')
 if(req.method==='GET'&&url.pathname==='/branches')return send(res,200,{data:branches})
 if(req.method==='POST'&&url.pathname==='/auth/login'){
  let body
  try{body=await new Promise((resolve,reject)=>{let raw='';req.on('data',chunk=>raw+=chunk);req.on('end',()=>{try{resolve(JSON.parse(raw))}catch{reject(new Error('Invalid JSON'))}})})}catch{return send(res,400,{statusCode:400,message:'Invalid request body'})}
  const account=accounts.find(item=>item.email===String(body.email||'').trim().toLowerCase()&&item.password===body.password)
  if(!account)return send(res,400,{statusCode:400,message:'Invalid email or password'})
  const accessToken='mock-'+account.role.toLowerCase()+'-token'
  sessions.set(accessToken,account)
  const index=accounts.indexOf(account)+1
  return send(res,200,{accessToken,user:{id:index,name:account.role==='COMPANY_OWNER'?'مدير الشركة التجريبي':'مستخدم تجريبي',email:account.email,phone:null}})
 }
 if(req.method==='GET'&&url.pathname==='/auth/session'){
  const token=req.headers.authorization?.replace(/^Bearer\s+/i,'')
  const account=sessions.get(token)
  if(!account)return send(res,401,{statusCode:401,message:'Unauthorized'})
  const index=accounts.indexOf(account)+1
  return send(res,200,{user:{id:index,name:account.role==='COMPANY_OWNER'?'مدير الشركة التجريبي':'مستخدم تجريبي',email:account.email,phone:null},role:{name:account.role},permissions:account.permissions,branchScope:account.role==='COMPANY_OWNER'?'ALL':'ASSIGNED',branches:account.branches.map(branch=>({...branch,isOnDuty:true})),jobTitle:account.jobTitle})
 }
 return send(res,404,{statusCode:404,message:'Mock route not found'})
})
server.listen(port,'127.0.0.1',()=>process.stdout.write('DEV-ONLY FICTIONAL DATA — mock API listening on http://127.0.0.1:'+port+'\n'))
