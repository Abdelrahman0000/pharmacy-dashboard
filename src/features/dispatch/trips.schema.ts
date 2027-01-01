import {z} from 'zod'
const stopSchema=z.object({
 id:z.number().int().positive(),
 orderId:z.number().int().positive(),
 stopOrder:z.number().int().positive().nullable(),
 status:z.string(),
 order:z.object({
  id:z.number().int().positive(),
  orderNumber:z.string(),
  status:z.string(),
  recipientName:z.string(),
  recipientPhone:z.string(),
  addressSnapshot:z.unknown(),
  totalAmount:z.union([z.string(),z.number()]),
  paymentMethod:z.string()
 }).passthrough()
}).passthrough()
export const deliveryTripSchema=z.object({
 id:z.number().int().positive(),
 branchId:z.number().int().positive(),
 status:z.enum(['PLANNED','IN_PROGRESS','RETURNING','COMPLETED','CANCELLED']),
 createdAt:z.string().datetime({offset:true}),
 startedAt:z.string().datetime({offset:true}).nullable(),
 completedAt:z.string().datetime({offset:true}).nullable(),
 branch:z.object({id:z.number().int(),name:z.string()}),
 driver:z.object({id:z.number().int(),name:z.string(),phone:z.string().nullable()}),
 deliveries:z.array(stopSchema)
}).passthrough()
export const deliveryTripListSchema=z.array(deliveryTripSchema)
export type DeliveryTrip=z.infer<typeof deliveryTripSchema>
