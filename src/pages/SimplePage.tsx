import {PageHeader} from '../ui/PageHeader/PageHeader'
import {Unavailable} from '../ui/Unavailable/Unavailable'
export function SimplePage({title}:{title:string}){return <><PageHeader title={title}/><Unavailable title="المرحلة قيد التجهيز" reason="سيظهر هذا القسم عند تنفيذ المرحلة المخصصة له من خطة العمل."/></>}
