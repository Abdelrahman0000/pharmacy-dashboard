import {useEffect,useMemo,useState,type ChangeEvent,type FormEvent} from 'react'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {apiMessage} from '../../app/api'
import {useBranch} from '../../app/branch-context'
import {getBranches} from '../auth/branches.api'
import {useAuth} from '../auth/useAuth'
import {getProductCatalog} from '../branch-products/branch-products.api'
import {Button} from '../../ui/Button/Button'
import {DataTable,type Column} from '../../ui/DataTable/DataTable'
import {Dialog} from '../../ui/Dialog/Dialog'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {Field} from '../../ui/Field/Field'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {Pagination} from '../../ui/Pagination/Pagination'
import type {Purchase,Supplier} from './procurement.schema'
import {approvePurchase,cancelPurchase,createPurchase,createSupplier,deactivateSupplier,getPurchases,getSuppliers,updatePurchase,updateSupplier,type PurchaseItemPayload,type SupplierPayload} from './procurement.api'
import styles from './ProcurementPage.module.css'

type ItemDraft={productId:string;quantity:string;unitCost:string;batchNumber:string;expiryDate:string}
const emptyItem=():ItemDraft=>({productId:'',quantity:'1',unitCost:'',batchNumber:'',expiryDate:''})
const statusLabels:Record<string,string>={DRAFT:'مسودة',APPROVED:'معتمد'}
const money=(value:string|number)=>Number(value).toLocaleString('ar-EG',{style:'currency',currency:'EGP',maximumFractionDigits:2})
const date=(value:string)=>new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium'}).format(new Date(value))
function Status({status}:{status:string}){return <span className={styles.status+' '+styles[status.toLowerCase()]}>{statusLabels[status]??status}</span>}

