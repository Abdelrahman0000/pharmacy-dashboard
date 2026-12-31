import {createContext,useContext} from 'react'
type BranchContextValue={branchId:number|undefined;setBranchId:(id:number|undefined)=>void}
export const BranchContext=createContext<BranchContextValue|null>(null)
export function useBranch(){const value=useContext(BranchContext);if(!value)throw new Error('useBranch must be used within AppShell');return value}
