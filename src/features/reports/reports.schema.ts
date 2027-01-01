import {z} from 'zod'
export const salesReportSchema=z.object({
 from:z.string(),
 to:z.string(),
 branchId:z.number().int().nullable(),
 completedSalesCount:z.number().int().nonnegative(),
 cancelledSalesCount:z.number().int().nonnegative(),
 grossSales:z.number().nonnegative(),
 returnsCount:z.number().int().nonnegative(),
 returnsAmount:z.number().nonnegative(),
 netSales:z.number(),
 averageSale:z.number().nonnegative()
}).passthrough()
export type SalesReport=z.infer<typeof salesReportSchema>
