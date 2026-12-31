import {z} from 'zod'

const dateSchema=z.string().datetime({offset:true})
const personSchema=z.object({id:z.number().int(),name:z.string()}).passthrough()
const branchSchema=z.object({id:z.number().int(),name:z.string()}).passthrough()
const productSchema=z.object({id:z.number().int(),name:z.string()}).passthrough()
const batchSchema=z.object({id:z.number().int(),productId:z.number().int(),batchNumber:z.string(),expiryDate:dateSchema,product:productSchema}).passthrough()
const inventorySchema=z.object({id:z.number().int(),branch:branchSchema,batch:batchSchema}).passthrough()
export const movementTypes=['STOCK_IN','STOCK_OUT','STOCK_RETURN','SALE','DAMAGED','SALE_CANCEL','TRANSFER_IN','TRANSFER_OUT'] as const
export const movementSchema=z.object({
 id:z.number().int(),
 inventoryId:z.number().int(),
 saleId:z.number().int().nullable().optional(),
 createdById:z.number().int().nullable().optional(),
 type:z.enum(movementTypes),
 quantity:z.number().int(),
 quantityBefore:z.number().int(),
 quantityAfter:z.number().int(),
 createdAt:dateSchema,
 inventory:inventorySchema,
 createdBy:personSchema.nullable().optional()
}).passthrough()
export const movementListSchema=z.object({
 data:z.array(movementSchema),
 pagination:z.object({total:z.number().int().nonnegative(),page:z.number().int().positive(),limit:z.number().int().positive(),totalPages:z.number().int().nonnegative()}).passthrough()
}).passthrough()
export type InventoryMovement=z.infer<typeof movementSchema>
