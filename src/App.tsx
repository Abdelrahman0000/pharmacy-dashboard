import { lazy, Suspense } from 'react'
const Kit = import.meta.env.DEV ? lazy(() => import('./ui-kit/Kit')) : null
function App() {
  if (import.meta.env.DEV && window.location.pathname === '/__kit' && Kit) {
    return <Suspense fallback={<p>جارٍ تحميل مكتبة المكونات…</p>}><Kit /></Suspense>
  }
  return <main><h1>Pharmora — لوحة التشغيل</h1><p>نظام التصميم قيد التجهيز.</p></main>
}
export default App