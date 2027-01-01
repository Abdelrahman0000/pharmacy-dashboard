import {useEffect,useMemo,useState,type ChangeEvent} from 'react'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {useBranch} from '../../app/branch-context'
import {compactReference} from '../../app/reference-format'
import {apiMessage} from '../../app/api'
import {getBranches} from '../auth/branches.api'
import {useAuth} from '../auth/useAuth'
import {Button} from '../../ui/Button/Button'
import {DataTable,type Column} from '../../ui/DataTable/DataTable'
import {Dialog} from '../../ui/Dialog/Dialog'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {Field} from '../../ui/Field/Field'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {Pagination} from '../../ui/Pagination/Pagination'
import {Select} from '../../ui/Select/Select'
import {cancelSale,createSale,createSalesReturn,getProductCatalog,getSales,getSalesReturns} from './sales.api'
import type {Product,Sale,SalesReturn} from './sales.schema'
import styles from './SalesPage.module.css'

type SaleItemDraft={productId:string;quantity:string}
type ReturnItemDraft={salesItemId:number;quantity:string;name:string;remaining:number}
const money=(value:string|number)=>Number(value).toLocaleString('ar-EG',{style:'currency',currency:'EGP',maximumFractionDigits:2})
const date=(value:string)=>new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value))
function statusCode(error:unknown){return error&&typeof error==='object'&&'response' in error?(error as {response?:{status?:number}}).response?.status:undefined}
function Status({status}:{status:string}){return <span className={styles.status+' '+styles[status.toLowerCase()]}>{status==='COMPLETED'?'مكتملة':'ملغاة'}</span>}

