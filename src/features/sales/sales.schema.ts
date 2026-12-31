import {z} from 'zod'

const personSchema=z.object({id:z.number().int(),name:z.string(),phone:z.string().nullable().optional()}).passthrough()
const branchSchema=z.object({id:z.number().int(),name:z.string()}).passthrough()
const saleItemSchema=z.object({
 id:z.number().int(),
 productId:z.number().int(),
 quantity:z.number().int().positive(),
 unitPrice:z.union([z.string(),z.number()]),
 product:z.object({id:z.number().int(),name:z.string()}).passthrough(),
 batch:z.object({id:z.number().int(),batchNumber:z.string()}).passthrough().optional()
}).passthrough()
export const saleSchema=z.object({
 id:z.number().int(),
 userId:z.number().int().nullable().optional(),
 branchId:z.number().int(),
 invoiceNumber:z.string(),
 status:z.enum(['COMPLETED','CANCELLED']),
 totalAmount:z.union([z.string(),z.number()]),
 subTotal:z.union([z.string(),z.number()]),
 createdAt:z.string(),
 buyer:personSchema.nullable().optional(),
 branch:branchSchema,
 items:z.array(saleItemSchema)
}).passthrough()
export const saleListSchema=z.object({
 data:z.array(saleSchema),
 meta:z.object({total:z.number().int().nonnegative(),page:z.number().int().positive(),limit:z.number().int().positive(),totalPages:z.number().int().nonnegative()}).passthrough()
}).passthrough()
const returnItemSchema=z.object({
 id:z.number().int(),
 quantity:z.number().int().positive(),
 salesItem:z.object({id:z.number().int(),product:z.object({id:z.number().int(),name:z.string()}).passthrough(),batch:z.object({id:z.number().int(),batchNumber:z.string()}).passthrough()}).passthrough()
}).passthrough()
export const salesReturnSchema=z.object({
 id:z.number().int(),
 returnNumber:z.string(),
 totalAmount:z.union([z.string(),z.number()]),
 createdAt:z.string(),
 sales:z.object({id:z.number().int(),invoiceNumber:z.string(),branch:branchSchema,buyer:personSchema.nullable().optional()}).passthrough(),
 items:z.array(returnItemSchema)
}).passthrough()
export const salesReturnListSchema=z.object({
 data:z.array(salesReturnSchema),
 meta:z.object({total:z.number().int().nonnegative(),page:z.number().int().positive(),limit:z.number().int().positive(),totalPages:z.number().int().nonnegative()}).passthrough()
}).passthrough()
export const productListSchema=z.array(z.object({id:z.number().int(),name:z.string(),isActive:z.boolean()}).passthrough())
export type Sale=z.infer<typeof saleSchema>
export type SalesReturn=z.infer<typeof salesReturnSchema>
export type Product=z.infer<typeof productListSchema>[number]
