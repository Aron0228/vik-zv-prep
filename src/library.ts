import type { Question } from './questions'
export type LocalPdf = {id:string; name:string; blob:Blob}
function openLibrary():Promise<IDBDatabase> {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('vik-zv-content',1)
    request.onupgradeneeded=()=>request.result.createObjectStore('library')
    request.onerror=()=>reject(request.error)
    request.onsuccess=()=>resolve(request.result)
  })
}
async function read<T>(key:string):Promise<T[]> {
  const db=await openLibrary()
  try {
    return await new Promise((resolve,reject)=>{
      const req=db.transaction('library').objectStore('library').get(key)
      req.onsuccess=()=>resolve(req.result||[])
      req.onerror=()=>reject(req.error)
    })
  } finally {db.close()}
}
async function write<T>(key:string,list:T[]) {
  const db=await openLibrary()
  try {
    await new Promise<void>((resolve,reject)=>{
      const tx=db.transaction('library','readwrite')
      tx.objectStore('library').put(list,key)
      tx.oncomplete=()=>resolve()
      tx.onabort=tx.onerror=()=>reject(tx.error)
    })
  } finally {db.close()}
}
export const readBank=()=>read<Question>('questions')
export const writeBank=(q:Question[])=>write('questions',q)
export const readPdfs=()=>read<LocalPdf>('pdfs')
export const writePdfs=(p:LocalPdf[])=>write('pdfs',p)
