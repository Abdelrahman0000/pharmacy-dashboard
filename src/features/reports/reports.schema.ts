import {z} from 'zod'

const numericValue=z.union([z.string(),z.number()])
const nullableNumericValue=numericValue.nullable()

export const reportsSummarySchema=z.object({
 from:z.string(),
 to:z.string(),
 salesCount:z.number().int().nonnegative(),
 salesTotal:numericValue,
 averageSale:numericValue,
 returnsCount:z.number().int().nonnegative(),
 returnsTotal:numericValue,
 ordersByStatus:z.array(z.object({status:z.string(),count:z.number().int().nonnegative()})),
 salesByBranch:z.array(z.object({branchId:z.number().int(),branchName:z.string(),salesCount:z.number().int(),salesTotal:numericValue}))
}).passthrough()

export const dashboardSummarySchema=z.object({
 from:z.string(),
 to:z.string(),
 metrics:z.object({
  salesTotal:numericValue,
  returnsTotal:numericValue,
  netSales:numericValue,
  salesCount:z.number().int().nonnegative(),
  averageSale:numericValue,
  soldUnits:z.number().int().nonnegative(),
  returnedUnits:z.number().int().nonnegative(),
  netUnits:z.number().int(),
  grossProfit:nullableNumericValue,
  grossProfitAfterReturns:nullableNumericValue,
  costCoveragePercent:z.number().min(0).max(100),
  orderCount:z.number().int().nonnegative(),
  activeStaff:z.number().int().nonnegative().nullable(),
  activeBranches:z.number().int().nonnegative().nullable(),
  activeSuppliers:z.number().int().nonnegative().nullable(),
  newCustomers:z.number().int().nonnegative().nullable(),
  totalStockUnits:z.number().int().nonnegative().nullable(),
  reservedStockUnits:z.number().int().nonnegative().nullable(),
  availableStockUnits:z.number().int().nonnegative().nullable(),
  expiredBatches:z.number().int().nonnegative().nullable(),
  expiringBatches:z.number().int().nonnegative().nullable(),
  outOfStockProducts:z.number().int().nonnegative().nullable(),
  purchaseCount:z.number().int().nonnegative().nullable(),
  purchaseTotal:nullableNumericValue
 }),
 charts:z.object({
  salesTrend:z.array(z.object({date:z.string(),sales:z.number(),orders:z.number()})),
  ordersByStatus:z.array(z.object({status:z.string(),count:z.number()})),
  salesByBranch:z.array(z.object({branchId:z.number(),branchName:z.string(),salesCount:z.number(),salesTotal:z.number()})),
  staffByRole:z.array(z.object({role:z.string(),count:z.number()})),
  tripsByStatus:z.array(z.object({status:z.string(),count:z.number()}))
 })
})
export type ReportsSummary=z.infer<typeof reportsSummarySchema>
export type DashboardSummary=z.infer<typeof dashboardSummarySchema>
