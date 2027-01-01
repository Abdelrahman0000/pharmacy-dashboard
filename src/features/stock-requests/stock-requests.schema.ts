import {z} from 'zod'

const dateSchema=z.string().datetime({offset:true})
const personSchema=z.object({id:z.number().int(),name:z.string()}).passthrough()
const productSchema=z.object({id:z.number().int(),name:z.string(),isActive:z.boolean()}).passthrough()
const branchSchema=z.object({id:z.number().int(),name:z.string()}).passthrough()
const batchSchema=z.object({id:z.number().int(),productId:z.number().int(),batchNumber:z.string(),expiryDate:dateSchema,product:productSchema}).passthrough()
export const stockRequestStatuses=['PENDING','APPROVED','REJECTED'] as const
export const stockRequestTypes=['STOCK_IN','STOCK_OUT'] as const
export const stockRequestSchema=z.object({
 id:z.number().int(),
 branchId:z.number().int(),
 type:z.enum(stockRequestTypes),
 status:z.enum(stockRequestStatuses),
 quantity:z.number().int().positive(),
 batchId:z.number().int().nullable(),
 productId:z.number().int().nullable(),
 batchNumber:z.string().nullable(),
 expiryDate:dateSchema.nullable(),
 createdAt:dateSchema,
 processedAt:dateSchema.nullable(),
 rejectionReason:z.string().nullable(),
 branch:branchSchema,
 batch:batchSchema.nullable(),
 product:productSchema.nullable(),
 requestedBy:personSchema,
 processedBy:personSchema.nullable()
}).passthrough()
export const stockRequestListSchema=z.object({
 data:z.array(stockRequestSchema),
 pagination:z.object({total:z.number().int().nonnegative(),page:z.number().int().positive(),limit:z.number().int().positive(),totalPages:z.number().int().nonnegative()}).passthrough()
}).passthrough()
export const stockProductsSchema=z.array(productSchema)
export const stockBatchesSchema=z.array(batchSchema)
export type StockRequest=z.infer<typeof stockRequestSchema>
export type StockProduct=z.infer<typeof productSchema>
export type StockBatch=z.infer<typeof batchSchema>

const stockLevelSchema=z.object({id:z.number().int(),branchId:z.number().int(),branchName:z.string(),batchId:z.number().int(),batchNumber:z.string(),expiryDate:dateSchema,quantity:z.number().int(),reservedQuantity:z.number().int(),availableQuantity:z.number().int(),productId:z.number().int(),productName:z.string(),lowStock:z.boolean(),expiryStatus:z.string(),daysToExpiry:z.number().int()}).passthrough()
export const stockLevelListSchema=z.object({data:z.array(stockLevelSchema),pagination:z.object({total:z.number().int(),page:z.number().int(),limit:z.number().int(),totalPages:z.number().int()})}).passthrough()
export type StockLevel=z.infer<typeof stockLevelSchema>
