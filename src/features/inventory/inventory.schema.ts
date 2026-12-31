import {z} from 'zod'

export const stockLevelSchema=z.object({
 id:z.number().int(),
 branchId:z.number().int(),
 branchName:z.string(),
 batchId:z.number().int(),
 batchNumber:z.string(),
 expiryDate:z.string().datetime({offset:true}),
 quantity:z.number().int().nonnegative(),
 reservedQuantity:z.number().int().nonnegative(),
 productId:z.number().int(),
 productName:z.string(),
 availableQuantity:z.number().int().nonnegative(),
 lowStock:z.boolean(),
 expiryStatus:z.enum(['EXPIRED','EXPIRING','VALID']),
 daysToExpiry:z.number().int()
}).passthrough()

export const stockLevelListSchema=z.object({
 data:z.array(stockLevelSchema),
 pagination:z.object({
  total:z.number().int().nonnegative(),
  page:z.number().int().positive(),
  limit:z.number().int().positive(),
  totalPages:z.number().int().nonnegative()
 }).passthrough()
}).passthrough()

export type StockLevel=z.infer<typeof stockLevelSchema>
