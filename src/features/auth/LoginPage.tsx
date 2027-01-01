import {useState} from 'react'
import {useForm} from 'react-hook-form'
import {zodResolver} from '@hookform/resolvers/zod'
import {z} from 'zod'
import {useLocation,useNavigate} from 'react-router-dom'
import {useAuth} from './useAuth'
import {Button} from '../../ui/Button/Button'
import {Field} from '../../ui/Field/Field'
import styles from './LoginPage.module.css'
const schema=z.object({email:z.string().email('أدخل بريدًا إلكترونيًا صحيحًا'),password:z.string().min(8,'كلمة المرور يجب ألا تقل عن 8 أحرف')})
type Values=z.infer<typeof schema>
export function LoginPage(){const {signIn}=useAuth();const navigate=useNavigate();const location=useLocation();const [error,setError]=useState('');const {register,handleSubmit,formState:{errors,isSubmitting}}=useForm<Values>({resolver:zodResolver(schema),mode:'onTouched',reValidateMode:'onChange'})
const submit=handleSubmit(async values=>{setError('');try{await signIn(values.email,values.password);const target=(location.state as {from?:{pathname?:string}}|null)?.from?.pathname||'/';navigate(target,{replace:true})}catch(reason){setError(reason instanceof Error?reason.message:'تعذر تسجيل الدخول')}})
return <main className={styles.page} dir="rtl"><section className={styles.panel}><div className={styles.brand}><img src="/pharmora-logo.svg" alt="Pharmora" /></div><h1>مرحبًا بعودتك</h1><p>سجّل الدخول إلى حساب الموظف أو الإدارة.</p><form onSubmit={submit} noValidate><Field id="email" label="البريد الإلكتروني" type="email" autoComplete="username" error={errors.email?.message} {...register('email')}/><Field id="password" label="كلمة المرور" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password')}/>{error?<div role="alert" className={styles.error}>{error}</div>:null}<Button type="submit" disabled={isSubmitting} loading={isSubmitting}>تسجيل الدخول</Button></form><small>الدخول مخصص لحسابات فريق العمل والإدارة فقط.</small></section></main>}
