import {useAuth} from '../features/auth/AuthProvider'
import {PageHeader} from '../ui/PageHeader/PageHeader'
import styles from './HomePage.module.css'
export function HomePage(){const {session}=useAuth();return <><PageHeader title="الرئيسية" description="مساحة العمل اليومية في Pharmora."/><section className={styles.panel}><h2>أهلًا، {session?.user.name}</h2><p>تم تسجيل الدخول والتحقق من صلاحيات الحساب بنجاح.</p><div><span>الدور الوظيفي</span><strong>{session?.role.name}</strong></div><div><span>المسمى الوظيفي</span><strong>{session?.jobTitle?.name||'غير محدد'}</strong></div><div><span>نطاق الفروع</span><strong>{session?.branchScope==='ALL'?'جميع الفروع':'الفروع المخصصة'}</strong></div></section></>}
