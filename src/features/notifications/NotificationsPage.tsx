import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {NotificationsCenter} from './NotificationsCenter'

export function NotificationsPage(){
 return <><PageHeader title="الإشعارات" description="راجع التنبيهات الواردة إلى حسابك." actions={<NotificationsCenter/>}/><section aria-label="مركز الإشعارات"><p>اضغط على زر الإشعارات لعرض التنبيهات وفتح العناصر المرتبطة بها.</p></section></>
}
