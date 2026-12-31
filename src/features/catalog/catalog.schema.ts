import {z} from 'zod'

const categoryLinkSchema=z.object({id:z.number().int(),key:z.string(),nameAr:z.string(),nameEn:z.string(),isActive:z.boolean().optional()}).passthrough()
export const productListSchema=z.array(z.object({
 id:z.number().int(),name:z.string(),barcode:z.string().nullable().optional(),activeIngredient:z.string(),strength:z.string(),dosageForm:z.string(),manufacturer:z.string(),imageUrl:z.string().nullable().optional(),isActive:z.boolean(),categories:z.array(categoryLinkSchema)
}).passthrough())
export const categoryListSchema=z.array(z.object({
 id:z.number().int(),key:z.string(),nameAr:z.string(),nameEn:z.string(),description:z.string().nullable().optional(),imageUrl:z.string().nullable().optional(),sortOrder:z.number().int(),isActive:z.boolean(),productCount:z.number().int().nonnegative()
}).passthrough())
export const branchListSchema=z.array(z.object({
 id:z.number().int(),name:z.string(),address:z.string(),deliveryEnabled:z.boolean(),isActive:z.boolean()
}).passthrough())
export type CatalogProduct=z.infer<typeof productListSchema>[number]
export type CatalogCategory=z.infer<typeof categoryListSchema>[number]
export type CatalogBranch=z.infer<typeof branchListSchema>[number]
