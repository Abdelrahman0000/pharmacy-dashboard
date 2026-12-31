import {lazy,Suspense} from 'react'
import {Navigate,Route,Routes} from 'react-router-dom'
import {RequireAuth,RequirePermission} from '../features/auth/RequireAuth'
import {LoginPage} from '../features/auth/LoginPage'
import {AppShell} from './AppShell'
import {HomePage} from '../pages/HomePage'
import {SimplePage} from '../pages/SimplePage'
import {ForbiddenPage,NotFoundPage,UnavailablePage} from '../pages/StatusPages'
const Kit=import.meta.env.DEV?lazy(()=>import('../ui-kit/Kit')):null
export default function App(){return <Routes><Route path="/login" element={<LoginPage/>}/><Route path="/forbidden" element={<ForbiddenPage/>}/><Route path="/unavailable" element={<UnavailablePage/>}/><Route element={<RequireAuth/>}><Route element={<AppShell/>}><Route index element={<HomePage/>}/><Route element={<RequirePermission permission="VIEW_ORDERS"/>}><Route path="orders" element={<SimplePage title="الطلبات"/>}/></Route><Route path="delivery" element={<SimplePage title="التوصيل"/>}/><Route path="inventory" element={<SimplePage title="المخزون"/>}/></Route></Route>{import.meta.env.DEV&&Kit?<Route path="/__kit" element={<Suspense fallback={<p>جارٍ التحميل…</p>}><Kit/></Suspense>}/>:null}<Route path="*" element={<NotFoundPage/>}/><Route path="/" element={<Navigate to="/" replace/>}/></Routes>}
