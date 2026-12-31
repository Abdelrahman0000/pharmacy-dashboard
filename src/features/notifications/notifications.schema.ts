import {z} from 'zod'

const dateSchema=z.string().datetime({offset:true})
export const notificationSchema=z.object({
 id:z.number().int(),
 title:z.string(),
 body:z.string(),
 type:z.string(),
 isRead:z.boolean(),
 orderId:z.number().int().nullable(),
 createdAt:dateSchema
}).passthrough()
export const notificationListSchema=z.object({
 data:z.array(notificationSchema),
 meta:z.object({page:z.number().int().positive(),limit:z.number().int().positive(),total:z.number().int().nonnegative(),totalPages:z.number().int().nonnegative(),unreadCount:z.number().int().nonnegative()}).passthrough()
}).passthrough()
export const unreadCountSchema=z.object({count:z.number().int().nonnegative()})
export type AppNotification=z.infer<typeof notificationSchema>
