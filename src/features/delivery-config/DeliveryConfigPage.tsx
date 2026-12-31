import {useMemo,useState,type ChangeEvent,type FormEvent} from 'react'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {apiMessage} from '../../app/api'
import {Button} from '../../ui/Button/Button'
import {DataTable,type Column} from '../../ui/DataTable/DataTable'
import {Dialog} from '../../ui/Dialog/Dialog'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {Field} from '../../ui/Field/Field'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {Select} from '../../ui/Select/Select'
import {getCatalogBranches} from '../catalog/catalog.api'
import {createDeliveryRate,createDeliveryZone,getDeliveryRates,getDeliveryZones,setDeliveryZoneActive,updateDeliveryRate,updateDeliveryZone,type RatePayload,type ZonePayload} from './delivery-config.api'
import type {DeliveryRate,DeliveryZone} from './delivery.schema'
import styles from './DeliveryConfigPage.module.css'

type Tab='zones'|'rates'
const emptyZone=():ZonePayload=>({governorate:'',city:'',name:''})
const emptyRate=():RatePayload=>({branchId:0,zoneId:0,service:'STANDARD',fee:0,minMinutes:undefined,maxMinutes:undefined})
function Active({value}:{value:boolean}){return <span className={value?styles.active:styles.inactive}>{value?'نشط':'متوقف'}</span>}

