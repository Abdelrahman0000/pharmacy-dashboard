import {z} from 'zod'

const supplierSchema=z.object({
 id:z.number().int(),
 name:z.string(),
 phone:z.string(),
 email:z.string().nullable().optional(),
 address:z.string().nullable().optional(),
 isActive:z.boolean()
}).passthrough()
const purchaseItemSchema=z.object({
 id:z.number().int(),
 batchNumber:z.string(),
 quantity:z.number().int().positive(),
 unitCost:z.union([z.string(),z.number()]),
 expiryDate:z.string(),
 product:z.object({id:z.number().int(),name:z.string(),barcode:z.string().nullable().optional()}).passthrough(),
 batch:z.object({id:z.number().int(),batchNumber:z.string(),expiryDate:z.string()}).passthrough().nullable()
}).passthrough()
export const supplierListSchema=z.array(supplierSchema)
export const purchaseSchema=z.object({
 id:z.number().int(),
 invoiceNumber:z.string(),
 status:z.enum(['DRAFT','APPROVED']),
 totalAmount:z.union([z.string(),z.number()]),
 createdAt:z.string(),
 supplier:z.object({id:z.number().int(),name:z.string(),phone:z.string()}).passthrough(),
 branch:z.object({id:z.number().int(),name:z.string(),address:z.string().optional()}).passthrough(),
 items:z.array(purchaseItemSchema)
}).passthrough()
export const purchaseListSchema=z.object({
 data:z.array(purchaseSchema),
 meta:z.object({total:z.number().int().nonnegative(),page:z.number().int().positive(),limit:z.number().int().positive(),totalPages:z.number().int().nonnegative()}).passthrough()
}).passthrough()
export type Supplier=z.infer<typeof supplierSchema>
export type Purchase=z.infer<typeof purchaseSchema>
