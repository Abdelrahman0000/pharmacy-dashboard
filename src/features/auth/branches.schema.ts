import {z} from 'zod'
export const branchesSchema=z.array(z.object({id:z.number(),name:z.string()}).passthrough())
export type Branch=z.infer<typeof branchesSchema>[number]