export function ProcurementPage(){
 const {session}=useAuth()
 const {branchId:activeBranchId}=useBranch()
 const client=useQueryClient()
 const [branchFilter,setBranchFilter]=useState('active')
 const [statusFilter,setStatusFilter]=useState('')
 const [page,setPage]=useState(1)
 const [supplierOpen,setSupplierOpen]=useState(false)
 const [supplierDraft,setSupplierDraft]=useState<SupplierPayload>({name:'',phone:'',email:'',address:''})
 const [editingSupplier,setEditingSupplier]=useState<Supplier|null>(null)
 const [deleteSupplierId,setDeleteSupplierId]=useState<number|null>(null)
 const [purchaseOpen,setPurchaseOpen]=useState(false)
 const [editingPurchase,setEditingPurchase]=useState<Purchase|null>(null)
 const [purchaseDraft,setPurchaseDraft]=useState({supplierId:'',branchId:'',invoiceNumber:''})
 const [items,setItems]=useState<ItemDraft[]>([emptyItem()])
 const [selectedPurchase,setSelectedPurchase]=useState<Purchase|null>(null)
 const [confirmAction,setConfirmAction]=useState<'approve'|'cancel'|null>(null)
 const branchesQuery=useQuery({queryKey:['branches','all'],queryFn:getBranches,enabled:session?.branchScope==='ALL',retry:false})
 const branches=useMemo(()=>session?.branchScope==='ALL'?branchesQuery.data??[]:session?.branches??[],[session?.branchScope,session?.branches,branchesQuery.data])
 const suppliers=useQuery({queryKey:['suppliers'],queryFn:getSuppliers,enabled:Boolean(session?.permissions.includes('VIEW_SUPPLIERS')),retry:false})
 const purchasesBranch=branchFilter==='active'?activeBranchId:branchFilter==='all'?undefined:Number(branchFilter)
 const purchases=useQuery({queryKey:['purchases',{page,branchId:purchasesBranch,status:statusFilter}],queryFn:()=>getPurchases({page,limit:10,branchId:purchasesBranch,status:statusFilter||undefined}),enabled:Boolean(session?.permissions.includes('VIEW_PURCHASES'))&&(branchFilter!=='active'||activeBranchId!==undefined),retry:false})
 const products=useQuery({queryKey:['purchase-products'],queryFn:getProductCatalog,enabled:purchaseOpen,retry:false})
 const canManageSuppliers=session?.permissions.includes('MANAGE_SUPPLIERS')??false
 const canCreatePurchase=session?.permissions.includes('CREATE_PURCHASES')??false
 const canUpdatePurchase=session?.permissions.includes('UPDATE_PURCHASES')??false
 const canApprovePurchase=session?.permissions.includes('APPROVE_PURCHASES')??false
 const canCancelPurchase=session?.permissions.includes('CANCEL_PURCHASES')??false
 const supplierMutation=useMutation({mutationFn:()=>editingSupplier?updateSupplier(editingSupplier.id,supplierDraft):createSupplier(supplierDraft),onSuccess:async()=>{setSupplierOpen(false);setEditingSupplier(null);setSupplierDraft({name:'',phone:'',email:'',address:''});await client.invalidateQueries({queryKey:['suppliers']})}})
 const deleteSupplierMutation=useMutation({mutationFn:()=>deleteSupplierId===null?Promise.reject(new Error('اختر المورد')):deactivateSupplier(deleteSupplierId),onSuccess:async()=>{setDeleteSupplierId(null);await client.invalidateQueries({queryKey:['suppliers']})}})
 const purchaseMutation=useMutation({mutationFn:()=>{
  const payloadItems:PurchaseItemPayload[]=items.map(item=>({productId:Number(item.productId),quantity:Number(item.quantity),unitCost:Number(item.unitCost),batchNumber:item.batchNumber.trim(),expiryDate:item.expiryDate}))
  if(!purchaseDraft.supplierId||!purchaseDraft.branchId||!purchaseDraft.invoiceNumber.trim()||payloadItems.some(item=>!item.productId||!Number.isInteger(item.quantity)||item.quantity<1||!Number.isFinite(item.unitCost)||item.unitCost<=0||!item.batchNumber||!item.expiryDate))throw new Error('أكمل بيانات الفاتورة وجميع الأصناف بشكل صحيح')
  const payload={supplierId:Number(purchaseDraft.supplierId),branchId:Number(purchaseDraft.branchId),invoiceNumber:purchaseDraft.invoiceNumber.trim(),items:payloadItems}
  return editingPurchase?updatePurchase(editingPurchase.id,payload):createPurchase(payload)
 },onSuccess:async()=>{setPurchaseOpen(false);resetPurchase();await client.invalidateQueries({queryKey:['purchases']})}})
 const approveMutation=useMutation({mutationFn:()=>selectedPurchase?approvePurchase(selectedPurchase.id):Promise.reject(new Error('اختر فاتورة')),onSuccess:async()=>{setConfirmAction(null);setSelectedPurchase(null);await client.invalidateQueries({queryKey:['purchases']})}})
 const cancelMutation=useMutation({mutationFn:()=>selectedPurchase?cancelPurchase(selectedPurchase.id):Promise.reject(new Error('اختر فاتورة')),onSuccess:async()=>{setConfirmAction(null);setSelectedPurchase(null);await client.invalidateQueries({queryKey:['purchases']})}})
 useEffect(()=>{if(activeBranchId&&!purchaseDraft.branchId)setPurchaseDraft(value=>({...value,branchId:String(activeBranchId)}))},[activeBranchId,purchaseDraft.branchId])
 function resetPurchase(){setEditingPurchase(null);setPurchaseDraft({supplierId:'',branchId:activeBranchId?String(activeBranchId):'',invoiceNumber:''});setItems([emptyItem()]);purchaseMutation.reset()}
 function openNewPurchase(){resetPurchase();setPurchaseOpen(true)}
 function openEditPurchase(row:Purchase){setEditingPurchase(row);setPurchaseDraft({supplierId:String(row.supplier.id),branchId:String(row.branch.id),invoiceNumber:row.invoiceNumber});setItems(row.items.map(item=>({productId:String(item.product.id),quantity:String(item.quantity),unitCost:String(item.unitCost),batchNumber:item.batchNumber,expiryDate:new Date(item.expiryDate).toISOString().slice(0,10)})));setPurchaseOpen(true)}
 function submitSupplier(event:FormEvent<HTMLFormElement>){event.preventDefault();supplierMutation.mutate()}
 function submitPurchase(event:FormEvent<HTMLFormElement>){event.preventDefault();purchaseMutation.mutate()}
 function changeItem(index:number,key:keyof ItemDraft,value:string){setItems(current=>current.map((item,i)=>i===index?{...item,[key]:value}:item))}
 const supplierColumns:Column<Supplier>[]=[
  {key:'name',header:'المورد',render:row=>row.name},
  {key:'phone',header:'الهاتف',render:row=>row.phone},
  {key:'email',header:'البريد',render:row=>row.email??'—'},
  {key:'address',header:'العنوان',render:row=>row.address??'—'},
  {key:'actions',header:'الإجراءات',render:row=>canManageSuppliers?<div className={styles.actions}><Button variant="secondary" onClick={()=>{setEditingSupplier(row);setSupplierDraft({name:row.name,phone:row.phone,email:row.email??'',address:row.address??''});setSupplierOpen(true)}}>تعديل</Button><Button variant="danger" onClick={()=>setDeleteSupplierId(row.id)}>تعطيل</Button></div>:'—'}
 ]
 const purchaseColumns:Column<Purchase>[]=[
  {key:'invoice',header:'رقم الفاتورة',render:row=>row.invoiceNumber},
  {key:'supplier',header:'المورد',render:row=>row.supplier.name},
  {key:'branch',header:'الفرع',render:row=>row.branch.name},
  {key:'items',header:'الأصناف',render:row=>row.items.length.toLocaleString('ar-EG')},
  {key:'total',header:'الإجمالي',render:row=>money(row.totalAmount)},
  {key:'date',header:'التاريخ',render:row=>date(row.createdAt)},
  {key:'status',header:'الحالة',render:row=><Status status={row.status}/>},
  {key:'actions',header:'الإجراءات',render:row=><div className={styles.actions}>{row.status==='DRAFT'&&canUpdatePurchase?<Button variant="secondary" onClick={()=>openEditPurchase(row)}>تعديل</Button>:null}{row.status==='DRAFT'&&canApprovePurchase?<Button onClick={()=>{setSelectedPurchase(row);setConfirmAction('approve')}}>اعتماد</Button>:null}{row.status==='DRAFT'&&canCancelPurchase?<Button variant="danger" onClick={()=>{setSelectedPurchase(row);setConfirmAction('cancel')}}>إلغاء</Button>:null}</div>}
 ]
 return <div className={styles.page}>
  <PageHeader title="الموردون والمشتريات" description="إدارة بيانات الموردين وفواتير الشراء واعتمادها لتسجيل الدفعات في مخزون الفرع." actions={<div className={styles.headerActions}>{canManageSuppliers?<Button variant="secondary" onClick={()=>{setEditingSupplier(null);setSupplierDraft({name:'',phone:'',email:'',address:''});setSupplierOpen(true)}}>إضافة مورد</Button>:null}{canCreatePurchase?<Button onClick={openNewPurchase}>إنشاء فاتورة شراء</Button>:null}</div>}/>
  {session?.permissions.includes('VIEW_SUPPLIERS')?<section className={styles.section}><div className={styles.sectionHeader}><h2>الموردون</h2><span>{suppliers.data?.length??0} مورد نشط</span></div>{suppliers.isError?<ErrorState title="تعذر تحميل الموردين" description={apiMessage(suppliers.error)} onRetry={()=>void suppliers.refetch()}/>:<DataTable columns={supplierColumns} rows={suppliers.data??[]} rowKey={row=>String(row.id)} loading={suppliers.isPending} empty={<EmptyState title="لا يوجد موردون" description="أضف موردًا جديدًا لبدء تسجيل فواتير الشراء."/>}/>}</section>:null}
  {session?.permissions.includes('VIEW_PURCHASES')?<section className={styles.section}><div className={styles.sectionHeader}><h2>فواتير الشراء</h2><span>{purchases.data?.meta.total??0} فاتورة</span></div><div className={styles.filters}><label><span>الفرع</span><select value={branchFilter} onChange={(event:ChangeEvent<HTMLInputElement | HTMLSelectElement>)=>{setBranchFilter(event.target.value);setPage(1)}}><option value="active">الفرع الحالي</option>{session.branchScope==='ALL'?<option value="all">كل الفروع</option>:null}{branches.map(branch=><option key={branch.id} value={String(branch.id)}>{branch.name}</option>)}</select></label><label><span>الحالة</span><select value={statusFilter} onChange={(event:ChangeEvent<HTMLInputElement | HTMLSelectElement>)=>{setStatusFilter(event.target.value);setPage(1)}}><option value="">كل الحالات</option><option value="DRAFT">مسودة</option><option value="APPROVED">معتمد</option></select></label><Button variant="secondary" onClick={()=>void purchases.refetch()}>تحديث</Button></div>{purchases.isError?<ErrorState title="تعذر تحميل فواتير الشراء" description={apiMessage(purchases.error)} onRetry={()=>void purchases.refetch()}/>:<><DataTable columns={purchaseColumns} rows={purchases.data?.data??[]} rowKey={row=>String(row.id)} loading={purchases.isPending} empty={<EmptyState title="لا توجد فواتير شراء" description="لا توجد فواتير مطابقة للفلاتر الحالية."/>}/>{purchases.data&&purchases.data.meta.totalPages>1?<div className={styles.pagination}><Pagination page={purchases.data.meta.page} totalPages={purchases.data.meta.totalPages} onChange={setPage}/></div>:null}</>}</section>:null}
  <Dialog open={supplierOpen} onOpenChange={setSupplierOpen} title={editingSupplier?'تعديل بيانات المورد':'إضافة مورد جديد'}><form className={styles.form} onSubmit={submitSupplier}><Field id="supplier-name" label="اسم المورد" value={supplierDraft.name} onChange={(event:ChangeEvent<HTMLInputElement | HTMLSelectElement>)=>setSupplierDraft(value=>({...value,name:event.target.value}))} required/><Field id="supplier-phone" label="رقم الهاتف" value={supplierDraft.phone} onChange={(event:ChangeEvent<HTMLInputElement | HTMLSelectElement>)=>setSupplierDraft(value=>({...value,phone:event.target.value}))} required/><Field id="supplier-email" label="البريد الإلكتروني" type="email" value={supplierDraft.email??''} onChange={(event:ChangeEvent<HTMLInputElement | HTMLSelectElement>)=>setSupplierDraft(value=>({...value,email:event.target.value}))}/><Field id="supplier-address" label="العنوان" value={supplierDraft.address??''} onChange={(event:ChangeEvent<HTMLInputElement | HTMLSelectElement>)=>setSupplierDraft(value=>({...value,address:event.target.value}))}/>{supplierMutation.isError?<p className={styles.error}>{apiMessage(supplierMutation.error)}</p>:null}<div className={styles.actions}><Button type="submit" loading={supplierMutation.isPending}>حفظ</Button><Button type="button" variant="secondary" onClick={()=>setSupplierOpen(false)}>إلغاء</Button></div></form></Dialog>
  <Dialog open={deleteSupplierId!==null} onOpenChange={open=>{if(!open)setDeleteSupplierId(null)}} title="تعطيل المورد"><div className={styles.form}><p>سيتم إخفاء المورد من القوائم الجديدة مع الاحتفاظ بالفواتير السابقة.</p>{deleteSupplierMutation.isError?<p className={styles.error}>{apiMessage(deleteSupplierMutation.error)}</p>:null}<div className={styles.actions}><Button variant="danger" loading={deleteSupplierMutation.isPending} onClick={()=>deleteSupplierMutation.mutate()}>تأكيد التعطيل</Button><Button variant="secondary" onClick={()=>setDeleteSupplierId(null)}>رجوع</Button></div></div></Dialog>
  <Dialog open={purchaseOpen} onOpenChange={open=>{setPurchaseOpen(open);if(!open)resetPurchase()}} title={editingPurchase?'تعديل فاتورة شراء':'إنشاء فاتورة شراء'}><form className={styles.form} onSubmit={submitPurchase}><div className={styles.formGrid}><label><span>المورد</span><select required value={purchaseDraft.supplierId} onChange={(event:ChangeEvent<HTMLInputElement | HTMLSelectElement>)=>setPurchaseDraft(value=>({...value,supplierId:event.target.value}))}><option value="">اختر المورد</option>{(suppliers.data??[]).map(supplier=><option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}</select></label><label><span>الفرع</span><select required value={purchaseDraft.branchId} onChange={(event:ChangeEvent<HTMLInputElement | HTMLSelectElement>)=>setPurchaseDraft(value=>({...value,branchId:event.target.value}))}><option value="">اختر الفرع</option>{branches.map(branch=><option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label><Field id="purchase-invoice" label="رقم الفاتورة" value={purchaseDraft.invoiceNumber} onChange={(event:ChangeEvent<HTMLInputElement | HTMLSelectElement>)=>setPurchaseDraft(value=>({...value,invoiceNumber:event.target.value}))} required/></div><div className={styles.itemsHeader}><h3>أصناف الفاتورة</h3><Button type="button" variant="secondary" onClick={()=>setItems(current=>[...current,emptyItem()])}>إضافة صنف</Button></div>{items.map((item,index)=><div className={styles.itemRow} key={index}><label><span>المنتج</span><select required value={item.productId} onChange={(event:ChangeEvent<HTMLInputElement | HTMLSelectElement>)=>changeItem(index,'productId',event.target.value)}><option value="">اختر المنتج</option>{(products.data??[]).filter(product=>product.isActive).map(product=><option key={product.id} value={product.id}>{product.name}</option>)}</select></label><Field id={'purchase-quantity-'+index} label="الكمية" type="number" min="1" step="1" value={item.quantity} onChange={(event:ChangeEvent<HTMLInputElement | HTMLSelectElement>)=>changeItem(index,'quantity',event.target.value)} required/><Field id={'purchase-cost-'+index} label="تكلفة الوحدة" type="number" min="0.01" step="0.01" value={item.unitCost} onChange={(event:ChangeEvent<HTMLInputElement | HTMLSelectElement>)=>changeItem(index,'unitCost',event.target.value)} required/><Field id={'purchase-batch-'+index} label="رقم التشغيلة" value={item.batchNumber} onChange={(event:ChangeEvent<HTMLInputElement | HTMLSelectElement>)=>changeItem(index,'batchNumber',event.target.value)} required/><Field id={'purchase-expiry-'+index} label="تاريخ الصلاحية" type="date" value={item.expiryDate} onChange={(event:ChangeEvent<HTMLInputElement | HTMLSelectElement>)=>changeItem(index,'expiryDate',event.target.value)} required/>{items.length>1?<Button type="button" variant="danger" onClick={()=>setItems(current=>current.filter((_,i)=>i!==index))}>حذف الصنف</Button>:null}</div>)}{products.isError?<p className={styles.error}>تعذر تحميل كتالوج المنتجات: {apiMessage(products.error)}</p>:null}{purchaseMutation.isError?<p className={styles.error}>{apiMessage(purchaseMutation.error)}</p>:null}<div className={styles.actions}><Button type="submit" loading={purchaseMutation.isPending}>حفظ المسودة</Button><Button type="button" variant="secondary" onClick={()=>{setPurchaseOpen(false);resetPurchase()}}>إلغاء</Button></div></form></Dialog>
  <Dialog open={confirmAction!==null} onOpenChange={open=>{if(!open){setConfirmAction(null);setSelectedPurchase(null)}}} title={confirmAction==='approve'?'اعتماد فاتورة الشراء':'إلغاء فاتورة الشراء'}><div className={styles.form}><p>{confirmAction==='approve'?'سيتم تسجيل أصناف الفاتورة كدفعات وإضافتها إلى مخزون الفرع.':'سيتم إلغاء مسودة الفاتورة.'} لا يمكن التراجع عن هذه العملية.</p>{approveMutation.isError||cancelMutation.isError?<p className={styles.error}>{apiMessage(approveMutation.error??cancelMutation.error)}</p>:null}<div className={styles.actions}>{confirmAction==='approve'?<Button loading={approveMutation.isPending} onClick={()=>approveMutation.mutate()}>تأكيد الاعتماد</Button>:<Button variant="danger" loading={cancelMutation.isPending} onClick={()=>cancelMutation.mutate()}>تأكيد الإلغاء</Button>}<Button variant="secondary" onClick={()=>setConfirmAction(null)}>رجوع</Button></div></div></Dialog>
 </div>
}
