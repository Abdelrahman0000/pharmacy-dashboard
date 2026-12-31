import {api} from '../../app/api'
import {branchesSchema} from './branches.schema'
export async function getBranches(){const response=await api.get('/branches');return branchesSchema.parse(response.data)}
