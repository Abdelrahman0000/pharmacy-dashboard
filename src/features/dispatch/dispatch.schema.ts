import {z} from 'zod'
const driverSchema=z.object({id:z.number().int().positive(),name:z.string(),phone:z.string().nullable()}).passthrough()
const tripStopSchema=z.object({id:z.number().int().positive(),orderId:z.number().int().positive(),stopOrder:z.number().int().positive(),status:z.string(),order:z.object({id:z.number().int().positive(),orderNumber:z.string(),recipientName:z.string(),recipientPhone:z.string()}).passthrough()}).passthrough()
export const eligibleDriversSchema=z.array(driverSchema)
export const createTripResponseSchema=z.object({id:z.number().int().positive(),branchId:z.number().int().positive(),driverId:z.number().int().positive(),status:z.enum(['PLANNED','IN_PROGRESS','RETURNING','COMPLETED','CANCELLED']),driver:driverSchema,deliveries:z.array(tripStopSchema)}).passthrough()
export type EligibleDriver=z.infer<typeof driverSchema>
export type CreatedTrip=z.infer<typeof createTripResponseSchema>
export type CreateTripInput={branchId:number;driverId:number;orderIds:number[]}
