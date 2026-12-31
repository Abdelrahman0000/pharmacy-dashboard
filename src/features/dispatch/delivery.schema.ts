import {z} from 'zod'
const dateSchema=z.string().datetime({offset:true})
const messageSchema=z.object({message:z.string()}).passthrough()
export const deliveryFailureReasons=['CUSTOMER_ABSENT','CUSTOMER_REFUSED','ADDRESS_UNREACHABLE','CONTACT_FAILED','OTHER'] as const
export const startTripResponseSchema=z.object({id:z.number().int().positive(),status:z.enum(['IN_PROGRESS','RETURNING','COMPLETED','CANCELLED'])}).passthrough()
export const returnTripResponseSchema=z.object({message:z.string(),trip:z.object({id:z.number().int().positive(),status:z.literal('RETURNING')}).passthrough()}).passthrough()
export const completeTripResponseSchema=z.object({message:z.string(),tripId:z.number().int().positive(),status:z.literal('COMPLETED'),completedAt:dateSchema}).passthrough()
export const confirmDeliveryResponseSchema=z.object({invalidOtp:z.literal(false),message:z.string(),orderId:z.number().int().positive(),saleId:z.number().int().positive(),invoiceNumber:z.string(),deliveredAt:dateSchema}).passthrough()
export const failDeliveryResponseSchema=z.object({message:z.string(),order:z.object({id:z.number().int().positive(),status:z.literal('RETURNING')}).passthrough()}).passthrough()
export const resendOtpResponseSchema=z.object({orderId:z.number().int().positive(),orderNumber:z.string(),resentAt:dateSchema}).passthrough()
export const collectCashResponseSchema=z.object({message:z.string(),amount:z.union([z.string(),z.number()]),collectedAt:dateSchema,orderId:z.number().int().positive(),paymentStatus:z.literal('COLLECTED')}).passthrough()
export const driverMessageSchema=messageSchema
export type DeliveryFailureReason=typeof deliveryFailureReasons[number]
