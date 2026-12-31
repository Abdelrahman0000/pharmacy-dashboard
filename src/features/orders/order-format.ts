const statusLabels:Record<string,string>={PENDING:'جديد',PREPARING:'قيد التجهيز',READY_FOR_DELIVERY:'جاهز للتوصيل',OUT_FOR_DELIVERY:'خرج للتوصيل',CANCELLATION_REQUESTED:'طلب إلغاء',RETURNING:'مرتجع في الطريق',DELIVERED:'تم التسليم',CANCELLED:'ملغي'}
const serviceLabels:Record<string,string>={STANDARD:'عادي',EXPRESS:'سريع',SUPER_EXPRESS:'فائق السرعة',SCHEDULED:'مجدول'}
export function orderStatusLabel(status:string){return statusLabels[status]??status}
export function serviceLabel(service:string){return serviceLabels[service]??service}
export function formatMoney(value:string|number){const amount=Number(value);return Number.isFinite(amount)?new Intl.NumberFormat('ar-EG',{style:'currency',currency:'EGP',maximumFractionDigits:2}).format(amount):String(value)}
export function formatDate(value:string){const date=new Date(value);return Number.isNaN(date.getTime())?'—':new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeStyle:'short'}).format(date)}
