import {z} from 'zod'
const driverSchema=z.object({id:z.number().int().positive(),name:z.string().min(1),phone:z.string().nullable()}).strict()
export const eligibleDriversSchema=z.array(driverSchema)
export const tripSchema=z.object({id:z.number().int().positive(),branchId:z.number().int().positive(),driverId:z.number().int().positive(),status:z.enum(['PLANNED','IN_PROGRESS','RETURNING','COMPLETED']),driver:driverSchema,deliveries:z.array(z.object({id:z.number().int().positive(),orderId:z.number().int().positive(),stopOrder:z.number().int().positive()}).passthrough())}).passthrough()
export type EligibleDriver=z.infer<typeof driverSchema>
