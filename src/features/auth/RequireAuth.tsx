import {Navigate,Outlet,useLocation} from 'react-router-dom'
import {useAuth} from './useAuth'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
export function RequireAuth(){const {session,loading,error,refresh}=useAuth();const location=useLocation();if(loading)return <main role="status" dir="rtl">جارٍ التحقق من الجلسة…</main>;if(error&&!session)return <main dir="rtl"><ErrorState title="تعذر التحقق من حسابك" description={error} onRetry={()=>void refresh()}/></main>;if(!session)return <Navigate to="/login" replace state={{from:location}}/>;return <Outlet/>}
export function RequirePermission({permission}:{permission:string}){const {session}=useAuth();return session?.permissions.includes(permission)?<Outlet/>:<Navigate to="/forbidden" replace/>}
export function RequireAnyPermission({permissions}:{permissions:string[]}){const {session}=useAuth();return permissions.some(permission=>session?.permissions.includes(permission))?<Outlet/>:<Navigate to="/forbidden" replace/>}
export function RequireCompanyOwner(){const {session}=useAuth();return session?.role.name==='COMPANY_OWNER'?<Outlet/>:<Navigate to="/forbidden" replace/>}