export function SalesPage(){
 const {session}=useAuth()
 const {branchId:activeBranchId}=useBranch()
 const client=useQueryClient()
 const [tab,setTab]=useState<'sales'|'returns'>('sales')
 const [branchFilter,setBranchFilter]=useState('active')
 const [page,setPage]=useState(1)
 const [statusFilter,setStatusFilter]=useState('')
 const [saleOpen,setSaleOpen]=useState(false)
 const [invoiceNumber,setInvoiceNumber]=useState('')
 const [saleItems,setSaleItems]=useState<SaleItemDraft[]>([{productId:'',quantity:'1'}])
 const [returnOpen,setReturnOpen]=useState(false)
 const [selectedSale,setSelectedSale]=useState<Sale|null>(null)
 const [returnNumber,setReturnNumber]=useState('')
 const [returnItems,setReturnItems]=useState<ReturnItemDraft[]>([])
 const branchesQuery=useQuery({queryKey:['branches','all'],queryFn:getBranches,enabled:session?.branchScope==='ALL',retry:false})
 const branches=useMemo(()=>session?.branchScope==='ALL'?branchesQuery.data??[]:session?.branches??[],[session?.branchScope,session?.branches,branchesQuery.data])
 const selectedBranch=branchFilter==='active'?activeBranchId:branchFilter==='all'?undefined:Number(branchFilter)
 const sales=useQuery({queryKey:['sales',{page,branchId:selectedBranch,statusFilter}],queryFn:()=>getSales({page,limit:10,branchId:selectedBranch,status:statusFilter||undefined}),enabled:Boolean(session?.permissions.includes('VIEW_SALES'))&&(branchFilter!=='active'||activeBranchId!==undefined),retry:false})
 const returns=useQuery({queryKey:['sales-returns',{page,branchId:selectedBranch}],queryFn:()=>getSalesReturns({page,limit:10,branchId:selectedBranch}),enabled:Boolean(session?.permissions.includes('VIEW_SALES_RETURNS'))&&(branchFilter!=='active'||activeBranchId!==undefined),retry:false})
 const products=useQuery({queryKey:['sales-products'],queryFn:getProductCatalog,enabled:saleOpen,retry:false})
 const saleReturnHistory=useQuery({queryKey:['sales-return-history',selectedSale?.id],queryFn:()=>getSalesReturns({page:1,limit:100,salesId:selectedSale?.id}),enabled:returnOpen&&Boolean(selectedSale),retry:false})
 const canCreate=session?.permissions.includes('CREATE_SALES')??false
 const canCancel=session?.permissions.includes('CANCEL_SALES')??false
 const canReturn=session?.permissions.includes('CREATE_SALES_RETURNS')??false
 useEffect(()=>{setPage(1)},[tab,branchFilter,statusFilter])
 const refresh=async()=>{await Promise.all([client.invalidateQueries({queryKey:['sales']}),client.invalidateQueries({queryKey:['sales-returns']}),client.invalidateQueries({queryKey:['inventory-movements']})])}
 const saleMutation=useMutation({mutationFn:()=>{
  if(!activeBranchId&&!selectedBranch)throw new Error('اختر الفرع أولًا')
  if(!invoiceNumber.trim())throw new Error('أدخل رقم الفاتورة')
  const items=saleItems.map(item=>({productId:Number(item.productId),quantity:Number(item.quantity)}))
  if(items.some(item=>!Number.isInteger(item.productId)||item.productId<1||!Number.isInteger(item.quantity)||item.quantity<1))throw new Error('اختر الأصناف وأدخل كميات صحيحة')
  if(new Set(items.map(item=>item.productId)).size!==items.length)throw new Error('لا يمكن تكرار المنتج في نفس الفاتورة')
  return createSale({branchId:selectedBranch??activeBranchId!,invoiceNumber:invoiceNumber.trim(),items})
 },onSuccess:async()=>{setSaleOpen(false);setInvoiceNumber('');setSaleItems([{productId:'',quantity:'1'}]);await refresh()}})
 const cancelMutation=useMutation({mutationFn:(id:number)=>cancelSale(id),onSuccess:refresh})
 const returnMutation=useMutation({mutationFn:()=>{
  if(!selectedSale)throw new Error('اختر الفاتورة')
  const items=returnItems.filter(item=>Number(item.quantity)>0).map(item=>({salesItemId:item.salesItemId,quantity:Number(item.quantity)}))
  if(!returnNumber.trim()||items.length===0||items.some(item=>!Number.isInteger(item.quantity)||item.quantity<1))throw new Error('أدخل رقم المرتجع وكمية صحيحة لصنف واحد على الأقل')
  return createSalesReturn({salesId:selectedSale.id,returnNumber:returnNumber.trim(),items})
 },onSuccess:async()=>{setReturnOpen(false);setSelectedSale(null);setReturnNumber('');setReturnItems([]);await refresh()}})
 function openReturn(sale:Sale){
  setSelectedSale(sale);setReturnNumber('');setReturnItems(sale.items.map(item=>({salesItemId:item.id,quantity:'0',name:item.product.name,remaining:item.quantity})));setReturnOpen(true)
 }
 useEffect(()=>{
  if(!returnOpen||!selectedSale||!saleReturnHistory.data)return
  const returned=new Map<number,number>()
  for(const record of saleReturnHistory.data.data)for(const item of record.items)returned.set(item.salesItem.id,(returned.get(item.salesItem.id)??0)+item.quantity)
  setReturnItems(current=>current.map(item=>({...item,remaining:Math.max(item.remaining-(returned.get(item.salesItemId)??0),0)})))
 },[returnOpen,selectedSale?.id,saleReturnHistory.data])
 const productOptions=((products.data??[]) as Product[]).filter(product=>product.isActive).map(product=>({value:String(product.id),label:product.name}))
 const saleColumns:Column<Sale>[]=[
  {key:'invoice',header:'رقم الفاتورة',render:row=><bdi dir="ltr" title={row.invoiceNumber}>{compactReference(row.invoiceNumber)}</bdi>},
  {key:'branch',header:'الفرع',render:row=>row.branch.name},
  {key:'buyer',header:'العميل',render:row=>row.buyer?.name??'بيع نقدي'},
  {key:'items',header:'الأصناف',render:row=>row.items.length.toLocaleString('ar-EG')},
  {key:'total',header:'الإجمالي',render:row=>money(row.totalAmount)},
  {key:'date',header:'التاريخ',render:row=>date(row.createdAt)},
  {key:'status',header:'الحالة',render:row=><Status status={row.status}/>},
  {key:'actions',header:'الإجراءات',render:row=><div className={styles.actions}>{row.status==='COMPLETED'&&canReturn?<Button variant="secondary" onClick={()=>openReturn(row)}>إنشاء مرتجع</Button>:null}{row.status==='COMPLETED'&&canCancel?<Button variant="danger" onClick={()=>cancelMutation.mutate(row.id)} disabled={cancelMutation.isPending}>إلغاء البيع</Button>:null}</div>}
 ]
 const returnColumns:Column<SalesReturn>[]=[
  {key:'number',header:'رقم المرتجع',render:row=>row.returnNumber},
  {key:'invoice',header:'فاتورة البيع',render:row=>row.sales.invoiceNumber},
  {key:'branch',header:'الفرع',render:row=>row.sales.branch.name},
  {key:'items',header:'الأصناف المرتجعة',render:row=>row.items.map(item=>item.salesItem.product.name+' × '+item.quantity).join('، ')},
  {key:'total',header:'قيمة المرتجع',render:row=>money(row.totalAmount)},
  {key:'date',header:'التاريخ',render:row=>date(row.createdAt)}
 ]
 return <>
  <PageHeader title="المبيعات والمرتجعات" description="إدارة فواتير البيع وإلغاء البيع وتسجيل مرتجعات الأصناف حسب صلاحيات الفرع." actions={canCreate&&tab==='sales'?<Button onClick={()=>{setInvoiceNumber('');setSaleItems([{productId:'',quantity:'1'}]);setSaleOpen(true)}}>فاتورة بيع جديدة</Button>:null}/>
  <div className={styles.tabs}><Button variant={tab==='sales'?'primary':'secondary'} onClick={()=>setTab('sales')}>المبيعات</Button><Button variant={tab==='returns'?'primary':'secondary'} onClick={()=>setTab('returns')}>المرتجعات</Button></div>
  <section className={styles.filters} aria-label="فلاتر المبيعات">
   <label className={styles.filterField}><span>الفرع</span><select value={branchFilter} onChange={(event:ChangeEvent<HTMLSelectElement>)=>setBranchFilter(event.target.value)}><option value="active">الفرع الحالي</option>{session?.branchScope==='ALL'?<option value="all">كل الفروع</option>:null}{branches.map(branch=><option key={branch.id} value={String(branch.id)}>{branch.name}</option>)}</select></label>
   {tab==='sales'?<label className={styles.filterField}><span>الحالة</span><select value={statusFilter} onChange={(event:ChangeEvent<HTMLSelectElement>)=>setStatusFilter(event.target.value)}><option value="">كل الحالات</option><option value="COMPLETED">مكتملة</option><option value="CANCELLED">ملغاة</option></select></label>:null}
  </section>
  {tab==='sales'?sales.isError?<ErrorState title={statusCode(sales.error)===403?'ليس لديك صلاحية عرض المبيعات':'تعذر تحميل المبيعات'} description={apiMessage(sales.error)} onRetry={()=>void sales.refetch()}/>:<>
   <p className={styles.summary}>{sales.isPending?'جارٍ تحميل المبيعات…':'إجمالي الفواتير: '+(sales.data?.meta.total??0).toLocaleString('ar-EG')}</p>
   <DataTable columns={saleColumns} rows={sales.data?.data??[]} rowKey={row=>String(row.id)} loading={sales.isPending} empty={<EmptyState title="لا توجد فواتير بيع" description="لا توجد فواتير مطابقة للفلاتر الحالية."/>}/>
   {sales.data&&sales.data.meta.totalPages>1?<div className={styles.pagination}><Pagination page={sales.data.meta.page} totalPages={sales.data.meta.totalPages} onChange={setPage}/></div>:null}
  </>:returns.isError?<ErrorState title={statusCode(returns.error)===403?'ليس لديك صلاحية عرض المرتجعات':'تعذر تحميل المرتجعات'} description={apiMessage(returns.error)} onRetry={()=>void returns.refetch()}/>:<>
   <p className={styles.summary}>{returns.isPending?'جارٍ تحميل المرتجعات…':'إجمالي المرتجعات: '+(returns.data?.meta.total??0).toLocaleString('ar-EG')}</p>
   <DataTable columns={returnColumns} rows={returns.data?.data??[]} rowKey={row=>String(row.id)} loading={returns.isPending} empty={<EmptyState title="لا توجد مرتجعات بيع" description="لم يتم تسجيل مرتجعات ضمن الفلاتر الحالية."/>}/>
   {returns.data&&returns.data.meta.totalPages>1?<div className={styles.pagination}><Pagination page={returns.data.meta.page} totalPages={returns.data.meta.totalPages} onChange={setPage}/></div>:null}
  </>}
  <Dialog open={saleOpen} onOpenChange={setSaleOpen} title="إنشاء فاتورة بيع">
   <form className={styles.form} onSubmit={event=>{event.preventDefault();saleMutation.mutate()}}>
    <Field id="sale-invoice" label="رقم الفاتورة" value={invoiceNumber} onChange={(event:ChangeEvent<HTMLInputElement>)=>setInvoiceNumber(event.target.value)} required/>
    {saleItems.map((item,index)=><div className={styles.itemRow} key={index}><Select label="المنتج" value={item.productId} onChange={value=>setSaleItems(current=>current.map((entry,i)=>i===index?{...entry,productId:value}:entry))} options={productOptions} placeholder="اختر المنتج"/><Field id={'sale-quantity-'+index} label="الكمية" type="number" min="1" value={item.quantity} onChange={(event:ChangeEvent<HTMLInputElement>)=>setSaleItems(current=>current.map((entry,i)=>i===index?{...entry,quantity:event.target.value}:entry))}/><Button type="button" variant="danger" disabled={saleItems.length===1} onClick={()=>setSaleItems(current=>current.filter((_,i)=>i!==index))}>حذف</Button></div>)}
    <Button type="button" variant="secondary" onClick={()=>setSaleItems(current=>[...current,{productId:'',quantity:'1'}])}>إضافة صنف</Button>
    {products.isError?<p className={styles.error}>{apiMessage(products.error,'تعذر تحميل المنتجات.')}</p>:null}
    {saleMutation.isError?<p className={styles.error} role="alert">{apiMessage(saleMutation.error)}</p>:null}
    <Button type="submit" loading={saleMutation.isPending} disabled={saleMutation.isPending||products.isPending}>حفظ فاتورة البيع</Button>
   </form>
  </Dialog>
  <Dialog open={returnOpen} onOpenChange={setReturnOpen} title={'إنشاء مرتجع للفاتورة '+(selectedSale?.invoiceNumber??'')}>
   <form className={styles.form} onSubmit={event=>{event.preventDefault();returnMutation.mutate()}}>
    <Field id="return-number" label="رقم المرتجع" value={returnNumber} onChange={(event:ChangeEvent<HTMLInputElement>)=>setReturnNumber(event.target.value)} required/>
    {returnItems.map(item=><div className={styles.returnRow} key={item.salesItemId}><span>{item.name}<small>المتبقي للمرتجع: {item.remaining}</small></span><Field id={'return-quantity-'+item.salesItemId} label="الكمية" type="number" min="0" max={item.remaining} value={item.quantity} onChange={(event:ChangeEvent<HTMLInputElement>)=>setReturnItems(current=>current.map(entry=>entry.salesItemId===item.salesItemId?{...entry,quantity:event.target.value}:entry))} disabled={item.remaining===0}/></div>)}
    {saleReturnHistory.isError?<p className={styles.error}>{apiMessage(saleReturnHistory.error,'تعذر تحميل سجل المرتجعات السابقة.')}</p>:null}
    {returnMutation.isError?<p className={styles.error} role="alert">{apiMessage(returnMutation.error)}</p>:null}
    <Button type="submit" loading={returnMutation.isPending} disabled={returnMutation.isPending||saleReturnHistory.isPending}>تسجيل المرتجع</Button>
   </form>
  </Dialog>
 </>
}
