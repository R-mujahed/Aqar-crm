export const dynamic='force-dynamic'
const states=['متاح / Available','محجوز / Reserved','مباع / Sold','متاح إعادة بيع / Available for Resale','مباع إعادة بيع / Resold','تم الإفراغ']
function publicStatus(value){
 const label=value.split('/')[0].normalize('NFKC').replace(/[ً-ٰٟـ]/g,'').replace(/[أإآ]/g,'ا').trim().replace(/\s+/g,' ')
 return /^(?:مفرغ[ةه]?|تم الافراغ|تم افراغها|تم افراغ الوحدة|افراغ)$/.test(label)?'مباع / Sold':value
}
function preview(){
 const projects=['أبراج النخيل','فلل المروج','روابي جدة'].map((Name,i)=>({Name,key:String(i),Neighborhood_Name:['الصفا','الروضة','المروة'][i]}))
 const units=Array.from({length:18},(_,i)=>{
 const p=projects[Math.floor(i/6)]
 return {key:p.key,project:p.Name,Product_Name:'ABC'[+p.key]+'-'+(101+i),Property_Type:p.key==='1'?'فيلا':'شقة',Status:publicStatus(states[[0,1,2,0,3,5,0,2,1,4,0,0,3,1,0,2,5,0][i]]),Floor_Number_by_Nature:['الأول','الثاني','الثالث'][i%3],Rooms:3+i%4,field:110+i*5,View:i%2?'خلفية':'أمامية',Direction:i%3?'شمال':'شرق',Unit_Price:510000+i*25000,Apartment_Number_by_Sequence_in_Nature:i+1,Subdivision_Apartment_Number1:101+i}
 })
 return {projects,units,demo:true}
}
let auth,expires=0,pending,cache,until=0
// Best-effort per-instance throttling; edge firewall is needed for global limits.
const limits=new Map()
let globalWindow=0,globalPlans=0
function permit(request,plan){
 const now=Date.now(),window=Math.floor(now/60000)
 if(globalWindow!==window){globalWindow=window;globalPlans=0;limits.clear()}
 const ip=(request.headers.get('x-vercel-forwarded-for')||request.headers.get('x-forwarded-for')||'unknown').split(',')[0].trim().slice(0,80)
 const key=ip+':'+(plan?'plan':'catalog')
 const count=limits.get(key)||0
 if(count>=(plan?12:60)||(!limits.has(key)&&limits.size>=10000)||(plan&&globalPlans>=120))return false
 limits.set(key,count+1)
 if(plan)globalPlans++
 return true
}

