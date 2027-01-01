import {z} from 'zod'
const branchScheduleItemSchema=z.object({
 id:z.number().int(),
 branchId:z.number().int(),
 dayOfWeek:z.number().int().nullable(),
 date:z.string().nullable(),
 opensAtMinutes:z.number().int().nullable(),
 closesAtMinutes:z.number().int().nullable(),
 isClosed:z.boolean(),
 note:z.string().nullable(),
 createdAt:z.string(),
 updatedAt:z.string()
}).passthrough()
export const branchScheduleSchema=z.array(branchScheduleItemSchema)
export type BranchSchedule=z.infer<typeof branchScheduleItemSchema>
