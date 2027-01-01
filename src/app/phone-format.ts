export function formatPhone(value:string|null|undefined){
 if(!value)return '—'
 const raw=value.trim()
 const digits=raw.replace(/\D/g,'')
 if(/^01[0125]\d{8}$/.test(digits))return '+20 '+digits.slice(1)
 if(/^201[0125]\d{8}$/.test(digits))return '+20 '+digits.slice(2)
 if(/^00201[0125]\d{8}$/.test(digits))return '+20 '+digits.slice(4)
 return raw
}

export function isValidEgyptianPhone(value:string|null|undefined){
 if(!value)return false
 const digits=value.trim().replace(/\D/g,'')
 return /^01[0125]\d{8}$/.test(digits)||/^201[0125]\d{8}$/.test(digits)||/^00201[0125]\d{8}$/.test(digits)
}
