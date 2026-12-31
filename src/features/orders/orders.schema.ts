import {z} from 'zod'
const decimalSchema=z.union([z.string(),z.number()])
const dateSchema=z.string().datetime({offset:true})
export const orderStatuses=['PENDING','PREPARING','READY_FOR_DELIVERY','OUT_FOR_DELIVERY','CANCELLATION_REQUESTED','RETURNING','DELIVERED','CANCELLED'] as const
export const orderStatusSchema=z.enum(orderStatuses)
const branchSchema=z.object({id:z.number().int(),name:z.string()}).passthrough()
const customerSchema=z.object({id:z.number().int(),name:z.string(),phone:z.string().nullable()}).passthrough()
export const orderListItemSchema=z.object({id:z.number().int(),orderNumber:z.string(),status:orderStatusSchema,service:z.enum(['STANDARD','EXPRESS','SUPER_EXPRESS','SCHEDULED']),paymentStatus:z.enum(['PENDING','COLLECTED']),subtotal:decimalSchema,deliveryFee:decimalSchema,totalAmount:decimalSchema,recipientName:z.string(),recipientPhone:z.string(),placedAt:dateSchema,prepareByAt:dateSchema,branch:branchSchema,user:customerSchema,_count:z.object({items:z.number().int().nonnegative()})}).passthrough()
export const orderListSchema=z.object({data:z.array(orderListItemSchema),meta:z.object({total:z.number().int().nonnegative(),page:z.number().int().positive(),limit:z.number().int().positive(),totalPages:z.number().int().nonnegative()}).passthrough()}).passthrough()
const personSchema=z.object({id:z.number().int(),name:z.string(),phone:z.string().nullable().optional(),email:z.string().email().nullable().optional()}).passthrough()
const orderItemSchema=z.object({id:z.number().int(),productNameSnapshot:z.string(),quantity:z.number().int().positive(),unitPrice:decimalSchema,totalPrice:decimalSchema,product:z.object({id:z.number().int(),name:z.string(),barcode:z.string().nullable()}).passthrough()}).passthrough()
const orderEventSchema=z.object({id:z.number().int(),type:z.string(),fromValue:z.string().nullable(),toValue:z.string().nullable(),reason:z.string().nullable(),createdAt:dateSchema,actor:personSchema.nullable()}).passthrough()
const deliverySchema=z.object({id:z.number().int(),status:z.string(),pickedUpAt:dateSchema.nullable(),completedAt:dateSchema.nullable(),confirmedAt:dateSchema.nullable(),confirmationMethod:z.string().nullable(),cashCollectedAmount:decimalSchema.nullable(),cashCollectedAt:dateSchema.nullable(),failureReason:z.string().nullable(),failureNotes:z.string().nullable(),failedAt:dateSchema.nullable(),returnedAt:dateSchema.nullable(),trip:z.object({id:z.number().int(),status:z.string(),driver:personSchema}).passthrough().nullable()}).passthrough()
export const orderDetailSchema=z.object({id:z.number().int(),orderNumber:z.string(),status:orderStatusSchema,service:z.string(),paymentMethod:z.string(),paymentStatus:z.string(),subtotal:decimalSchema,deliveryFee:decimalSchema,discountAmount:decimalSchema,totalAmount:decimalSchema,recipientName:z.string(),recipientPhone:z.string(),addressSnapshot:z.unknown(),customerNotes:z.string().nullable(),placedAt:dateSchema,prepareFromAt:dateSchema,prepareByAt:dateSchema,preparingAt:dateSchema.nullable(),readyAt:dateSchema.nullable(),outForDeliveryAt:dateSchema.nullable(),deliveredAt:dateSchema.nullable(),branch:branchSchema,user:personSchema,preparedBy:personSchema.nullable(),items:z.array(orderItemSchema),delivery:deliverySchema.nullable(),events:z.array(orderEventSchema)}).passthrough()
export const orderMutationSchema=z.object({id:z.number().int(),status:orderStatusSchema}).passthrough()
export type OrderListItem=z.infer<typeof orderListItemSchema>
export type OrderDetail=z.infer<typeof orderDetailSchema>
export type OrderStatus=z.infer<typeof orderStatusSchema>
