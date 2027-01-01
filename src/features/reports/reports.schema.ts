import {z} from 'zod'
export const reportsSummarySchema=z.object({
 from:z.string(),
 to:z.string(),
 salesCount:z.number().int().nonnegative(),
 salesTotal:z.union([z.string(),z.number()]),
 averageSale:z.union([z.string(),z.number()]),
 returnsCount:z.number().int().nonnegative(),
 returnsTotal:z.union([z.string(),z.number()]),
 ordersByStatus:z.array(z.object({status:z.string(),count:z.number().int().nonnegative()})),
 salesByBranch:z.array(z.object({branchId:z.number().int(),branchName:z.string(),salesCount:z.number().int(),salesTotal:z.union([z.string(),z.number()])}))
}).passthrough()
export type ReportsSummary=z.infer<typeof reportsSummarySchema>
