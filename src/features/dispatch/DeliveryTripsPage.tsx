import {useQuery} from '@tanstack/react-query'
import {Link} from 'react-router-dom'
import {useBranch} from '../../app/branch-context'
import {useAuth} from '../auth/useAuth'
import {apiMessage} from '../../app/api'
import {compactReference} from '../../app/reference-format'
import {formatPhone} from '../../app/phone-format'
import {getDeliveryTrips} from './trips.api'
import type {DeliveryTrip} from './trips.schema'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {DataTable,type Column} from '../../ui/DataTable/DataTable'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import {Button} from '../../ui/Button/Button'
const statuses:Record<string,string>={PLANNED:'مخططة',IN_PROGRESS:'جارية',RETURNING:'عودة للفرع',COMPLETED:'مكتملة',CANCELLED:'ملغاة'}
function date(value:string){return new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value))}
export function DeliveryTripsPage(){
 const {branchId}=useBranch()
 const {session}=useAuth()
 const tripBranchId=session?.role.name==='COMPANY_OWNER'?undefined:branchId
 const trips=useQuery({queryKey:['delivery','trips',tripBranchId],queryFn:()=>getDeliveryTrips(tripBranchId),enabled:session?.role.name==='COMPANY_OWNER'||branchId!==undefined,retry:false})
 const columns:Column<DeliveryTrip>[]=[
  {key:'trip',header:'رقم الرحلة',render:row=><Link to={'/delivery/trips/'+row.id}># {row.id}</Link>},
  {key:'branch',header:'الفرع',render:row=>row.branch.name},
  {key:'driver',header:'المندوب',render:row=><span>{row.driver.name}<small>{row.driver.phone?<bdi dir="ltr">{formatPhone(row.driver.phone)}</bdi>:'—'}</small></span>},
  {key:'stops',header:'الطلبات',render:row=>row.deliveries.length.toLocaleString('ar-EG')},
  {key:'status',header:'الحالة',render:row=>statuses[row.status]??row.status},
  {key:'created',header:'تاريخ الإنشاء',render:row=>date(row.createdAt)},
  {key:'orders',header:'أرقام الطلبات',render:row=><span>{row.deliveries.map(stop=><bdi key={stop.id} dir="ltr" title={stop.order.orderNumber}>{compactReference(stop.order.orderNumber)}</bdi>).reduce((items,item)=>items.length?[...items,'، ',item]:[item],[] as React.ReactNode[])||'—'}</span>}
 ]
 return <>
  <PageHeader title="سجل رحلات التوصيل" description="متابعة الرحلات المسندة والجارية والمكتملة، مع المندوب والطلبات التابعة لكل رحلة." actions={<Button variant="secondary" onClick={()=>void trips.refetch()}>تحديث البيانات</Button>}/>
  {session?.role.name!=='COMPANY_OWNER'&&branchId===undefined?<EmptyState title="اختر فرعًا أولًا" description="حدد الفرع من الشريط العلوي لعرض سجل الرحلات."/>:trips.isError?<ErrorState title="تعذر تحميل سجل الرحلات" description={apiMessage(trips.error)} onRetry={()=>void trips.refetch()}/>:<DataTable columns={columns} rows={trips.data??[]} rowKey={row=>String(row.id)} loading={trips.isPending} empty={<EmptyState title="لا توجد رحلات" description="ستظهر هنا الرحلات التي تم إنشاؤها لهذا الفرع."/>}/>}
 </>
}
