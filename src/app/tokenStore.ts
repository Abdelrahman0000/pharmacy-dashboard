const key='pharmora.access-token'
export const tokenStore={get:()=>sessionStorage.getItem(key),set:(value:string)=>sessionStorage.setItem(key,value),clear:()=>sessionStorage.removeItem(key)}
