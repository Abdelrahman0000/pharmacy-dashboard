import {Link} from 'react-router-dom'
import styles from './StatusPages.module.css'
function Page({title,message,href,label}:{title:string;message:string;href:string;label:string}){return <main className={styles.page} dir="rtl"><section><h1>{title}</h1><p>{message}</p><Link to={href}>{label}</Link></section></main>}
export function ForbiddenPage(){return <Page title="غير مسموح بالدخول" message="لا يمتلك حسابك الصلاحية اللازمة لعرض هذه الصفحة." href="/" label="العودة للرئيسية"/>}
export function NotFoundPage(){return <Page title="الصفحة غير موجودة" message="الرابط الذي فتحته غير صحيح أو لم تعد الصفحة متاحة." href="/" label="العودة للرئيسية"/>}
export function UnavailablePage(){return <Page title="الخدمة غير متاحة" message="تعذر الوصول إلى الخدمة حاليًا. حاول مرة أخرى لاحقًا." href="/login" label="العودة لتسجيل الدخول"/>}