async function read(){
 const e=process.env
 const lookup=e.ZOHO_PROJECT_LOOKUP
 if(!lookup||!/^\w+$/.test(lookup))throw Error()
 if(Date.now()>expires){
 const token=await fetch('https://accounts.zoho.'+(e.ZOHO_DC||'com')+'/oauth/v2/token',{method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000),body:new URLSearchParams({client_id:e.ZOHO_CLIENT_ID,client_secret:e.ZOHO_CLIENT_SECRET,refresh_token:e.ZOHO_REFRESH_TOKEN,grant_type:'refresh_token'})})
 auth=await token.json()
 if(!auth.access_token||!/^https:\/\/www\.zohoapis\.(com|eu|in|com\.au|sa|jp|ca|com\.cn)$/.test(auth.api_domain))throw Error()
 expires=Date.now()+3000000
 }
 async function records(mod,fields){
 let rows=[],next=''
 for(let page=1;page<=500;page++){
 const q=new URLSearchParams({fields:fields.join(','),per_page:'200',...(next?{page_token:next}:{page:String(page)})})
 const r=await fetch(auth.api_domain+'/crm/v8/'+mod+'?'+q,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000),headers:{Authorization:'Zoho-oauthtoken '+auth.access_token}})
 if(r.status===204)return rows
 if(!r.ok){if(r.status===401)expires=0;throw Error()}
 const d=await r.json()
 rows.push(...d.data)
 if(!d.info?.more_records)return rows
 next=d.info.next_page_token||''
 }
 throw Error()
 }
 const fields=['Product_Name','Property_Type','Status','Floor_Number_by_Nature','Rooms','field','field3','View','Direction','Unit_Price','Apartment_Number_by_Sequence_in_Nature','Subdivision_Apartment_Number1']
 const [ps,us]=await Promise.all([records('Projects1',['Name','Neighborhood_Name','Web_Publish','Web_Show_Neighborhood','Web_Show_Prices','Web_Show_Plans','Web_Show_Sold','Web_Show_Reserved','Web_Show_Resale']),records('Products',[...fields,lookup,'Floor_Plan','Web_Publish','Web_Show_Price','Web_Show_Plan','Web_Show_Area','Web_Show_Rooms','Web_Show_View','Web_Show_Direction','Web_Show_Subdivision'])])
 const str=x=>typeof x==='string'||typeof x==='number'?String(x):''
 const excluded=p=>/تيست|تست|تجريب|test/i.test(str(p.Name).normalize('NFKC').replace(/[\u064b-\u065f\u0640]/g,''))||String(p.id)==='20514000001545167'
 const hidden=new Set((e.ZOHO_HIDDEN_PROJECT_IDS||'').split(',').map(x=>x.trim()))
 const visible=ps.filter(p=>p.Web_Publish===true&&/^\d+$/.test(p.id)&&str(p.Name).trim()&&!excluded(p)&&!hidden.has(String(p.id)))
 const projects=visible.map(p=>({Name:str(p.Name),Neighborhood_Name:p.Web_Show_Neighborhood===true?str(p.Neighborhood_Name):'',key:String(p.id)}))
 const byId=new Map(projects.map(p=>[p.key,p]))
 const policies=new Map(visible.map(p=>[String(p.id),p]))
 const units=[],plans=new Map()
 for(const u of us){
 const p=byId.get(String(u[lookup]?.id||''))
 if(!p||u.Web_Publish!==true)continue
 const policy=policies.get(p.key)
 const status=publicStatus(str(u.Status))
 const label=status.split('/')[0].normalize('NFKC').replace(/[ً-ٰٟـ]/g,'').trim()
 if(/إعادة بيع|اعادة بيع|resale|resold/i.test(status)){if(policy.Web_Show_Resale!==true)continue}
 else if(/مباع|مباعة|sold/i.test(label+' '+status)){if(policy.Web_Show_Sold!==true)continue}
 else if(/محجوز|reserved/i.test(status)){if(policy.Web_Show_Reserved!==true)continue}
 else if(!/متاح|available/i.test(status))continue
 const item={key:p.key,project:p.Name}
 for(const f of fields)item[f]=['Rooms','field','field3','Unit_Price'].includes(f)?(str(u[f])&&Number.isFinite(+u[f])?+u[f]:null):str(u[f])
 const permissions={Unit_Price:policy.Web_Show_Prices===true&&u.Web_Show_Price===true,field:u.Web_Show_Area===true,field3:u.Web_Show_Area===true,Rooms:u.Web_Show_Rooms===true,View:u.Web_Show_View===true,Direction:u.Web_Show_Direction===true,Subdivision_Apartment_Number1:u.Web_Show_Subdivision===true}
 for(const [f,allowed] of Object.entries(permissions))if(!allowed)delete item[f]
 const fp=Array.isArray(u.Floor_Plan)?u.Floor_Plan[0]:u.Floor_Plan
 const attachment=fp?.attachment_Id||fp?.attachment_id||fp?.Attachment_Id__s||fp?.id
 if(policy.Web_Show_Plans===true&&u.Web_Show_Plan===true&&/^\d+$/.test(u.id)&&/^\d+$/.test(attachment)){
   plans.set(String(u.id),String(attachment))
   item.plan='/api/public/catalog?plan='+u.id
 }
 item.Status=publicStatus(item.Status)
 units.push(item)
 }
 return {projects,units,demo:false,plans}
}
export async function GET(request){
 try{
 const params=new URL(request?.url||'https://localhost/').searchParams
 const id=params.get('plan')
 if(id!==null&&!/^\d{1,30}$/.test(id))return new Response(null,{status:404})
 if(!permit(request,id!==null))return Response.json({error:'Too many requests'},{status:429,headers:{'Retry-After':'60','Cache-Control':'no-store'}})
 const missing=()=>new Response(null,{status:404})
 if(!process.env.ZOHO_REFRESH_TOKEN)return id!==null?missing():Response.json(preview())
 if(Date.now()>until){
 pending??=read().finally(()=>{pending=null})
 cache=await pending
 until=Date.now()+60000
 }
 if(id!==null){
   const attachment=cache.plans.get(id)
   if(!attachment)return missing()
   const url=auth.api_domain+'/crm/v8/Products/'+id+'/actions/download_fields_attachment?fields_attachment_id='+attachment
   const res=await fetch(url,{headers:{Authorization:'Zoho-oauthtoken '+auth.access_token},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(25000)})
   if(!res.ok||!res.body)return missing()
   if(Number(res.headers.get('content-length'))>32*1024*1024){await res.body.cancel();return new Response(null,{status:413})}
   const reader=res.body.getReader()
   const chunks=[]
   let size=0
   while(true){
     const {done,value}=await reader.read()
     if(done)break
     size+=value.length
     if(size>32*1024*1024){await reader.cancel();return new Response(null,{status:413})}
     chunks.push(value)
   }
   const bytes=Buffer.concat(chunks)
   const kind=bytes.subarray(0,5).toString()==='%PDF-'?['application/pdf','pdf']:
     bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a'?['image/png','png']:
     bytes.subarray(0,3).toString('hex')==='ffd8ff'?['image/jpeg','jpg']:null
   if(!kind)return new Response(null,{status:415})
   return new Response(bytes,{headers:{'Content-Type':kind[0],'Content-Disposition':(params.has('download')?'attachment':'inline')+'; filename="plan-'+id+'.'+kind[1]+'"','X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store'}})
 }
 return Response.json({projects:cache.projects,units:cache.units,demo:false},{headers:{'Cache-Control':'no-store'}})
 }catch{return Response.json({error:'Unavailable'},{status:503})}
}
