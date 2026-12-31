import {api} from '../../app/api'
export type BranchProduct={id:number;branchId:number;productId:number;sellingPrice:string|number;isAvailable:boolean;branch:{id:number;name:string};product:{id:number;name:string;isActive:boolean}}
export type CatalogProduct={id:number;name:string;isActive:boolean}
export async function getManagedBranchProducts(){const response=await api.get('/branch-products/manage');return response.data as BranchProduct[]}
export async function getProductCatalog(){const response=await api.get('/products/all');return response.data as CatalogProduct[]}
export async function createBranchProduct(payload:{branchId:number;productId:number;sellingPrice:number;isAvailable:boolean}){const response=await api.post('/branch-products',payload);return response.data as BranchProduct}
export async function updateBranchProduct(id:number,payload:{sellingPrice?:number;isAvailable?:boolean}){const response=await api.put('/branch-products/'+id,payload);return response.data as BranchProduct}
export async function deleteBranchProduct(id:number){const response=await api.delete('/branch-products/'+id);return response.data}
