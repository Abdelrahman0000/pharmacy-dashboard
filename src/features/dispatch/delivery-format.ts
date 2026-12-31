const deliveryLabels:Record<string,string>={WAITING_DRIVER:'بانتظار تعيين مندوب',ASSIGNED:'تم تعيين المندوب',PICKED_UP:'خرج مع المندوب',DELIVERED:'تم التسليم',FAILED:'فشل التسليم',RETURNED:'تمت إعادة الطلب',CANCELLED:'ملغي'}
const tripLabels:Record<string,string>={PLANNED:'مخططة',IN_PROGRESS:'قيد التنفيذ',RETURNING:'في طريق العودة',COMPLETED:'مكتملة',CANCELLED:'ملغاة'}
export function deliveryStatusLabel(status:string){return deliveryLabels[status]??status}
export function tripStatusLabel(status:string){return tripLabels[status]??status}