export function DeliveryConfigPage(){
 const client=useQueryClient()
 const [tab,setTab]=useState<Tab>('zones')
 const [zoneOpen,setZoneOpen]=useState(false)
 const [rateOpen,setRateOpen]=useState(false)
 const [editingZone,setEditingZone]=useState<DeliveryZone|null>(null)
 const [editingRate,setEditingRate]=useState<DeliveryRate|null>(null)
 const [zoneDraft,setZoneDraft]=useState<ZonePayload>(emptyZone())
 const [rateDraft,setRateDraft]=useState<RatePayload>(emptyRate())
 const zones=useQuery({queryKey:['delivery-zones','all'],queryFn:()=>getDeliveryZones(),retry:false})
 const rates=useQuery({queryKey:['delivery-rates'],queryFn:getDeliveryRates,retry:false})
 const branches=useQuery({queryKey:['catalog-branches'],queryFn:getCatalogBranches,retry:false})
 const activeZones=useMemo(()=>zones.data?.filter(zone=>zone.isActive)??[],[zones.data])
 const activeBranches=useMemo(()=>branches.data?.filter(branch=>branch.isActive)??[],[branches.data])
 const refresh=async()=>{await Promise.all([client.invalidateQueries({queryKey:['delivery-zones']}),client.invalidateQueries({queryKey:['delivery-rates']}),client.invalidateQueries({queryKey:['catalog-branches']}),client.invalidateQueries({queryKey:['branches']})])}
 const zoneMutation=useMutation({mutationFn:()=>editingZone?updateDeliveryZone(editingZone.id,zoneDraft):createDeliveryZone(zoneDraft),onSuccess:async()=>{setZoneOpen(false);setEditingZone(null);setZoneDraft(emptyZone());await refresh()}})
 const zoneStatus=useMutation({mutationFn:({id,active}:{id:number;active:boolean})=>setDeliveryZoneActive(id,active),onSuccess:refresh})
 const rateMutation=useMutation({mutationFn:()=>editingRate?updateDeliveryRate(editingRate.id,{fee:rateDraft.fee,minMinutes:rateDraft.minMinutes,maxMinutes:rateDraft.maxMinutes}):createDeliveryRate(rateDraft),onSuccess:async()=>{setRateOpen(false);setEditingRate(null);setRateDraft(emptyRate());await refresh()}})
 const rateStatus=useMutation({mutationFn:({id,isActive}:{id:number;isActive:boolean})=>updateDeliveryRate(id,{isActive}),onSuccess:refresh})
 const zoneColumns:Column<DeliveryZone>[]=[
  {key:'name',header:'المنطقة',render:row=>row.name},
  {key:'city',header:'المدينة',render:row=>row.city},
  {key:'governorate',header:'المحافظة',render:row=>row.governorate},
  {key:'status',header:'الحالة',render:row=><Active value={row.isActive}/>},
  {key:'actions',header:'الإجراءات',render:row=><div className={styles.actions}><Button variant="secondary" onClick={()=>{setEditingZone(row);setZoneDraft({name:row.name,city:row.city,governorate:row.governorate});setZoneOpen(true)}}>تعديل</Button><Button variant={row.isActive?'danger':'secondary'} onClick={()=>zoneStatus.mutate({id:row.id,active:!row.isActive})} disabled={zoneStatus.isPending}>{row.isActive?'تعطيل':'تفعيل'}</Button></div>}
 ]
 const rateColumns:Column<DeliveryRate>[]=[
  {key:'branch',header:'الفرع',render:row=>row.branch.name},
  {key:'zone',header:'المنطقة',render:row=>row.zone.governorate+' · '+row.zone.city+' · '+row.zone.name},
  {key:'service',header:'الخدمة',render:row=>row.service==='STANDARD'?'عادي':'سريع'},
  {key:'fee',header:'رسوم التوصيل',render:row=>Number(row.fee).toLocaleString('ar-EG',{style:'currency',currency:'EGP'})},
  {key:'minutes',header:'الوقت المتوقع',render:row=>(row.minMinutes??'—')+' – '+(row.maxMinutes??'—')+' دقيقة'},
  {key:'status',header:'الحالة',render:row=><Active value={row.isActive}/>},
  {key:'actions',header:'الإجراءات',render:row=><div className={styles.actions}><Button variant="secondary" onClick={()=>{setEditingRate(row);setRateDraft({branchId:row.branchId,zoneId:row.zoneId,service:row.service,fee:Number(row.fee),minMinutes:row.minMinutes??undefined,maxMinutes:row.maxMinutes??undefined});setRateOpen(true)}}>تعديل</Button><Button variant={row.isActive?'danger':'secondary'} onClick={()=>rateStatus.mutate({id:row.id,isActive:!row.isActive})} disabled={rateStatus.isPending}>{row.isActive?'تعطيل':'تفعيل'}</Button></div>}
 ]
 function submitZone(event:FormEvent<HTMLFormElement>){event.preventDefault();zoneMutation.mutate()}
 function submitRate(event:FormEvent<HTMLFormElement>){event.preventDefault();if(!rateDraft.branchId||!rateDraft.zoneId){return}rateMutation.mutate()}
 const error=tab==='zones'?zones.error:rates.error
 const isError=tab==='zones'?zones.isError:rates.isError
 const loading=tab==='zones'?zones.isPending:rates.isPending
 return <>
  <PageHeader title="مناطق وأسعار التوصيل" description="إدارة مناطق التغطية وأسعار الخدمات وأزمنة التوصيل لكل فرع." actions={<Button onClick={()=>{if(tab==='zones'){setEditingZone(null);setZoneDraft(emptyZone());setZoneOpen(true)}else{setEditingRate(null);setRateDraft({...emptyRate(),branchId:activeBranches[0]?.id??0,zoneId:activeZones[0]?.id??0});setRateOpen(true)}}}>إضافة {tab==='zones'?'منطقة':'سعر توصيل'}</Button>}/>
  <div className={styles.tabs}><Button variant={tab==='zones'?'primary':'secondary'} onClick={()=>setTab('zones')}>مناطق التوصيل</Button><Button variant={tab==='rates'?'primary':'secondary'} onClick={()=>setTab('rates')}>أسعار الفروع</Button></div>
  {isError?<ErrorState title="تعذر تحميل بيانات التوصيل" description={apiMessage(error)} onRetry={()=>void refresh()}/>:tab==='zones'?<DataTable columns={zoneColumns} rows={zones.data??[]} rowKey={row=>String(row.id)} loading={loading} empty={<EmptyState title="لا توجد مناطق توصيل" description="أضف مناطق التغطية المستخدمة في عناوين العملاء."/>}/>:<DataTable columns={rateColumns} rows={rates.data??[]} rowKey={row=>String(row.id)} loading={loading} empty={<EmptyState title="لا توجد أسعار توصيل" description="أضف سعرًا لكل تركيبة فرع ومنطقة وخدمة."/>}/>}
  <Dialog open={zoneOpen} onOpenChange={setZoneOpen} title={editingZone?'تعديل منطقة':'إضافة منطقة توصيل'}>
   <form className={styles.form} onSubmit={submitZone}>
    <Field id="zone-governorate" label="المحافظة" value={zoneDraft.governorate} onChange={(event:ChangeEvent<HTMLInputElement>)=>setZoneDraft(value=>({...value,governorate:event.target.value}))} required/>
    <Field id="zone-city" label="المدينة" value={zoneDraft.city} onChange={(event:ChangeEvent<HTMLInputElement>)=>setZoneDraft(value=>({...value,city:event.target.value}))} required/>
    <Field id="zone-name" label="اسم المنطقة" value={zoneDraft.name} onChange={(event:ChangeEvent<HTMLInputElement>)=>setZoneDraft(value=>({...value,name:event.target.value}))} required/>
    {zoneMutation.isError?<p className={styles.error}>{apiMessage(zoneMutation.error)}</p>:null}
    <Button type="submit" loading={zoneMutation.isPending}>حفظ المنطقة</Button>
   </form>
  </Dialog>
  <Dialog open={rateOpen} onOpenChange={setRateOpen} title={editingRate?'تعديل سعر التوصيل':'إضافة سعر توصيل'}>
   <form className={styles.form} onSubmit={submitRate}>
    <Select label="الفرع" value={rateDraft.branchId?String(rateDraft.branchId):''} onChange={value=>setRateDraft(current=>({...current,branchId:Number(value)}))} options={activeBranches.map(branch=>({value:String(branch.id),label:branch.name}))} placeholder="اختر الفرع"/>
    <Select label="منطقة التوصيل" value={rateDraft.zoneId?String(rateDraft.zoneId):''} onChange={value=>setRateDraft(current=>({...current,zoneId:Number(value)}))} options={activeZones.map(zone=>({value:String(zone.id),label:zone.governorate+' · '+zone.city+' · '+zone.name}))} placeholder="اختر المنطقة"/>
    <Select label="نوع الخدمة" value={rateDraft.service} onChange={value=>setRateDraft(current=>({...current,service:value as 'STANDARD'|'EXPRESS'}))} options={[{value:'STANDARD',label:'عادي'},{value:'EXPRESS',label:'سريع'}]}/>
    <Field id="rate-fee" label="رسوم التوصيل بالجنيه" type="number" min="0" step="0.01" value={String(rateDraft.fee)} onChange={(event:ChangeEvent<HTMLInputElement>)=>setRateDraft(current=>({...current,fee:Number(event.target.value)}))} required/>
    <div className={styles.formGrid}><Field id="rate-min" label="أقل مدة بالدقائق" type="number" min="1" value={rateDraft.minMinutes===undefined?'':String(rateDraft.minMinutes)} onChange={(event:ChangeEvent<HTMLInputElement>)=>setRateDraft(current=>({...current,minMinutes:event.target.value?Number(event.target.value):undefined}))}/><Field id="rate-max" label="أقصى مدة بالدقائق" type="number" min="1" value={rateDraft.maxMinutes===undefined?'':String(rateDraft.maxMinutes)} onChange={(event:ChangeEvent<HTMLInputElement>)=>setRateDraft(current=>({...current,maxMinutes:event.target.value?Number(event.target.value):undefined}))}/></div>
    {rateMutation.isError?<p className={styles.error}>{apiMessage(rateMutation.error)}</p>:null}
    <Button type="submit" loading={rateMutation.isPending} disabled={!rateDraft.branchId||!rateDraft.zoneId}>حفظ السعر</Button>
   </form>
  </Dialog>
  {branches.isError?<p className={styles.error}>{apiMessage(branches.error,'تعذر تحميل الفروع.')}</p>:null}
 </>
}
