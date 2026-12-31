import {z} from 'zod'

export const deliveryZoneListSchema=z.array(z.object({id:z.number().int(),governorate:z.string(),city:z.string(),name:z.string(),isActive:z.boolean()}).passthrough())
export const deliveryRateListSchema=z.array(z.object({
 id:z.number().int(),branchId:z.number().int(),zoneId:z.number().int(),service:z.enum(['STANDARD','EXPRESS']),fee:z.union([z.string(),z.number()]),minMinutes:z.number().int().nullable(),maxMinutes:z.number().int().nullable(),isActive:z.boolean(),
 branch:z.object({id:z.number().int(),name:z.string()}).passthrough(),
 zone:z.object({id:z.number().int(),governorate:z.string(),city:z.string(),name:z.string()}).passthrough()
}).passthrough())
export type DeliveryZone=z.infer<typeof deliveryZoneListSchema>[number]
export type DeliveryRate=z.infer<typeof deliveryRateListSchema>[number]
