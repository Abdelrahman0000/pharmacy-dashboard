import { useState } from 'react'
import { Button } from '../ui/Button/Button'
import { Field } from '../ui/Field/Field'
import { StatusPill } from '../ui/StatusPill/StatusPill'
import { EmptyState } from '../ui/EmptyState/EmptyState'
import { ErrorState } from '../ui/ErrorState/ErrorState'
import { Unavailable } from '../ui/Unavailable/Unavailable'
import { Skeleton } from '../ui/Skeleton/Skeleton'
import { PageHeader } from '../ui/PageHeader/PageHeader'
import { FilterBar } from '../ui/FilterBar/FilterBar'
import { Pagination } from '../ui/Pagination/Pagination'
import { StageRail } from '../ui/StageRail/StageRail'
import { Timeline } from '../ui/Timeline/Timeline'
import { DataTable } from '../ui/DataTable/DataTable'
import { Dialog } from '../ui/Dialog/Dialog'
import { ConfirmDialog } from '../ui/ConfirmDialog/ConfirmDialog'
import { Select } from '../ui/Select/Select'
import { Toggle } from '../ui/Toggle/Toggle'
import { Checkbox } from '../ui/Checkbox/Checkbox'
import { Tooltip, TooltipProvider } from '../ui/Tooltip/Tooltip'
import { DropdownMenu, DropdownTrigger, DropdownContent, DropdownItem } from '../ui/DropdownMenu/DropdownMenu'
import { Tabs, TabList, Tab, TabPanel } from '../ui/Tabs/Tabs'
import { IconButton } from '../ui/IconButton/IconButton'
import { SidePanel } from '../ui/SidePanel/SidePanel'
import { Toast, ToastProvider, ToastViewport } from '../ui/Toast/Toast'
import styles from './Kit.module.css'
type Row = { id: string; item: string; quantity: string; status: string }
const rows: Row[] = [{ id: 'D-1001', item: 'طلب صرف تجريبي', quantity: '12', status: 'PENDING' }, { id: 'D-1002', item: 'طلب توريد تجريبي', quantity: '4', status: 'PREPARING' }]
const columns = [{ key: 'id', header: 'الرقم', render: (row: Row) => <span className="tabular">{row.id}</span> }, { key: 'item', header: 'الوصف', render: (row: Row) => row.item }, { key: 'quantity', header: 'الكمية', render: (row: Row) => <span className="tabular">{row.quantity}</span> }, { key: 'status', header: 'الحالة', render: (row: Row) => <StatusPill status={row.status} /> }]
export default function Kit() {
  const [dialog, setDialog] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [panel, setPanel] = useState(false)
  const [page, setPage] = useState(1)
  const [filter, setFilter] = useState('')
  const [enabled, setEnabled] = useState(true)
  const [checked, setChecked] = useState(false)
  const [toast, setToast] = useState(false)
  return <ToastProvider swipeDirection="left"><TooltipProvider><main className={styles.page}>
    <PageHeader title="مكتبة مكونات Pharmora" description="معاينة حالات ومكونات نظام التصميم — بيانات العرض تجريبية ومخصصة لهذه الصفحة فقط." actions={<Button onClick={() => setToast(true)}>عرض إشعار</Button>} />
    <section className={styles.section}><h2>الأزرار والحالات</h2><div className={styles.row}><Button>إجراء رئيسي</Button><Button variant="secondary">إجراء ثانوي</Button><Button variant="ghost">إجراء هادئ</Button><Button variant="danger">إجراء هدّام</Button><Button loading>جارٍ التنفيذ</Button><IconButton label="إجراء إضافي">⋯</IconButton><Tooltip label="معلومة مساعدة"><Button variant="secondary">مرّر المؤشر</Button></Tooltip></div><div className={styles.row}>{['PENDING','PREPARING','READY_FOR_DELIVERY','OUT_FOR_DELIVERY','DELIVERED','RETURNING','CANCELLED'].map(status => <StatusPill key={status} status={status} />)}</div></section>
    <section className={styles.section}><h2>الحقول والتصفية</h2><FilterBar><Field id="kit-search" label="بحث" placeholder="اكتب للبحث" /><Select label="الحالة" value={filter} onChange={setFilter} placeholder="كل الحالات" options={[{value:'PENDING',label:'جديد'},{value:'PREPARING',label:'قيد التجهيز'}]} /><Toggle label="تفعيل الخيار" checked={enabled} onChange={setEnabled} /><Checkbox id="kit-checkbox" label="اختيار عنصر" checked={checked} onChange={setChecked} /></FilterBar><div className={styles.row}><DropdownMenu><DropdownTrigger><Button variant="secondary">قائمة إجراءات</Button></DropdownTrigger><DropdownContent><DropdownItem onSelect={() => setPanel(true)}>فتح التفاصيل</DropdownItem><DropdownItem onSelect={() => setConfirm(true)}>تأكيد إجراء</DropdownItem></DropdownContent></DropdownMenu><Button variant="secondary" onClick={() => setDialog(true)}>فتح حوار</Button><Button variant="secondary" onClick={() => setPanel(true)}>فتح لوحة جانبية</Button></div></section>
    <section className={styles.section}><h2>الجدول والترقيم</h2><DataTable columns={columns} rows={rows} rowKey={row => row.id} /><Pagination page={page} totalPages={4} onChange={setPage} /></section>
    <section className={styles.section}><h2>المراحل وسجل الأحداث</h2><StageRail status="READY_FOR_DELIVERY" /><Timeline events={[{id:'1',title:'تم إنشاء الطلب',actor:'موظف تجريبي',at:'10:20 ص'},{id:'2',title:'بدأ التجهيز',actor:'موظف تجريبي',at:'10:35 ص'}]} /></section>
    <section className={styles.section}><h2>حالات العرض</h2><div className={styles.states}><div><h3>تحميل</h3><Skeleton rows={3} /></div><EmptyState title="لا توجد نتائج" description="لا توجد عناصر مطابقة. غيّر عوامل التصفية لعرض نتائج أخرى." /><ErrorState description="تعذر الاتصال بخادم التطوير." onRetry={() => setToast(true)} /><Unavailable title="تقارير المبيعات" reason="لا توجد واجهة API معتمدة لهذا التقرير في الإصدار الحالي." /></div></section>
    <section className={styles.section}><h2>التبويبات</h2><Tabs defaultValue="first"><TabList><Tab value="first">التفاصيل</Tab><Tab value="second">السجل</Tab></TabList><TabPanel value="first">محتوى التفاصيل</TabPanel><TabPanel value="second">محتوى السجل</TabPanel></Tabs></section>
    <Dialog open={dialog} onOpenChange={setDialog} title="حوار توضيحي"><p>هذا نموذج لحوار يعرض محتوى وإجراءً واضحًا.</p><Button onClick={() => setDialog(false)}>إغلاق الحوار</Button></Dialog>
    <ConfirmDialog open={confirm} onOpenChange={setConfirm} title="تأكيد الإجراء" description="هل تريد تنفيذ الإجراء المعروض؟" confirmLabel="تأكيد الإجراء" onConfirm={() => setConfirm(false)} />
    {panel ? <SidePanel title="تفاصيل العنصر" onClose={() => setPanel(false)}><p>محتوى اللوحة الجانبية.</p></SidePanel> : null}
    {toast ? <Toast title="تم تنفيذ الإجراء" description="هذا إشعار توضيحي من مكتبة المكونات." /> : null}<ToastViewport />
  </main></TooltipProvider></ToastProvider>
}