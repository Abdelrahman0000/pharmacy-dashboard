import {api} from '../../app/api'
import {notificationListSchema,unreadCountSchema} from './notifications.schema'

export async function getNotifications(page:number,limit=8){
 const response=await api.get('/notifications',{params:{page,limit}})
 return notificationListSchema.parse(response.data)
}
export async function getUnreadNotificationCount(){
 const response=await api.get('/notifications/unread-count')
 return unreadCountSchema.parse(response.data)
}
export async function markNotificationRead(id:number){
 const response=await api.patch('/notifications/'+id+'/read')
 return response.data
}
export async function markAllNotificationsRead(){
 const response=await api.patch('/notifications/read-all')
 return response.data
}
