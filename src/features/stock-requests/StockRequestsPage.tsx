import {useMemo,useState,type ChangeEvent,type FormEvent} from 'react'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {apiMessage} from '../../app/api'
import {useBranch} from '../../app/branch-context'
import {useAuth} from '../auth/useAuth'
import {Button} from '../../ui/Button/Button'
import {Dialog} from '../../ui/Dialog/Dialog'
import {DataTable,type Column} from '../../ui/DataTable/DataTable'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {Field} from '../../ui/Field/Field'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {Pagination} from '../../ui/Pagination/Pagination'
import {StatusPill} from '../../ui/StatusPill/StatusPill'
import {approveStockRequest,createStockInRequest,createStockOutRequest,getStockBatches,getStockProducts,getStockRequests,rejectStockRequest} from './stock-requests.api'
import type {StockRequest} from './stock-requests.schema'
import styles from './StockRequestsPage.module.css'

const typeLabels:Record<string,string>={STOCK_IN:'إضافة للمخزون',STOCK_OUT:'صرف من المخزون'}
const formatDate=(value:string)=>new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Cairo'}).format(new Date(value))
const statusCode=(error:unknown)=>error&&typeof error==='object'&&'response' in error?(error as {response?:{status?:number}}).response?.status:undefined

export function StockRequestsPage(){
 const {branchId}=useBranch()
 const {session}=useAuth()
 const client=useQueryClient()
 const [page,setPage]=useState(1)
 const [status,setStatus]=useState('')
 const [type,setType]=useState('')
 const [dialog,setDialog]=useState<'create'|'approve'|'reject'|null>(null)
 const [selected,setSelected]=useState<StockRequest|null>(null)
 const [requestType,setRequestType]=useState<'STOCK_IN'|'STOCK_OUT'>('STOCK_IN')
 const [batchMode,setBatchMode]=useState<'existing'|'new'>('existing')
 const [productId,setProductId]=useState('')
 const [batchId,setBatchId]=useState('')
 const [batchNumber,setBatchNumber]=useState('')
 const [expiryDate,setExpiryDate]=useState('')
 const [quantity,setQuantity]=useState('1')
 const [search,setSearch]=useState('')
 const [reason,setReason]=useState('')
 const canCreate=Boolean(session?.permissions.includes('CREATE_STOCK_IN_REQUEST')||session?.permissions.includes('CREATE_STOCK_OUT_REQUEST'))
 const canApprove=session?.permissions.includes('APPROVE_STOCK_REQUESTS')??false
 const canReject=session?.permissions.includes('REJECT_STOCK_REQUESTS')??false
 const list=useQuery({queryKey:['stock-requests',{page,status,type,branchId}],queryFn:()=>getStockRequests({page,limit:10,branchId,status:status||undefined,type:type||undefined}),enabled:Boolean(session?.permissions.includes('VIEW_STOCK_REQUESTS')),retry:false})
 const products=useQuery({queryKey:['stock-requests','products'],queryFn:getStockProducts,enabled:dialog==='create'&&canCreate,retry:false})
 const batches=useQuery({queryKey:['stock-requests','batches'],queryFn:getStockBatches,enabled:dialog==='create'&&canCreate,retry:false})
 const productOptions=useMemo(()=>{const q=search.trim().toLocaleLowerCase('ar');return(products.data??[]).filter(p=>!q||[p.name,p.manufacturer??'',p.barcode??''].some(v=>v.toLocaleLowerCase('ar').includes(q)))},[products.data,search])
 const batchOptions=(batches.data??[]).filter(b=>!productId||b.productId===Number(productId))
 const refresh=()=>client.invalidateQueries({queryKey:['stock-requests']})
 const create=useMutation({mutationFn:()=>{if(!branchId)throw new Error('اختر الفرع أولاً');const amount=Number(quantity);if(!Number.isInteger(amount)||amount<1)throw new Error('الكمية يجب أن تكون عددًا صحيحًا أكبر من صفر');if(requestType==='STOCK_OUT'||batchMode==='existing'){if(!batchId)throw new Error('اختر الدفعة');return requestType==='STOCK_OUT'?createStockOutRequest({branchId,batchId:Number(batchId),quantity:amount}):createStockInRequest({branchId,batchId:Number(batchId),quantity:amount})}if(!productId||!batchNumber.trim()||!expiryDate)throw new Error('أكمل بيانات المنتج والدفعة والصلاحية');return createStockInRequest({branchId,productId:Number(productId),batchNumber:batchNumber.trim(),expiryDate,quantity:amount})},onSuccess:async()=>{setDialog(null);setBatchId('');setQuantity('1');await refresh()}})
 const approve=useMutation({mutationFn:()=>selected?approveStockRequest(selected.id):Promise.reject(new Error('اختر طلبًا')),onSuccess:async()=>{setDialog(null);setSelected(null);await refresh()}})
 const reject=useMutation({mutationFn:()=>selected?rejectStockRequest(selected.id,reason.trim()):Promise.reject(new Error('اختر طلبًا')),onSuccess:async()=>{setDialog(null);setSelected(null);setReason('');await refresh()}})
 const columns:Column<StockRequest>[]=[
  {key:'id',header:'رقم الطلب',render:r=>'#'+r.id},
  {key:'branch',header:'الفرع',render:r=>r.branch.name},
  {key:'type',header:'النوع',render:r=>typeLabels[r.type]},
  {key:'product',header:'المنتج',render:r=>r.batch?.product.name??r.product?.name??'—'},
  {key:'batch',header:'الدفعة',render:r=>r.batch?.batchNumber??'دفعة جديدة عند الاعتماد'},
  {key:'quantity',header:'الكمية',render:r=>r.quantity.toLocaleString('ar-EG')},
  {key:'requester',header:'مقدم الطلب',render:r=>r.requestedBy.name},
  {key:'created',header:'تاريخ الطلب',render:r=>formatDate(r.createdAt)},
  {key:'status',header:'الحالة',render:r=><StatusPill status={r.status}/>},
  {key:'actions',header:'الإجراءات',render:r=>r.status==='PENDING'&&(canApprove||canReject)?<div className={styles.rowActions}>{canApprove?<Button onClick={()=>{setSelected(r);setDialog('approve')}}>اعتماد</Button>:null}{canReject?<Button variant="secondary" onClick={()=>{setSelected(r);setReason('');setDialog('reject')}}>رفض</Button>:null}</div>:<span>{r.processedBy?.name??'—'}</span>}
 ]
 const openCreate=()=>{setRequestType('STOCK_IN');setBatchMode('existing');setBatchId('');setProductId('');setDialog('create')}
 const totalPages=list.data?.pagination.totalPages??1
 return <>
  <PageHeader title="طلبات المخزون" description="إنشاء ومتابعة طلبات الإضافة والصرف واعتمادها حسب صلاحيات الحساب." actions={<><Button variant="secondary" onClick={()=>void list.refetch()}>تحديث</Button>{canCreate?<Button onClick={openCreate}>طلب جديد</Button>:null}</>}/>
  <section className={styles.filters}>
   <label>الحالة<select value={status} onChange={(e:ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>{setStatus(e.target.value);setPage(1)}}><option value="">كل الحالات</option><option value="PENDING">قيد الانتظار</option><option value="APPROVED">معتمد</option><option value="REJECTED">مرفوض</option></select></label>
   <label>النوع<select value={type} onChange={(e:ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>{setType(e.target.value);setPage(1)}}><option value="">كل الأنواع</option><option value="STOCK_IN">إضافة للمخزون</option><option value="STOCK_OUT">صرف من المخزون</option></select></label>
   <span>{list.data?'إجمالي الطلبات: '+list.data.pagination.total.toLocaleString('ar-EG'):'جارٍ تحميل الإجمالي…'}</span>
  </section>
  {list.isError?<ErrorState title={statusCode(list.error)===403?'ليس لديك صلاحية عرض طلبات المخزون':'تعذر تحميل الطلبات'} description={apiMessage(list.error,'تعذر الاتصال بالخادم أو أن الاستجابة لا تطابق العقد المتوقع.')} onRetry={()=>void list.refetch()}/>:<><DataTable columns={columns} rows={list.data?.data??[]} rowKey={r=>String(r.id)} loading={list.isPending} empty={<EmptyState title="لا توجد طلبات" description="لا توجد طلبات مطابقة للفلاتر الحالية."/>}/>{list.data&&totalPages>1?<div className={styles.pagination}><Pagination page={page} totalPages={totalPages} onChange={setPage}/></div>:null}</>}
  <Dialog open={dialog==='create'} onOpenChange={open=>{if(!open)setDialog(null)}} title="إنشاء طلب مخزون">
   <form className={styles.form} onSubmit={(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();create.mutate()}}>
    <label>نوع الطلب<select value={requestType} onChange={(e:ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>{setRequestType(e.target.value as 'STOCK_IN'|'STOCK_OUT');setBatchId('')}}><option value="STOCK_IN">إضافة للمخزون</option><option value="STOCK_OUT">صرف من المخزون</option></select></label>
    {requestType==='STOCK_IN'?<label>الدفعة<select value={batchMode} onChange={(e:ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>{setBatchMode(e.target.value as 'existing'|'new');setBatchId('')}}><option value="existing">دفعة موجودة</option><option value="new">دفعة جديدة</option></select></label>:null}
    {requestType==='STOCK_IN'&&batchMode==='new'?<><label>بحث عن المنتج<input value={search} onChange={(e:ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>setSearch(e.target.value)} placeholder="اسم المنتج أو الشركة أو الباركود"/></label><label>المنتج<select required value={productId} onChange={(e:ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>setProductId(e.target.value)}><option value="">اختر المنتج</option>{productOptions.map(p=><option key={p.id} value={p.id}>{p.name} · {p.manufacturer??'بدون شركة'}</option>)}</select></label><Field id="stock-batch-number" label="رقم الدفعة" value={batchNumber} onChange={(e:ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>setBatchNumber(e.target.value)} required/><Field id="stock-expiry-date" label="تاريخ الصلاحية" type="date" value={expiryDate} onChange={(e:ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>setExpiryDate(e.target.value)} required/></>:<label>الدفعة<select required value={batchId} onChange={(e:ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>setBatchId(e.target.value)}><option value="">اختر الدفعة</option>{batchOptions.map(b=><option key={b.id} value={b.id}>{b.product.name} · {b.batchNumber} · {b.expiryDate.slice(0,10)}</option>)}</select></label>}
    <Field id="stock-quantity" label="الكمية" type="number" min="1" step="1" value={quantity} onChange={(e:ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>setQuantity(e.target.value)} required/>
    <p className={styles.note}>إنشاء الطلب لا يغيّر رصيد المخزون؛ الحركة وتحديث الرصيد يحدثان بعد الاعتماد فقط. لا تعرض الواجهة رصيدًا حاليًا لأن الـAPI لا يوفّره.</p>
    {products.isError||batches.isError?<p className={styles.error} role="alert">{apiMessage(products.error??batches.error,'تعذر تحميل المنتجات أو الدفعات.')}</p>:null}
    {create.isError?<p className={styles.error} role="alert">{apiMessage(create.error,'تعذر إنشاء الطلب.')}</p>:null}
    <div className={styles.actions}><Button type="submit" disabled={create.isPending||!branchId} loading={create.isPending}>إرسال الطلب</Button><Button type="button" variant="secondary" onClick={()=>setDialog(null)}>إلغاء</Button></div>
   </form>
  </Dialog>
  <Dialog open={dialog==='approve'} onOpenChange={open=>{if(!open)setDialog(null)}} title="تأكيد اعتماد الطلب"><div className={styles.form}><p>اعتماد الطلب #{selected?.id} سينفّذ حركة المخزون ويحدّث الرصيد.</p>{approve.isError?<p className={styles.error} role="alert">{apiMessage(approve.error,'تعذر اعتماد الطلب.')}</p>:null}<div className={styles.actions}><Button disabled={approve.isPending} loading={approve.isPending} onClick={()=>approve.mutate()}>تأكيد الاعتماد</Button><Button variant="secondary" onClick={()=>setDialog(null)}>رجوع</Button></div></div></Dialog>
  <Dialog open={dialog==='reject'} onOpenChange={open=>{if(!open)setDialog(null)}} title="رفض طلب المخزون"><form className={styles.form} onSubmit={(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();if(reason.trim())reject.mutate()}}><Field id="stock-reject-reason" label="سبب الرفض" value={reason} onChange={(e:ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>setReason(e.target.value)} required/><p>سبب الرفض إلزامي.</p>{reject.isError?<p className={styles.error} role="alert">{apiMessage(reject.error,'تعذر رفض الطلب.')}</p>:null}<div className={styles.actions}><Button type="submit" disabled={reject.isPending||!reason.trim()} loading={reject.isPending}>تأكيد الرفض</Button><Button type="button" variant="secondary" onClick={()=>setDialog(null)}>رجوع</Button></div></form></Dialog>
 </>
}
