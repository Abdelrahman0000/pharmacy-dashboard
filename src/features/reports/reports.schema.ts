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
  returnsCount:z.number().int().nonnegative(),
  netSales:numericValue,
  salesCount:z.number().int().nonnegative(),
  averageSale:numericValue,
  soldUnits:z.number().int().nonnegative(),
  returnedUnits:z.number().int().nonnegative(),
  netUnits:z.number().int(),
  grossProfit:nullableNumericValue,
  grossProfitAfterReturns:nullableNumericValue,
  costCoveragePercent:z.number().min(0).max(100),
  orderCount:z.number().int().nonnegative().nullable(),
  activeStaff:z.number().int().nonnegative().nullable(),
  activeBranches:z.number().int().nonnegative().nullable(),
  inactiveBranches:z.number().int().nonnegative().nullable(),
  activeSuppliers:z.number().int().nonnegative().nullable(),
  newCustomers:z.number().int().nonnegative().nullable(),
  uniqueCustomers:z.number().int().nonnegative().nullable(),
  repeatCustomers:z.number().int().nonnegative().nullable(),
  repeatCustomerRate:z.number().min(0).max(100).nullable(),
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
  salesTrend:z.array(z.object({date:z.string(),sales:z.number(),orders:z.number(),units:z.number(),returns:z.number()})),
  profitTrend:z.array(z.object({date:z.string(),grossProfit:z.number().nullable(),grossProfitAfterReturns:z.number().nullable()})),
  purchasesTrend:z.array(z.object({date:z.string(),amount:z.number(),count:z.number()})),
  topSuppliers:z.array(z.object({supplierId:z.number(),supplierName:z.string(),amount:z.number(),purchaseCount:z.number()})),
  staffByBranch:z.array(z.object({branchId:z.number(),branchName:z.string(),count:z.number()})),
  stockByBranch:z.array(z.object({branchId:z.number(),totalUnits:z.number(),reservedUnits:z.number(),availableUnits:z.number(),branchName:z.string()})),
  topProducts:z.array(z.object({productId:z.number(),productName:z.string(),units:z.number(),salesTotal:z.number()})),
  branchProfit:z.array(z.object({branchId:z.number(),branchName:z.string(),grossProfit:z.number().nullable()})),
  ordersByService:z.array(z.object({service:z.string(),count:z.number()})),
  stockMovementsByType:z.array(z.object({type:z.string(),count:z.number(),quantity:z.number()})),
  ordersByStatus:z.array(z.object({status:z.string(),count:z.number()})),
  salesByBranch:z.array(z.object({branchId:z.number(),branchName:z.string(),salesCount:z.number(),salesTotal:z.number()})),
  staffByRole:z.array(z.object({role:z.string(),count:z.number()})),
  branchesByStatus:z.array(z.object({status:z.string(),count:z.number()})),
  tripsByStatus:z.array(z.object({status:z.string(),count:z.number()}))
 })
})
export type ReportsSummary=z.infer<typeof reportsSummarySchema>
export type DashboardSummary=z.infer<typeof dashboardSummarySchema>
