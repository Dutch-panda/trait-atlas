import {validateInterest} from './interests.mjs'
const key='trait-atlas:interests:v1'
let memory=[],available=true
export function interestResults(){
 if(!available)return memory
 try{const values=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(values)?values.filter(v=>{try{validateInterest(v);return true}catch{return false}}):[]}catch{available=false;return memory}
}
export function saveInterest(value){
 const result=validateInterest(value)
 memory=[result,...interestResults().filter(v=>v.id!==result.id)]
 try{localStorage.setItem(key,JSON.stringify(memory))}catch{available=false}
 return result
}
export function clearInterests(){memory=[];try{localStorage.removeItem(key)}catch{available=false}}
export function interestStorageOK(){return available}
